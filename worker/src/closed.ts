import { resolve } from 'node:path'
import type { Job } from './types.ts'

/**
 * Ofertas cerradas en la página de postulación externa.
 *
 * Algunas fuentes (BuscoJobs) publican la oferta como vigente pero mandan a
 * postular a un ATS de la empresa (Teamtailor, meetpia, Seeker...). La empresa
 * cierra la búsqueda ahí y el portal no se entera: la oferta sigue listada y
 * quien entra se encuentra con "puesto cerrado". Acá se mira esa página y se
 * descarta la oferta solo cuando la señal es inequívoca.
 *
 * Regla: ante la duda, la oferta queda. Un 401/403, un timeout o una redirección
 * a un login no dicen nada del puesto, y sacar una oferta abierta es peor que
 * dejar una cerrada.
 */
export type Verdict = 'open' | 'closed' | 'unknown'

/** El ATS borró el aviso: Teamtailor contesta 410, Seeker y otros 404. */
const GONE = new Set([404, 410])

/**
 * Estado explícito del puesto en el payload de la página. meetpia lo embebe
 * escapado dentro de un string de Next (`\"status\":\"closed\"`); otros lo
 * dejan como JSON plano. Solo `open` y `closed`: cualquier otro valor no decide.
 */
const STATUS = /\\?"status\\?"\s*:\s*\\?"(open|closed)\\?"/i

/** Hosts cuyo `status` se sabe que es el del puesto y no de otra cosa. */
const STATUS_HOSTS = ['meetpia.ai']

export function verdictFrom(
  url: string,
  status: number,
  body: string,
): Verdict {
  if (GONE.has(status)) return 'closed'
  if (status < 200 || status >= 300) return 'unknown'

  const host = hostOf(url)
  if (STATUS_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) {
    const match = body.match(STATUS)
    if (match) return match[1]?.toLowerCase() === 'closed' ? 'closed' : 'open'
  }
  return 'unknown'
}

function hostOf(url: string): string {
  try {
    return new URL(url).host.toLowerCase()
  } catch {
    return ''
  }
}

/** Solo http(s): un mailto o un texto suelto no se pueden mirar. */
export function checkableUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const url = value.trim()
  if (!/^https?:\/\//i.test(url)) return null
  return hostOf(url) ? url : null
}

const CACHE_PATH = resolve(import.meta.dir, '../cache/external.json')
/** Una oferta abierta o dudosa se vuelve a mirar pasado este tiempo. */
const RECHECK_MS = 12 * 60 * 60 * 1000

interface Entry {
  verdict: Verdict
  checked_at: string
}

/** Lo que ya se miró, por URL. Cerrada queda cerrada: no se vuelve a pedir. */
export class ExternalCache {
  private entries: Record<string, Entry> = {}

  static async load(path = CACHE_PATH): Promise<ExternalCache> {
    const cache = new ExternalCache()
    const file = Bun.file(path)
    if (await file.exists()) {
      try {
        cache.entries = (await file.json()) as Record<string, Entry>
      } catch {
        console.warn('  ! cache de enlaces externos corrupta, se reconstruye')
      }
    }
    return cache
  }

  /** El veredicto guardado si todavía vale; si no, undefined (hay que mirar). */
  fresh(url: string, now = Date.now()): Verdict | undefined {
    const entry = this.entries[url]
    if (!entry) return undefined
    if (entry.verdict === 'closed') return 'closed'
    const age = now - Date.parse(entry.checked_at)
    return age < RECHECK_MS ? entry.verdict : undefined
  }

  set(url: string, verdict: Verdict, now = Date.now()): void {
    this.entries[url] = { verdict, checked_at: new Date(now).toISOString() }
  }

  /** Saca las URLs de ofertas que ya no están listadas. */
  prune(live: Set<string>): void {
    for (const url of Object.keys(this.entries)) {
      if (!live.has(url)) delete this.entries[url]
    }
  }

  async save(path = CACHE_PATH): Promise<void> {
    await Bun.write(path, JSON.stringify(this.entries))
  }
}

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
const TIMEOUT_MS = 15_000
const HOST_DELAY_MS = 1_000
const CONCURRENCY = 4

export type Checker = (url: string) => Promise<Verdict>

const sleep = (ms: number): Promise<void> =>
  new Promise((done) => setTimeout(done, ms))

/**
 * Pide la página tal como la ve un navegador. Va directo y no por
 * JOBIT_SCRAPE_PROXY: el proxy existe por el bloqueo de BuscoJobs, y estos
 * hosts son de cada empresa.
 */
export function httpChecker(): Checker {
  const last = new Map<string, number>()
  return async (url) => {
    const host = hostOf(url)
    const wait = (last.get(host) ?? 0) + HOST_DELAY_MS - Date.now()
    last.set(host, Date.now() + Math.max(wait, 0))
    if (wait > 0) await sleep(wait)
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9',
          'Accept-Language': 'es-UY,es;q=0.9',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      const body = await response.text()
      return verdictFrom(response.url || url, response.status, body)
    } catch {
      return 'unknown'
    }
  }
}

export interface ExternalCheck {
  job: Job
  url: string
}

export interface CheckResult {
  kept: Job[]
  closed: Job[]
  checked: number
}

/**
 * Mira las URLs externas (con caché) y separa las ofertas cerradas. Las que no
 * tienen URL externa pasan sin tocar.
 */
export async function dropClosed(
  jobs: Job[],
  urlOf: (job: Job) => string | null,
  cache: ExternalCache,
  check: Checker,
): Promise<CheckResult> {
  const urls = new Map<Job, string>()
  for (const job of jobs) {
    const url = urlOf(job)
    if (url) urls.set(job, url)
  }

  const pending = [...new Set(urls.values())].filter(
    (url) => cache.fresh(url) === undefined,
  )
  let index = 0
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (index < pending.length) {
      const url = pending[index++]
      if (!url) break
      cache.set(url, await check(url))
    }
  })
  await Promise.all(workers)
  cache.prune(new Set(urls.values()))

  const kept: Job[] = []
  const closed: Job[] = []
  for (const job of jobs) {
    const url = urls.get(job)
    if (url && cache.fresh(url) === 'closed') closed.push(job)
    else kept.push(job)
  }
  return { kept, closed, checked: pending.length }
}

/** Encendido por defecto; JOBIT_EXTERNAL_CHECK=0 lo apaga (pruebas, apuro). */
export const externalCheckEnabled = (): boolean =>
  (process.env.JOBIT_EXTERNAL_CHECK ?? '').trim() !== '0'
