/**
 * Careers-page discovery with the Exa search API.
 *
 * Finds the companies' OWN "Trabajá con nosotros" pages (which the job boards
 * we scrape do not list) by varying rubro and departamento. It only discovers
 * pages: scraping them is a later step. Output is merged into
 * `worker/output/careers-pages.json`, so pages accumulate across runs.
 *
 *   JOBIT_EXA_TOKEN=... bun run discover:careers [--max-searches 120] [--max-usd 1]
 *
 *   EXA_FIXTURE=1 bun run discover:careers   # páginas de prueba, sin red ni cuota
 *
 * See docs/descubrimiento-empleos.md.
 */
import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fixtureExaFetch } from '../fixtures.ts'
import { ATS_HOSTS, tenantKey } from './ats.ts'
import { BLOCKED_DOMAINS } from './blocklist.ts'

export interface CareersPage {
  domain: string
  url: string
  title: string
  company: string
  /** Query that first found this domain. */
  query: string
  first_seen: string
  last_seen: string
}

export interface CareersFile {
  updated_at: string
  count: number
  pages: CareersPage[]
}

export interface ExaResult {
  url: string
  title?: string | null
}

export interface DiscoveryOptions {
  apiKey: string
  maxSearches: number
  maxUsd: number
  fetchImpl?: typeof fetch
  sleep?: (ms: number) => Promise<void>
  now?: () => Date
  log?: (message: string) => void
}

export interface DiscoveryReport {
  searches: number
  costUsd: number
  stopped:
    | 'done'
    | 'search-cap'
    | 'usd-cap'
    | 'payment-required'
    | 'rate-limited'
    | 'network-error'
  found: Map<string, CareersPage>
}

const EXA_URL = 'https://api.exa.ai/search'
const BASE_QUERY =
  'Trabajá con nosotros: página de empleos de una empresa uruguaya con búsquedas abiertas'
const MAX_RETRIES = 3

export const RUBROS = [
  'tecnología y software',
  'salud',
  'industria y manufactura',
  'logística y transporte',
  'retail y comercio',
  'finanzas y seguros',
  'construcción e inmobiliaria',
  'agro y agroindustria',
  'educación',
  'gastronomía y turismo',
  'servicios profesionales',
  'estado y organismos públicos',
] as const

export const DEPARTAMENTOS = [
  'Montevideo',
  'Canelones',
  'Maldonado',
  'Colonia',
  'Salto',
  'Paysandú',
  'Rivera',
  'Florida',
  'interior del país',
] as const

const OBJECTIVE =
  'Find the official careers page ("trabaja con nosotros", "empleo", "bolsa de trabajo", ' +
  '"careers") hosted on the own website of a company or organization in Uruguay, with open ' +
  "positions or a way to apply. Rank first the company's own careers pages. Exclude job " +
  'boards, aggregators, recruiters, social networks and news (Computrabajo, BuscoJobs, ' +
  'LinkedIn, Indeed, Gallito, Glassdoor, etc.) and individual job postings on those sites.'

/** Second-level labels that make a ccTLD a two-part public suffix (x.com.uy). */
const SECOND_LEVEL = new Set([
  'com',
  'org',
  'net',
  'edu',
  'gub',
  'gob',
  'mil',
  'co',
  'ac',
])

/**
 * Registrable domain of a URL: `https://www.rrhh.anda.com.uy/x` -> `anda.com.uy`.
 * Returns null for anything that is not an http(s) URL with a hostname.
 */
export function registrableDomain(input: string): string | null {
  let host: string
  try {
    const url = new URL(input)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    host = url.hostname.toLowerCase().replace(/\.$/, '')
  } catch {
    return null
  }
  if (!host.includes('.') || /^\d+(\.\d+){3}$/.test(host)) return null
  const labels = host.split('.')
  const tld = labels[labels.length - 1] ?? ''
  const second = labels[labels.length - 2] ?? ''
  const keep =
    tld.length === 2 && SECOND_LEVEL.has(second) && labels.length >= 3 ? 3 : 2
  return labels.slice(-keep).join('.')
}

/**
 * Country ccTLDs that are used worldwide as plain domains (startups, ATS),
 * so they say nothing about the country.
 */
const GENERIC_CCTLDS = new Set(['io', 'ai', 'me', 'tv', 'to'])

/** Foreign sites that are legit for Uruguay (registrable domains). Keep short. */
export const FOREIGN_ALLOWLIST: readonly string[] = []

/** True for a two-letter ccTLD other than .uy that is not allowlisted. */
export function isForeignCountry(
  domain: string,
  allowlist: readonly string[] = FOREIGN_ALLOWLIST,
): boolean {
  const tld = domain.split('.').pop() ?? ''
  if (tld.length !== 2 || tld === 'uy' || GENERIC_CCTLDS.has(tld)) return false
  return !allowlist.includes(domain)
}

/**
 * Dedupe key for a result URL, or null when it must be dropped. ATS hosts
 * key on the tenant; everything else on the registrable domain.
 */
export function pageKey(
  input: string,
  blocklist: readonly string[] = BLOCKED_DOMAINS,
): string | null {
  const domain = registrableDomain(input)
  if (!domain || isBlocked(domain, blocklist)) return null
  const mode = ATS_HOSTS[domain]
  if (mode) return tenantKey(new URL(input), domain, mode)
  return isForeignCountry(domain) ? null : domain
}

/** True when the domain, or a parent of it, is on the blocklist. */
export function isBlocked(
  domain: string,
  blocklist: readonly string[] = BLOCKED_DOMAINS,
): boolean {
  return blocklist.some(
    (blocked) => domain === blocked || domain.endsWith(`.${blocked}`),
  )
}

const GENERIC_SEGMENT =
  /(?<!\p{L})(trabaj[aá]\p{L}*|trabajo|empleos?|oportunidades?|carreras?|careers?|jobs?|talento|rrhh|recursos humanos|b[uú]squedas?|vacantes?|postul\p{L}*|unite|sumate|nosotros|bolsa|home|inicio|uruguay|uy)(?!\p{L})/iu

/** Best-effort company name from a page title, falling back to the domain label. */
export function guessCompany(
  title: string | null | undefined,
  domain: string,
): string {
  const segments = (title ?? '')
    .split(/\s[-–—|·:]\s|[|·]/)
    .map((segment) => segment.trim())
    .filter(Boolean)
  const named = segments.find(
    (segment) => !GENERIC_SEGMENT.test(segment) && segment.length <= 60,
  )
  if (named) return named
  const label = (domain.split('/')[1] ?? domain.split('.')[0]) || domain
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/**
 * Queries spread across rubro x departamento. Walks the grid diagonally, so a
 * small cap still covers different rubros AND different departamentos.
 */
export function buildQueries(limit: number): string[] {
  const queries: string[] = []
  const seen = new Set<string>()
  const total = RUBROS.length * DEPARTAMENTOS.length
  for (let k = 0; k < total && queries.length < limit; k++) {
    const rubro = RUBROS[k % RUBROS.length]
    const depto =
      DEPARTAMENTOS[(k + Math.floor(k / RUBROS.length)) % DEPARTAMENTOS.length]
    const query = `${BASE_QUERY}. Rubro: ${rubro}. Departamento: ${depto}.`
    if (seen.has(query)) continue
    seen.add(query)
    queries.push(query)
  }
  return queries
}

/** Turns raw Exa results into pages, one per registrable domain, minus blocked ones. */
export function resultsToPages(
  results: ExaResult[],
  query: string,
  nowIso: string,
  blocklist: readonly string[] = BLOCKED_DOMAINS,
): CareersPage[] {
  const byDomain = new Map<string, CareersPage>()
  for (const result of results) {
    const domain = pageKey(result.url, blocklist)
    if (!domain || byDomain.has(domain)) continue
    const title = (result.title ?? '').trim()
    byDomain.set(domain, {
      domain,
      url: result.url,
      title,
      company: guessCompany(title, domain),
      query,
      first_seen: nowIso,
      last_seen: nowIso,
    })
  }
  return [...byDomain.values()]
}

/**
 * Merges fresh pages into the stored ones by domain. Keeps first_seen, url,
 * company and the original query; refreshes last_seen and fills a missing title.
 */
export function mergePages(
  previous: CareersPage[],
  fresh: CareersPage[],
): CareersPage[] {
  const merged = new Map(previous.map((page) => [page.domain, page]))
  for (const page of fresh) {
    const existing = merged.get(page.domain)
    if (!existing) {
      merged.set(page.domain, page)
      continue
    }
    merged.set(page.domain, {
      ...existing,
      title: existing.title || page.title,
      company: existing.title ? existing.company : page.company,
      last_seen:
        page.last_seen > existing.last_seen
          ? page.last_seen
          : existing.last_seen,
    })
  }
  return [...merged.values()].sort((a, b) => a.domain.localeCompare(b.domain))
}

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms))

/** Runs the searches under the hard search/USD budget. Never throws on 402/429. */
export async function discover(
  options: DiscoveryOptions,
): Promise<DiscoveryReport> {
  const fetchImpl = options.fetchImpl ?? fetch
  const sleep = options.sleep ?? defaultSleep
  const now = options.now ?? (() => new Date())
  const log = options.log ?? (() => {})
  const report: DiscoveryReport = {
    searches: 0,
    costUsd: 0,
    stopped: 'done',
    found: new Map(),
  }

  let failedInRow = 0
  for (const query of buildQueries(options.maxSearches)) {
    if (report.costUsd >= options.maxUsd) {
      report.stopped = 'usd-cap'
      break
    }

    let results: ExaResult[] | null = null
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      let response: Response
      try {
        response = await fetchImpl(EXA_URL, {
          method: 'POST',
          headers: {
            'x-api-key': options.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query,
            contents: { highlights: true },
            objective: OBJECTIVE,
            userLocation: { country: 'UY' },
          }),
          signal: AbortSignal.timeout(30_000),
        })
      } catch (error) {
        // Timeout or network error: keep what was already paid for.
        log(
          `Exa request failed (${errorMessage(error)}), attempt ${attempt + 1}`,
        )
        if (attempt < MAX_RETRIES) await sleep(2000 * 2 ** attempt)
        continue
      }

      if (response.status === 402) {
        report.stopped = 'payment-required'
        log('Exa answered 402 (credits exhausted): stopping')
        return report
      }
      if (response.status === 429) {
        if (attempt === MAX_RETRIES) {
          report.stopped = 'rate-limited'
          log('Exa kept answering 429: stopping')
          return report
        }
        const retryAfter = Number(response.headers.get('retry-after'))
        const wait =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : 2000 * 2 ** attempt
        log(`429, retrying in ${wait} ms`)
        await sleep(wait)
        continue
      }
      if (!response.ok) {
        log(`Exa HTTP ${response.status} for a query, skipping it`)
        break
      }

      let body: { results?: ExaResult[]; costDollars?: { total?: number } }
      try {
        body = (await response.json()) as typeof body
      } catch (error) {
        log(
          `Exa answered an unreadable body (${errorMessage(error)}), skipping`,
        )
        break
      }
      report.searches++
      report.costUsd += body.costDollars?.total ?? 0
      results = body.results ?? []
      break
    }
    if (!results) {
      // Three searches in a row that never got an answer: the network is down.
      if (++failedInRow >= 3) {
        report.stopped = 'network-error'
        log('Three searches in a row failed: stopping')
        break
      }
      continue
    }
    failedInRow = 0

    for (const page of resultsToPages(results, query, now().toISOString())) {
      if (!report.found.has(page.domain)) report.found.set(page.domain, page)
    }
    log(
      `search ${report.searches}/${options.maxSearches}: ${report.found.size} domains, $${report.costUsd.toFixed(4)}`,
    )
  }

  if (report.stopped === 'done' && report.searches >= options.maxSearches) {
    report.stopped = 'search-cap'
  }
  return report
}

async function readPrevious(path: string): Promise<CareersPage[]> {
  const file = Bun.file(path)
  if (!(await file.exists())) return []
  try {
    const data = (await file.json()) as CareersFile
    return Array.isArray(data.pages) ? data.pages : []
  } catch {
    return []
  }
}

function flag(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`)
  return index >= 0 ? process.argv[index + 1] : undefined
}

async function main(): Promise<void> {
  const fixture = (process.env.EXA_FIXTURE ?? '').trim() === '1'
  const apiKey = (
    process.env.JOBIT_EXA_TOKEN ??
    process.env.EXA_API_KEY ??
    ''
  ).trim()
  if (!apiKey && !fixture) {
    console.error('JOBIT_EXA_TOKEN is not set')
    process.exit(1)
  }
  const maxSearches = Number(
    flag('max-searches') ?? process.env.EXA_MAX_SEARCHES ?? 120,
  )
  const maxUsd = Number(flag('max-usd') ?? process.env.EXA_MAX_USD ?? 1)
  if (!(maxSearches > 0) || !(maxUsd > 0)) {
    console.error('max-searches and max-usd must be positive numbers')
    process.exit(1)
  }
  const out = resolve(flag('out') ?? 'output/careers-pages.json')

  if (fixture)
    console.warn(
      'Exa: modo de prueba (EXA_FIXTURE=1), páginas inventadas y sin costo: no usar en producción',
    )

  const report = await discover({
    apiKey: apiKey || 'fixture',
    maxSearches,
    maxUsd,
    fetchImpl: fixture ? fixtureExaFetch : undefined,
    log: console.log,
  })
  const previous = await readPrevious(out)
  const pages = mergePages(previous, [...report.found.values()])
  const file: CareersFile = {
    updated_at: new Date().toISOString(),
    count: pages.length,
    pages,
  }
  await mkdir(dirname(out), { recursive: true })
  await Bun.write(out, `${JSON.stringify(file, null, 2)}\n`)

  const added = pages.length - previous.length
  console.log(
    `done (${report.stopped}): ${report.searches} searches, $${report.costUsd.toFixed(4)}, ` +
      `${report.found.size} domains this run, ${added} new, ${pages.length} total -> ${out}`,
  )
}

if (import.meta.main) await main()
