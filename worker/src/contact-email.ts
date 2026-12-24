import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Job } from './types.ts'

/**
 * Correo de contacto de la empresa, sacado de su propio sitio.
 *
 * Muchas ofertas no traen correo en la fuente, pero sí el sitio de la empresa
 * (`company_url`). Acá se busca el correo ahí con el sidecar de Python
 * (`worker/scrapling/contact_email.py`, Scrapling) y se guarda en
 * `contact_email`. Es un extra, como la geo: si falta Python, el sidecar
 * falla o no encuentra nada, la oferta sale igual sin correo y nunca se tira
 * una excepción fuera de este módulo.
 *
 * Caché en `worker/cache/contact-email.json`, por host normalizado: un acierto
 * dura 30 días y un «no encontré» 7, con el mismo patrón que `geo.ts`.
 */

const CACHE_PATH = resolve(import.meta.dir, '../cache/contact-email.json')
const SCRIPT_PATH = resolve(import.meta.dir, '../scrapling/contact_email.py')
const SCRAPLING_DIR = resolve(import.meta.dir, '../scrapling')

/** Un correo encontrado se revalida al mes; un «no hay» se reintenta a la semana. */
const HIT_TTL_MS = 30 * 24 * 60 * 60 * 1000
const MISS_TTL_MS = 7 * 24 * 60 * 60 * 1000

/** Sitios nuevos por corrida: reparte la primera carga entre corridas. */
export const DEFAULT_CONTACT_BUDGET = 80
const MAX_CACHE_ENTRIES = 5000
const DEFAULT_TIMEOUT_MS = 120_000

// --- tipos del sidecar -------------------------------------------------------

export interface ContactEmailHit {
  address: string
  kind?: string | null
  source_url?: string | null
  source?: string | null
}

export interface ContactTarget {
  id: string
  url: string
  name?: string
}

export interface ContactResult {
  id: string
  ok: boolean
  email: ContactEmailHit | null
  candidates?: unknown[]
  pages?: number
  error?: string | null
}

/** Corre al sidecar una tanda y devuelve un resultado por sitio. */
export type ContactRunner = (
  targets: ContactTarget[],
) => Promise<ContactResult[]>

export interface ContactEmailOptions {
  /** Ruta de la caché; `null` = solo memoria (las pruebas). */
  cachePath?: string | null
  now?: () => number
  /** Sitios nuevos a consultar; además lo fija `JOBIT_CONTACT_MAX`. */
  budget?: number
  /** Inyección para pruebas; sin esto se corre el sidecar si está instalado. */
  runner?: ContactRunner
  /** Python a usar; además lo fija `JOBIT_CONTACT_PYTHON`. */
  python?: string
  timeoutMs?: number
}

export interface ContactEmailStats {
  /** Ofertas que recibieron correo en esta pasada. */
  updated: number
  /** Sitios consultados al sidecar (cachados aparte). */
  requests: number
  /** Sitios que quedaron para la próxima corrida por el presupuesto. */
  deferred: number
}

// --- host y correo -----------------------------------------------------------

/** Host normalizado para la caché y el sidecar: minúsculas y sin `www.`. */
export function companyHost(value: string | null | undefined): string | null {
  if (!value) return null
  const raw = value.trim()
  if (!raw) return null
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let host: string
  try {
    host = new URL(url).hostname.toLowerCase()
  } catch {
    return null
  }
  if (host.startsWith('www.')) host = host.slice(4)
  return host.includes('.') && !host.includes(' ') ? host : null
}

const EMAIL_RE =
  /^[a-z0-9][a-z0-9._%+\-]{0,63}@[a-z0-9][a-z0-9.\-]{1,60}\.[a-z]{2,24}$/i
const JUNK_LOCAL =
  /^(noreply|no-reply|no_reply|donotreply|do-not-reply|postmaster|webmaster|abuse|mailer-daemon)/i
const JUNK_EXTENSION = /\.(png|jpe?g|gif|svg|webp|css|js|woff2?|pdf|mp4)$/i

/** Última defensa del lado de TS: lo que el sidecar devuelva pasa por acá. */
export function isValidContactEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !EMAIL_RE.test(email)) return false
  if (JUNK_EXTENSION.test(email) || JUNK_LOCAL.test(email)) return false
  const [local = '', domain = ''] = email.split('@')
  if (local.length > 64 || /\d{6,}/.test(local)) return false
  if (domain.split('.').length > 5) return false
  return true
}

// --- caché -------------------------------------------------------------------

interface CacheEntry {
  email: string | null
  kind?: string | null
  source_url?: string | null
  checked_at: string
}

type CacheFile = Record<string, CacheEntry>

class ContactCache {
  private entries: CacheFile = {}
  private dirty = false

  constructor(private readonly path: string | null = CACHE_PATH) {}

  static async load(path: string | null = CACHE_PATH): Promise<ContactCache> {
    const cache = new ContactCache(path)
    if (!path) return cache
    const file = Bun.file(path)
    if (await file.exists()) {
      try {
        cache.entries = (await file.json()) as CacheFile
      } catch {
        console.warn('  ! caché de correos corrupta, se reconstruye')
      }
    }
    return cache
  }

  /** La entrada vigente, o undefined si no existe o venció. */
  fresh(key: string, now: number): CacheEntry | undefined {
    const entry = this.entries[key]
    if (!entry) return undefined
    const age = now - Date.parse(entry.checked_at)
    if (!Number.isFinite(age)) return undefined
    const ttl = entry.email ? HIT_TTL_MS : MISS_TTL_MS
    return age < ttl ? entry : undefined
  }

  set(key: string, entry: CacheEntry): void {
    this.entries[key] = entry
    this.dirty = true
  }

  get size(): number {
    return Object.keys(this.entries).length
  }

  /** Recorta por antigüedad para que la caché no crezca sin límite. */
  prune(max: number): void {
    const keys = Object.keys(this.entries)
    if (keys.length <= max) return
    keys
      .map((key) => ({
        key,
        at: Date.parse(this.entries[key]?.checked_at ?? ''),
      }))
      .sort((a, b) => a.at - b.at)
      .slice(0, keys.length - max)
      .forEach(({ key }) => delete this.entries[key])
    this.dirty = true
  }

  async save(): Promise<void> {
    if (!this.dirty || !this.path) return
    try {
      await Bun.write(this.path, JSON.stringify(this.entries))
    } catch (cause) {
      console.warn(
        `  ! no se pudo guardar la caché de correos: ${String(cause)}`,
      )
    }
    this.dirty = false
  }
}

// --- sidecar -----------------------------------------------------------------

function pythonCandidates(): string[] {
  return [
    resolve(SCRAPLING_DIR, '.venv/Scripts/python.exe'),
    resolve(SCRAPLING_DIR, '.venv/bin/python'),
  ]
}

export function resolvePython(explicit?: string): string | null {
  const fromEnv = explicit ?? process.env.JOBIT_CONTACT_PYTHON?.trim()
  if (fromEnv) return fromEnv
  return pythonCandidates().find((candidate) => existsSync(candidate)) ?? null
}

/** Corre el sidecar una sola vez con todos los sitios pendientes. */
async function sidecarRunner(
  targets: ContactTarget[],
  options: { python?: string; timeoutMs?: number },
): Promise<ContactResult[]> {
  const python = resolvePython(options.python)
  if (!python || !existsSync(SCRIPT_PATH)) {
    console.warn(
      'contact-email: sin Python ni sidecar instalado (worker/scrapling/.venv), se sigue sin correos nuevos',
    )
    return []
  }

  const workers = process.env.JOBIT_CONTACT_WORKERS?.trim()
  const args = [python, SCRIPT_PATH]
  if (workers) args.push('--workers', workers)

  /* stderr queda heredado: el sidecar escribe ahí sus logs y por stdout
     solo pasa el JSON que se parsea. */
  const proc = Bun.spawn(args, {
    stdin: 'pipe',
    stdout: 'pipe',
  })
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const killer = setTimeout(() => {
    try {
      proc.kill()
    } catch {
      // ya terminó
    }
  }, timeoutMs)

  try {
    proc.stdin.write(JSON.stringify({ targets }))
    await proc.stdin.end()
    const stdout = await new Response(proc.stdout).text()
    const exitCode = await proc.exited
    if (exitCode !== 0) {
      console.warn(
        `contact-email: el sidecar salió con código ${exitCode}, se sigue sin correos nuevos`,
      )
      return []
    }
    const parsed = JSON.parse(stdout) as { results?: unknown }
    if (!Array.isArray(parsed.results)) {
      console.warn('contact-email: el sidecar no devolvió resultados, se sigue')
      return []
    }
    return parsed.results.filter(
      (result): result is ContactResult =>
        typeof result === 'object' &&
        result !== null &&
        typeof (result as ContactResult).id === 'string' &&
        typeof (result as ContactResult).ok === 'boolean',
    )
  } finally {
    clearTimeout(killer)
  }
}

// --- pasada principal --------------------------------------------------------

function budgetFrom(options: ContactEmailOptions): number {
  if (typeof options.budget === 'number') return options.budget
  const fromEnv = Number(process.env.JOBIT_CONTACT_MAX ?? '')
  return Number.isFinite(fromEnv) && process.env.JOBIT_CONTACT_MAX
    ? fromEnv
    : DEFAULT_CONTACT_BUDGET
}

interface HostJobs {
  url: string
  name?: string
  jobs: Job[]
}

/**
 * Pone `contact_email` en las ofertas que no lo traen y cuya empresa publica
 * sitio. Las ofertas con correo de la fuente no se tocan ni se consultan.
 * Nunca lanza: ante cualquier falla devuelve lo que pudo y sigue.
 */
export async function attachContactEmail(
  jobs: Job[],
  options: ContactEmailOptions = {},
): Promise<ContactEmailStats> {
  const stats: ContactEmailStats = { updated: 0, requests: 0, deferred: 0 }
  const now = options.now ?? Date.now
  const budget = budgetFrom(options)

  try {
    const hosts = new Map<string, HostJobs>()
    for (const job of jobs) {
      if (job.contact_email) continue
      const host = companyHost(job.company_url)
      if (!host) continue
      const slot = hosts.get(host)
      if (slot) slot.jobs.push(job)
      else
        hosts.set(host, {
          url: job.company_url ?? `https://${host}`,
          name: job.company ?? undefined,
          jobs: [job],
        })
    }
    if (hosts.size === 0) return stats

    const cache = await ContactCache.load(options.cachePath ?? CACHE_PATH)
    const at = now()
    const checkedAt = new Date(at).toISOString()
    const applyHit = (slot: HostJobs, hit: ContactEmailHit): void => {
      for (const job of slot.jobs) {
        job.contact_email = hit.address
        job.contact_email_source = hit.source_url || 'site'
        stats.updated++
      }
    }

    const pending: Array<{ host: string; slot: HostJobs }> = []
    for (const [host, slot] of hosts) {
      const cached = cache.fresh(host, at)
      if (cached?.email && isValidContactEmail(cached.email)) {
        applyHit(slot, {
          address: cached.email,
          kind: cached.kind ?? null,
          source_url: cached.source_url ?? null,
        })
        continue
      }
      if (cached) continue // «no encontré» vigente: no se vuelve a mirar
      pending.push({ host, slot })
    }

    const toAsk = pending.slice(0, Math.max(0, budget))
    stats.deferred = pending.length - toAsk.length
    if (toAsk.length === 0) {
      await cache.save()
      return stats
    }

    const targets: ContactTarget[] = toAsk.map(({ host, slot }) => ({
      id: host,
      url: slot.url,
      name: slot.name,
    }))
    stats.requests = targets.length

    let results: ContactResult[]
    try {
      const runner =
        options.runner ??
        ((t: ContactTarget[]) =>
          sidecarRunner(t, {
            python: options.python,
            timeoutMs: options.timeoutMs,
          }))
      results = await runner(targets)
    } catch (cause) {
      console.warn(
        `contact-email: no se pudo correr el sidecar, se sigue sin correos nuevos: ${String(cause)}`,
      )
      await cache.save()
      return stats
    }

    const byId = new Map<string, ContactResult>()
    if (Array.isArray(results)) {
      for (const result of results) {
        if (result && typeof result.id === 'string') byId.set(result.id, result)
      }
    }

    for (const { host, slot } of toAsk) {
      const result = byId.get(host)
      /* Solo se cachea lo que el sidecar terminó de mirar: un `ok: false` es
         transitorio y se reintenta en la próxima corrida. */
      if (!result?.ok) continue
      const address = result.email?.address
      if (address && isValidContactEmail(address)) {
        const hit: ContactEmailHit = {
          address: address.trim().toLowerCase(),
          kind: result.email?.kind ?? null,
          source_url: result.email?.source_url ?? null,
          source: result.email?.source ?? null,
        }
        cache.set(host, {
          email: hit.address,
          kind: hit.kind ?? null,
          source_url: hit.source_url ?? null,
          checked_at: checkedAt,
        })
        applyHit(slot, hit)
      } else {
        cache.set(host, {
          email: null,
          kind: null,
          source_url: null,
          checked_at: checkedAt,
        })
      }
    }

    cache.prune(MAX_CACHE_ENTRIES)
    await cache.save()
    return stats
  } catch (cause) {
    console.warn(
      `contact-email: falló la búsqueda de correos: ${String(cause)}`,
    )
    return stats
  }
}
