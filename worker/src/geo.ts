import { resolve } from 'node:path'
import { isAnonymousCompany } from './company.ts'
import { insideDepartment } from './department-bounds.ts'
import { departmentOf, fold } from './departments.ts'
import { FIXTURE_GEO_WARNING, fixtureProvider } from './fixtures.ts'
import type { Geo, Job } from './types.ts'

/**
 * Coordenadas por oferta, sacadas de Google Places (Text Search, API New).
 *
 * Lo que se manda a Google es dato público de la oferta: el nombre de la
 * empresa (o la dirección que el aviso publica) más el departamento. Nada del
 * usuario pasa por acá: esto corre en el worker, nunca desde el navegador.
 *
 * Qué se guarda (términos de Places, ver docs/worker.md):
 *  - `place_id`: sin límite de tiempo.
 *  - lat/lng: caché acotada a 30 días; vencidos se vuelven a pedir.
 *  - Nada del contenido de Google (nombre, dirección): el `label` sale del aviso.
 *
 * Regla: sin evidencia no hay punto. Una empresa confidencial, un resultado
 * fuera de Uruguay o un nombre que no coincide dan `null`, nunca una
 * coordenada aproximada.
 */

const ENDPOINT = 'https://places.googleapis.com/v1/places:searchText'
const FIELD_MASK =
  'places.id,places.displayName,places.formattedAddress,places.location'

/** Rectángulo de Uruguay (con holgura sobre el mar y el límite con Brasil). */
export const URUGUAY = {
  low: { latitude: -35.1, longitude: -58.5 },
  high: { latitude: -30.0, longitude: -53.0 },
} as const

/** lat/lng no se guarda más de 30 días: a los 28 se vuelve a pedir. */
const COORDS_TTL_MS = 28 * 24 * 60 * 60 * 1000
/** Un "no encontré" se reintenta rara vez: la empresa no aparece por esperar. */
const MISS_TTL_MS = 14 * 24 * 60 * 60 * 1000

const CACHE_PATH = resolve(import.meta.dir, '../cache/geo.json')

/** Tope de consultas a Google por corrida, para repartir la primera carga. */
export const DEFAULT_GEO_BUDGET = 400

export { isAnonymousCompany }

// --- consulta ---------------------------------------------------------------

/** La dirección que el aviso publica, si la publica. */
export function extractAddress(description: string): string | null {
  const match =
    /^[ \t>*_-]*(?:lugar(?: de trabajo)?|direcci[oó]n|sede)\s*:\s*(.+)$/im.exec(
      description,
    )
  const raw = match?.[1]
    ?.replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw || raw.length < 6 || raw.length > 160) return null
  // "Montevideo" a secas no es una dirección: sin calle no hay local.
  if (
    !/\d/.test(raw) &&
    !/\b(av|avda|avenida|calle|ruta|camino|bvar|bulevar|rambla|km)\b/i.test(raw)
  )
    return null
  return raw
}

const placeOf = (job: Job): string => {
  const city = job.city?.trim()
  const department =
    departmentOf(job.department ?? undefined) ?? job.department?.trim()
  return [city, department]
    .filter(
      (part, index, all): part is string =>
        !!part && all.indexOf(part) === index,
    )
    .join(', ')
}

export interface GeoQuery {
  query: string
  source: Geo['source']
  /** Lo que se muestra: la dirección del aviso, o la empresa y su lugar. */
  label: string
  /** Para comprobar que Google devolvió el lugar pedido (solo con `places`). */
  company: string | null
}

/** Qué se le pregunta a Google por esta oferta, o null si no se puede. */
export function buildQuery(job: Job): GeoQuery | null {
  if (isAnonymousCompany(job.company)) return null
  const company = job.company!.trim()
  const place = placeOf(job)

  const address = extractAddress(job.description)
  if (address) {
    const query = [address, place, 'Uruguay'].filter(Boolean).join(', ')
    return { query, source: 'address', label: address, company }
  }

  const query = [company, place, 'Uruguay'].filter(Boolean).join(', ')
  return {
    query,
    source: 'places',
    label: [company, place].filter(Boolean).join(', '),
    company,
  }
}

export const cacheKey = (query: string): string =>
  fold(query)
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

// --- confianza ----------------------------------------------------------------

const LEGAL = new Set([
  'sa',
  'srl',
  'sas',
  'ltda',
  'limitada',
  'uruguay',
  'uy',
  'de',
  'del',
  'la',
  'el',
  'los',
  'las',
  'y',
  'e',
  'the',
])

const tokens = (value: string): string[] =>
  fold(value)
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((token) => token.length > 1 && !LEGAL.has(token))

/** El nombre del lugar que devolvió Google tiene que parecerse a la empresa. */
export function nameMatches(company: string, displayName: string): boolean {
  const wanted = tokens(company)
  const got = new Set(tokens(displayName))
  if (wanted.length === 0 || got.size === 0) return false
  const shared = wanted.filter((token) => got.has(token)).length
  // Una empresa de una palabra exige esa palabra; de varias, la mitad (redondeo arriba).
  return shared >= Math.ceil(wanted.length / 2)
}

export const insideUruguay = (lat: number, lng: number): boolean =>
  lat >= URUGUAY.low.latitude &&
  lat <= URUGUAY.high.latitude &&
  lng >= URUGUAY.low.longitude &&
  lng <= URUGUAY.high.longitude

// --- caché -------------------------------------------------------------------

interface Entry {
  checked_at: string
  /** null = se buscó y no hubo un lugar confiable. */
  place_id: string | null
  lat: number | null
  lng: number | null
  /** Quién lo resolvió (para auditar la caché; no cambia el comportamiento). */
  provider?: ProviderName
}

export class GeoCache {
  private entries: Record<string, Entry> = {}
  private dirty = false

  /** Sin `path` no se guarda en disco: la corrida de prueba no ensucia la real. */
  constructor(private readonly path: string | null = CACHE_PATH) {}

  static memory(): GeoCache {
    return new GeoCache(null)
  }

  static async load(path = CACHE_PATH): Promise<GeoCache> {
    const cache = new GeoCache(path)
    const file = Bun.file(path)
    if (await file.exists()) {
      try {
        cache.entries = (await file.json()) as Record<string, Entry>
      } catch {
        console.warn('  ! caché de geo corrupta, se reconstruye')
      }
    }
    return cache
  }

  /** La entrada vigente, o undefined si no existe o venció. */
  fresh(key: string, now: number): Entry | undefined {
    const entry = this.entries[key]
    if (!entry) return undefined
    const age = now - Date.parse(entry.checked_at)
    if (!Number.isFinite(age)) return undefined
    return age < (entry.place_id ? COORDS_TTL_MS : MISS_TTL_MS)
      ? entry
      : undefined
  }

  peek(key: string): Entry | undefined {
    return this.entries[key]
  }

  set(key: string, entry: Entry): void {
    this.entries[key] = entry
    this.dirty = true
  }

  get size(): number {
    return Object.keys(this.entries).length
  }

  async save(): Promise<void> {
    if (!this.dirty || !this.path) return
    await Bun.write(this.path, JSON.stringify(this.entries))
    this.dirty = false
  }
}

// --- proveedores --------------------------------------------------------------

/** Un lugar que devolvió un proveedor, ya sin el formato propio de cada uno. */
export interface Hit {
  id: string
  name: string
  lat: number
  lng: number
}

/** Falla de un proveedor. `fatal`: seguir pidiendo no arregla nada (clave, cuota). */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly fatal = false,
  ) {
    super(message)
  }
}

export interface GeoProvider {
  readonly name: ProviderName
  /** El mejor lugar para la consulta, o null si no hay. Tira `ProviderError`. */
  search(query: string): Promise<Hit | null>
}

export type ProviderName = 'google-places' | 'serper' | 'fixture'
export type Fetcher = (url: string, init: RequestInit) => Promise<Response>

const defaultFetcher: Fetcher = (url, init) => fetch(url, init)

async function post(
  fetcher: Fetcher,
  url: string,
  headers: Record<string, string>,
  body: unknown,
  who: string,
): Promise<unknown> {
  let response: Response
  try {
    response = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
  } catch (cause) {
    throw new ProviderError(`${who}: red: ${String(cause)}`)
  }
  // Autenticación, cuota o pedido inválido: reintentar no cambia nada.
  if ([400, 401, 402, 403, 429].includes(response.status))
    throw new ProviderError(`${who} contestó ${response.status}`, true)
  if (!response.ok) throw new ProviderError(`${who}: HTTP ${response.status}`)
  try {
    return await response.json()
  } catch {
    throw new ProviderError(`${who}: respuesta ilegible`)
  }
}

/** Places API (New), Text Search. La preferida: es la que dan los términos de uso. */
export function googlePlaces(
  apiKey: string,
  fetcher: Fetcher = defaultFetcher,
): GeoProvider {
  return {
    name: 'google-places',
    async search(query) {
      const data = (await post(
        fetcher,
        ENDPOINT,
        { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': FIELD_MASK },
        {
          textQuery: query,
          regionCode: 'UY',
          languageCode: 'es',
          pageSize: 1,
          locationRestriction: { rectangle: URUGUAY },
        },
        'Google Places',
      )) as {
        places?: Array<{
          id?: string
          displayName?: { text?: string }
          location?: { latitude?: number; longitude?: number }
        }>
      }
      const place = data.places?.[0]
      const lat = place?.location?.latitude
      const lng = place?.location?.longitude
      if (!place?.id || typeof lat !== 'number' || typeof lng !== 'number')
        return null
      return { id: place.id, name: place.displayName?.text ?? '', lat, lng }
    },
  }
}

const SERPER_PLACES = 'https://google.serper.dev/places'

/** Serper (`/places`): respaldo barato y para el backfill inicial. */
export function serper(
  apiKey: string,
  fetcher: Fetcher = defaultFetcher,
): GeoProvider {
  return {
    name: 'serper',
    async search(query) {
      const data = (await post(
        fetcher,
        SERPER_PLACES,
        { 'X-API-KEY': apiKey },
        { q: query, gl: 'uy', hl: 'es' },
        'Serper',
      )) as {
        places?: Array<{
          title?: string
          latitude?: number
          longitude?: number
          placeId?: string
          cid?: string
        }>
      }
      const place = data.places?.[0]
      const id = place?.placeId ?? (place?.cid ? `cid:${place.cid}` : null)
      if (
        !place ||
        !id ||
        typeof place.latitude !== 'number' ||
        typeof place.longitude !== 'number'
      )
        return null
      return {
        id,
        name: place.title ?? '',
        lat: place.latitude,
        lng: place.longitude,
      }
    },
  }
}

export interface ProviderEnv {
  [key: string]: string | undefined
  GEO_PROVIDER?: string
  GOOGLE_MAPS_API_KEY?: string
  SERPER_API_KEY?: string
}

/**
 * Qué proveedor usar. `GEO_PROVIDER` elige; sin él, el que tenga clave (Google
 * primero). Sin clave del elegido, o sin ninguna, no hay proveedor.
 * `fixture` es el de prueba (docs/worker.md): contesta sin red ni cuota.
 */
export function chooseProvider(
  env: ProviderEnv,
  fetcher?: Fetcher,
): GeoProvider | null {
  const google = (env.GOOGLE_MAPS_API_KEY ?? '').trim()
  const serperKey = (env.SERPER_API_KEY ?? '').trim()
  const wanted = (env.GEO_PROVIDER ?? '').trim().toLowerCase()

  if (wanted === 'fixture') {
    console.warn(FIXTURE_GEO_WARNING)
    return fixtureProvider()
  }
  if (wanted === 'google-places')
    return google ? googlePlaces(google, fetcher) : null
  if (wanted === 'serper') return serperKey ? serper(serperKey, fetcher) : null
  if (google) return googlePlaces(google, fetcher)
  if (serperKey) return serper(serperKey, fetcher)
  return null
}

// --- geocodificador -------------------------------------------------------------

export interface GeocoderOptions {
  /** Sin proveedor (ninguna clave) todo queda en null, con un aviso. */
  provider: GeoProvider | null
  cache: GeoCache
  /** Consultas que esta corrida puede hacer. */
  budget?: number
  now?: () => number
}

/** Pausa entre consultas: cortesía, los dos proveedores aguantan mucho más. */
const PAUSE_MS = 120

export class Geocoder {
  private readonly provider: GeoProvider | null
  private readonly cache: GeoCache
  private readonly now: () => number
  private left: number
  private warnedNoKey = false
  private failures = 0
  private stopped = false
  requests = 0
  deferred = 0
  /** Lugares descartados por caer fuera del departamento de la oferta. */
  outside = 0

  constructor(options: GeocoderOptions) {
    this.provider = options.provider
    this.cache = options.cache
    this.now = options.now ?? Date.now
    this.left = options.budget ?? DEFAULT_GEO_BUDGET
  }

  async resolve(job: Job): Promise<Geo | null> {
    return (await this.lookup(job)) ?? null
  }

  /**
   * Como `resolve`, pero distingue "no se pudo consultar" (undefined: sin
   * clave, sin presupuesto o una falla transitoria) de "se consultó y no hay
   * lugar confiable" (null). Solo lo primero deja conservar la anterior.
   */
  async lookup(job: Job): Promise<Geo | null | undefined> {
    const plan = buildQuery(job)
    if (!plan) return null

    if (!this.provider) {
      if (!this.warnedNoKey) {
        this.warnedNoKey = true
        console.warn(
          'geo: sin GOOGLE_MAPS_API_KEY ni SERPER_API_KEY, solo se conservan las ubicaciones de la corrida anterior',
        )
      }
      return undefined
    }

    const key = cacheKey(plan.query)
    const cached = this.cache.fresh(key, this.now())
    if (cached) return this.toGeo(cached, plan, job)

    if (this.stopped || this.left <= 0) {
      this.deferred++
      return undefined
    }
    this.left--

    const found = await this.search(this.provider, plan)
    if (found === 'error') return undefined // transitorio: no se cachea, se reintenta
    this.cache.set(key, {
      checked_at: new Date(this.now()).toISOString(),
      place_id: found?.id ?? null,
      lat: found?.lat ?? null,
      lng: found?.lng ?? null,
      provider: this.provider.name,
    })
    return this.toGeo(this.cache.peek(key), plan, job)
  }

  private toGeo(
    entry: Entry | undefined,
    plan: GeoQuery,
    job: Job,
  ): Geo | null {
    if (!entry?.place_id || entry.lat === null || entry.lng === null)
      return null
    // Google encontró la empresa, pero en otro departamento (la oficina de una
    // agencia en Montevideo para un trabajo del interior): mejor sin pin.
    if (!insideDepartment(job.department, entry.lat, entry.lng)) {
      this.outside++
      return null
    }
    return {
      lat: entry.lat,
      lng: entry.lng,
      label: plan.label,
      source: plan.source,
      place_id: entry.place_id,
      checked_at: entry.checked_at,
    }
  }

  private async search(
    provider: GeoProvider,
    plan: GeoQuery,
  ): Promise<Hit | null | 'error'> {
    if (this.requests > 0) await new Promise((r) => setTimeout(r, PAUSE_MS))
    this.requests++

    let hit: Hit | null
    try {
      hit = await provider.search(plan.query)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause)
      console.warn(`geo: ${message}`)
      if (cause instanceof ProviderError && cause.fatal) {
        this.stopped = true
        console.warn('geo: se corta la consulta en esta corrida')
      } else if (++this.failures >= 5) {
        this.stopped = true
        console.warn(
          'geo: cinco fallas seguidas, se corta la consulta en esta corrida',
        )
      }
      return 'error'
    }
    this.failures = 0

    if (!hit || !insideUruguay(hit.lat, hit.lng)) return null
    // Con la dirección publicada el aviso ya identifica el local; con solo la
    // empresa, el lugar que devuelve el proveedor tiene que llamarse parecido.
    if (plan.source === 'places' && !nameMatches(plan.company ?? '', hit.name))
      return null
    return hit
  }
}

/**
 * La ubicación que la oferta ya tenía en la corrida anterior, si sigue sirviendo:
 * misma oferta, mismo lugar buscado y consultada hace menos de 28 días (lo que
 * Google deja guardar coordenadas). Así una corrida sin clave o sin presupuesto,
 * como el timer del servidor, no borra lo que subió la PC.
 */
export function carriedGeo(
  job: Job,
  previous: ReadonlyMap<string, Job>,
  now: number,
): Geo | null {
  const before = previous.get(job.id)?.geo
  if (!before?.checked_at) return null
  const age = now - Date.parse(before.checked_at)
  if (!Number.isFinite(age) || age < 0 || age >= COORDS_TTL_MS) return null
  const plan = buildQuery(job)
  if (!plan || plan.label !== before.label || plan.source !== before.source)
    return null
  if (!insideDepartment(job.department, before.lat, before.lng)) return null
  return before
}

/** Pone `geo` en cada oferta. Sin proveedor, solo quedan las que se conservan de
 * `previous`; el resto queda con `geo: null`. */
export async function attachGeo(
  jobs: Job[],
  options: Omit<GeocoderOptions, 'cache'> & {
    cache?: GeoCache
    previous?: readonly Job[]
  },
): Promise<{
  resolved: number
  requests: number
  deferred: number
  kept: number
  outside: number
}> {
  const cache = options.cache ?? (await GeoCache.load())
  const geocoder = new Geocoder({ ...options, cache })
  const now = (options.now ?? Date.now)()
  const previous = new Map((options.previous ?? []).map((job) => [job.id, job]))
  let resolved = 0
  let kept = 0

  for (const job of jobs) {
    const found = await geocoder.lookup(job)
    if (found === undefined) {
      job.geo = carriedGeo(job, previous, now)
      if (job.geo) kept++
    } else {
      job.geo = found
    }
    if (job.geo) resolved++
  }

  await cache.save()
  return {
    resolved,
    requests: geocoder.requests,
    deferred: geocoder.deferred,
    kept,
    outside: geocoder.outside,
  }
}
