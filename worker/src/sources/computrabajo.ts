import { htmlToText } from '../careers/text.ts'
import { DEPARTMENTS, fold, singleDepartment } from '../departments.ts'
import { fetchText } from '../http.ts'
import type { JobDetail, JobStub, JobType, Salary, Source } from '../types.ts'

/**
 * Computrabajo Uruguay: portada por departamento (`/empleos-en-<depto>?p=N`,
 * 20 ofertas por página) y el detalle de cada aviso con su JSON-LD
 * `JobPosting`, que ya trae descripción, fecha, jornada y vigencia.
 *
 * Desde una IP residencial el sitio contesta directo con UA de navegador; si
 * una corrida vuelve vacía, `keep.ts` conserva lo de la anterior.
 */
const ORIGIN = 'https://uy.computrabajo.com'
const LIST_DELAY_MS = 250
/** El sitio corta con 403 si se piden los detalles demasiado seguido (~5/s). */
const DETAIL_DELAY_MS = 1_000
const COOLDOWN_MS = 30_000
const MAX_COOLDOWN_MS = 5 * 60_000
const MAX_PAGES_PER_DEPARTMENT = 200
const LIST_ACCEPT = 'text/html,application/xhtml+xml'
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

type Row = Record<string, unknown>

const str = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : ''

const isHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

const decode = (value: string): string =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")

/** Departamentos como slugs de la portada: Treinta y Tres -> treinta-y-tres. */
export function departmentSlugs(): string[] {
  return DEPARTMENTS.map((name) => fold(name).replace(/\s+/g, '-'))
}

/** La fecha que la portada muestra en relativo ("Hace 2 días"). */
export function relativeDate(label: string, now: Date = new Date()): string {
  const text = htmlToText(label).toLowerCase().replace(/\s+/g, ' ')
  if (!text) return now.toISOString()
  if (text.includes('ayer')) {
    return new Date(now.getTime() - 86_400_000).toISOString()
  }
  const match = text.match(
    /hace\s+(\d+)\s*(minuto|hora|d[ií]a|semana|mes|a[ñn]o)/,
  )
  if (!match) return now.toISOString()
  const amount = Number(match[1])
  const unit = match[2] ?? ''
  const minutes = unit.startsWith('minuto')
    ? 1
    : unit.startsWith('hora')
      ? 60
      : unit.startsWith('d')
        ? 1_440
        : unit.startsWith('semana')
          ? 10_080
          : unit.startsWith('mes')
            ? 43_200
            : 525_600
  return new Date(now.getTime() - amount * minutes * 60_000).toISOString()
}

function articleText(html: string): string {
  return htmlToText(html).replace(/\s+/g, ' ').trim()
}

/** Convierte las tarjetas `<article class="box_offer">` en stubs. */
export function offersFromListing(
  html: string,
  now: Date = new Date(),
): JobStub[] {
  const stubs: JobStub[] = []
  const articles = html.matchAll(
    /<article\b[^>]*class="[^"]*\bbox_offer\b[^"]*"[^>]*>([\s\S]*?)<\/article>/g,
  )
  for (const article of articles) {
    const openTag = article[0].slice(0, article[0].indexOf('>') + 1)
    const id = openTag.match(/\bdata-id=['"]([\w-]+)['"]/)?.[1]
    const body = article[1] ?? ''
    const titleMatch = body.match(
      /<h2\b[^>]*>[\s\S]*?<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/,
    )
    if (!id || !titleMatch) continue
    const href = decode(titleMatch[1] ?? '')
    const title = articleText(titleMatch[2] ?? '')
    if (!title) continue
    let applyUrl: string
    try {
      const parsed = new URL(href, ORIGIN)
      parsed.hash = ''
      if (!isHttpUrl(parsed.toString())) continue
      applyUrl = parsed.toString()
    } catch {
      continue
    }
    const company = body.match(
      /offer-grid-article-company-url[^>]*>([\s\S]*?)<\/a>/,
    )?.[1]
    const location =
      body.match(/<p class="fs16 fc_base mt5">([\s\S]*?)<\/p>/)?.[1] ?? ''
    const place = articleText(location)
    const when = body.match(/<p class="fs13 fc_aux mt15">([\s\S]*?)<\/p>/)?.[1]

    stubs.push({
      source: 'computrabajo',
      source_id: id,
      title,
      company: company ? articleText(company) || null : null,
      department: singleDepartment(place),
      city: null,
      category_raw: 'otros',
      date_posted: relativeDate(when ?? '', now),
      remote: null,
      job_type: null,
      no_experience: false,
      apply_url: applyUrl,
    })
  }
  return stubs
}

/** Siguiente página del listado, o null si es la última. */
export function nextPageUrl(html: string): string | null {
  const match = html.match(/data-path="([^"]+)"[^>]*title="Siguiente"/)
  if (!match?.[1]) return null
  return decode(match[1])
}

const isRow = (value: unknown): value is Row =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

function nodesOf(payload: unknown): Row[] {
  if (payload === null || typeof payload !== 'object') return []
  if (Array.isArray(payload)) return payload.filter(isRow)
  const graph = (payload as Row)['@graph']
  if (Array.isArray(graph)) return graph.filter(isRow)
  return [payload as Row]
}

/** El bloque JSON-LD `JobPosting` del detalle, o null. */
export function jobPostingFromHtml(html: string): Row | null {
  const scripts = html.matchAll(
    /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
  )
  for (const script of scripts) {
    try {
      const nodes = nodesOf(JSON.parse(script[1] ?? ''))
      const found = nodes.find((node) => {
        const type = node['@type']
        return (
          type === 'JobPosting' ||
          (Array.isArray(type) && type.includes('JobPosting'))
        )
      })
      if (found) return found
    } catch {
      /* un bloque roto no invalida los otros */
    }
  }
  return null
}

function salaryOf(raw: Row): Salary | null {
  const base = isRow(raw.baseSalary) ? raw.baseSalary : null
  if (!base) return null
  const value = isRow(base.value) ? base.value : null
  const amount =
    typeof value?.value === 'number' && Number.isFinite(value.value)
      ? value.value
      : typeof base.value === 'number' && Number.isFinite(base.value)
        ? base.value
        : null
  if (amount === null || amount <= 0) return null
  return {
    min: amount,
    max: amount,
    currency: str(raw.salaryCurrency) || str(base.currency) || 'UYU',
  }
}

function jobTypeOf(value: unknown): JobType | null {
  if (typeof value !== 'string') return null
  const key = value.toUpperCase().replace(/[^A-Z]/g, '')
  if (key === 'FULLTIME') return 'full_time'
  if (key === 'PARTTIME') return 'part_time'
  if (key === 'INTERN' || key === 'INTERNSHIP') return 'internship'
  return null
}

function isoTimestamp(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/** Lo que `collect()` guarda en `rawBySourceId` durante esta corrida. */
const rawBySourceId = new Map<string, Row>()

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  const found = new Map<string, JobStub>()
  rawBySourceId.clear()

  for (const slug of departmentSlugs()) {
    let url: string | null = `${ORIGIN}/empleos-en-${slug}`
    let pages = 0
    let before = found.size

    while (url && pages < MAX_PAGES_PER_DEPARTMENT) {
      const html = await fetchText(url, LIST_DELAY_MS, {
        accept: LIST_ACCEPT,
        retries: 1,
      })
      if (!html) break
      const pageOffers = offersFromListing(html)
      if (pageOffers.length === 0) break
      for (const stub of pageOffers) {
        if (!found.has(stub.source_id)) found.set(stub.source_id, stub)
      }
      pages++
      const next = nextPageUrl(html)
      if (!next || next === url) break
      url = next
    }
    if (pages > 0) {
      onProgress(
        `  ${slug}: ${pages} ${pages === 1 ? 'página' : 'páginas'}, ${found.size - before} nuevas`,
      )
    }
  }

  onProgress(
    `  ${found.size} ofertas en ${departmentSlugs().length} departamentos`,
  )
  return [...found.values()]
}

/** Si el sitio contesta 403/429, se espera antes de reintentar; a los 3 strikes
 * seguidos se corta por esta corrida y los detalles pendientes quedan para la
 * próxima. */
let blockedUntil = 0
let strikes = 0
let detailsDisabled = false

async function fetchDetail(stub: JobStub): Promise<unknown | null> {
  const cached = rawBySourceId.get(stub.source_id)
  if (cached) return cached
  if (detailsDisabled) return null
  const wait = blockedUntil - Date.now()
  if (wait > 0) await sleep(wait)
  let status = 0
  const html = await fetchText(stub.apply_url, DETAIL_DELAY_MS, {
    accept: LIST_ACCEPT,
    retries: 0,
    quiet: true,
    onStatus: (code) => {
      status = code
    },
  })
  if (status === 403 || status === 429) {
    if (Date.now() >= blockedUntil) {
      strikes++
      if (strikes >= 3) {
        detailsDisabled = true
        return null
      }
      blockedUntil =
        Date.now() + Math.min(MAX_COOLDOWN_MS, COOLDOWN_MS * 2 ** (strikes - 1))
    }
    return null
  }
  if (status >= 200 && status < 300) strikes = 0
  if (!html) return null
  const posting = jobPostingFromHtml(html)
  if (!posting) return null
  rawBySourceId.set(stub.source_id, posting)
  return posting
}

export function parseDetail(raw: unknown): JobDetail | null {
  if (!isRow(raw)) return null
  const company = isRow(raw.hiringOrganization)
    ? str(raw.hiringOrganization.name)
    : ''
  return {
    description: htmlToText(str(raw.description)),
    ...(company ? { company } : {}),
    requirements: null,
    salary: salaryOf(raw),
    experience_years_min: null,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: isoTimestamp(raw.validThrough),
    opens_at: null,
    no_experience: false,
    job_type: jobTypeOf(raw.employmentType),
  }
}

export const computrabajo: Source = {
  id: 'computrabajo',
  collect,
  fetchDetail,
  parseDetail,
}
