import type { ExchangeRate } from '@jobit/worker/business-indicators'
import type { MarketHistory } from './analyst.ts'
import type { MarketReport } from './market.ts'
import type { MapResponse } from './mapSearch.ts'
import { type Ranking, isEmptyRanking } from './ranking.ts'
import type { UsageEvent } from './events.ts'
import {
  type EtherAnswer,
  EtherRequestError,
  type EtherStatus,
} from './ether.ts'
import type { TestDuration } from './selfTestTime.ts'
import { type Privacy, allows } from './privacy.ts'
import type { AnonymousStats } from './stats.ts'
import type {
  Filters,
  Job,
  JobsResponse,
  MapBounds,
  Meta,
  Preferences,
  SalaryPreference,
  Sort,
} from './types.ts'

export const PAGE_SIZE = 50

/** Lo máximo que la API sirve de una: sirve para recuperar de un pedido lo que
 * ya se había paginado, en vez de volver a la primera página. */
export const MAX_PAGE = 200

/** Everything that decides which offers come back, minus the page. */
export interface JobsQueryOptions {
  filters: Filters
  /** Restricts the result to these ids, used by the saved-jobs view. */
  ids?: string[]
  /** When set, only jobs matching these preferences are asked for. */
  preferences?: Preferences
  /** Rubros and departamentos the person hid: the one setting that removes
   * offers whatever else the query says. */
  hiddenCategories?: string[]
  hiddenDepartments?: string[]
  /** Pay range asked for; offers with no published pay follow includeUnknown. */
  salary?: SalaryPreference
  /** Job boards to read from; empty or absent means all of them. */
  sources?: string[]
  /** Empresas donde trabajó la persona: recorta a sus ofertas. Gana sobre
   * `filters.company` cuando está. */
  myCompanies?: string[]
  /** Zona del mapa: solo ofertas con coordenadas dentro del rectángulo. */
  bbox?: MapBounds
  sort?: Sort
  /** Read only by the "match" sort: what to put first. */
  ranking?: Ranking
  /** Lo que dice si el perfil puede viajar en la consulta. Sin esto no se
   * ordena por encaje: el orden del perfil es opcional, la búsqueda no. */
  privacy?: Privacy
}

export interface JobsRequest extends JobsQueryOptions {
  offset: number
  /** Cuántas traer; una página si no se dice otra cosa. */
  limit?: number
}

/** An id no job can have, so the API answers an impossible query with zero rows. */
const NO_MATCH = 'none'

/**
 * A dimension carries both an explicit filter and, when "solo similares" is on,
 * the preferred values: the query is their intersection. `null` means the two
 * contradict each other and nothing can match.
 */
function intersect(selected: string, preferred: string[]): string[] | null {
  if (!selected) return preferred
  if (preferred.length === 0) return [selected]
  return preferred.includes(selected) ? [selected] : null
}

/** The ranking travels as one param per dimension; order is the preference. */
function appendRanking(params: URLSearchParams, ranking: Ranking): void {
  const lists: [string, string[]][] = [
    ['rank_category', ranking.categories],
    ['rank_department', ranking.departments],
    ['rank_mode', ranking.modes],
    ['rank_level', ranking.levels],
    ['rank_job_type', ranking.jobTypes],
  ]

  for (const [name, values] of lists) {
    if (values.length > 0) params.set(name, values.join(','))
  }

  if (ranking.salaryTarget !== null)
    params.set('rank_salary', String(ranking.salaryTarget))
  if (ranking.noExperience) params.set('rank_no_experience', 'true')
  if (ranking.education !== null)
    params.set('rank_education', String(ranking.education))
  if (ranking.experienceYears !== null) {
    params.set('rank_experience', String(ranking.experienceYears))
  }
  if (ranking.mix !== 'balanced') params.set('rank_mix', ranking.mix)
}

function buildQuery(request: JobsRequest): string {
  const {
    filters,
    offset,
    ids,
    preferences,
    salary,
    sources,
    sort,
    ranking,
    privacy,
  } = request
  const params = new URLSearchParams()
  const dimensions: [string, string, string[]][] = [
    ['category', filters.category, preferences?.categories ?? []],
    ['level', filters.level, preferences?.levels ?? []],
    ['remote', filters.mode, preferences?.modes ?? []],
    ['job_type', filters.jobType, preferences?.jobTypes ?? []],
  ]

  let impossible = false
  for (const [name, selected, preferred] of dimensions) {
    const values = intersect(selected, preferred)
    if (values === null) impossible = true
    else if (values.length > 0) params.set(name, values.join(','))
  }

  if (impossible) params.set('ids', NO_MATCH)
  else if (ids) params.set('ids', ids.join(','))

  if (sources && sources.length > 0) params.set('source', sources.join(','))

  /** "De mi experiencia" pisa la empresa elegida a mano. */
  if (request.myCompanies && request.myCompanies.length > 0) {
    params.set('company', request.myCompanies.join(','))
  } else if (filters.company) {
    params.set('company', filters.company)
  }

  if (filters.title) params.set('title', filters.title)
  if (filters.place) params.set('place', filters.place)

  if (request.hiddenCategories?.length) {
    params.set('hide_category', request.hiddenCategories.join(','))
  }
  if (request.hiddenDepartments?.length) {
    params.set('hide_department', request.hiddenDepartments.join(','))
  }

  if (salary) {
    if (salary.min !== null) params.set('salary_min', String(salary.min))
    if (salary.max !== null) params.set('salary_max', String(salary.max))
    if (!salary.includeUnknown) params.set('salary_unknown', 'false')
  }

  /** El atajo `sueldo:` pisa la preferencia guardada. */
  if (filters.salaryMin !== null)
    params.set('salary_min', String(filters.salaryMin))

  /** El perfil viaja en la consulta para ordenar por encaje y para decidir qué
   * destacadas corresponden; sin permiso no viaja y se ven todas. */
  const profiled =
    ranking !== undefined &&
    !isEmptyRanking(ranking) &&
    privacy !== undefined &&
    allows(privacy, 'ranking')

  if (sort && (sort !== 'match' || profiled)) params.set('sort', sort)
  if (profiled) appendRanking(params, ranking)

  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.department) params.set('department', filters.department)
  if (filters.noExperience) params.set('no_experience', 'true')
  if (filters.days !== null) params.set('days', String(filters.days))
  if (request.bbox) {
    const { west, south, east, north } = request.bbox
    params.set(
      'bbox',
      [west, south, east, north]
        .map((value) => Number(value.toFixed(6)))
        .join(','),
    )
  }
  params.set('limit', String(Math.min(request.limit ?? PAGE_SIZE, MAX_PAGE)))
  params.set('offset', String(offset))
  return params.toString()
}

/**
 * La misma consulta, sin la página: dos vistas con los mismos filtros piden lo
 * mismo y comparten lo ya traído. Es la clave de la caché y de los prefetch.
 */
export const jobsQueryKey = (options: JobsQueryOptions): string =>
  buildQuery({ ...options, offset: 0, limit: PAGE_SIZE })

/** True for the rejection a cancelled fetch throws, which is never an error. */
export const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'AbortError'

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`La API respondió ${response.status}`)
  return (await response.json()) as T
}

export function fetchJobs(
  request: JobsRequest,
  signal?: AbortSignal,
): Promise<JobsResponse> {
  return getJson<JobsResponse>(`/api/jobs?${buildQuery(request)}`, signal)
}

/** La misma consulta pero ya armada, que es como viaja un prefetch: la clave
 * de la caché es exactamente la query de su primera página. */
export function fetchJobsQuery(
  query: string,
  signal?: AbortSignal,
): Promise<JobsResponse> {
  return getJson<JobsResponse>(`/api/jobs?${query}`, signal)
}

/** One offer by id, used by a shared link and by the embed. */
export function fetchJob(id: string, signal?: AbortSignal): Promise<Job> {
  return getJson<Job>(`/api/jobs/${encodeURIComponent(id)}`, signal)
}

/** El error propio de la búsqueda por significado: 503 es embedder caído. */
export class SemanticSearchError extends Error {
  status: number

  constructor(status: number) {
    super(`La búsqueda semántica respondió ${status}`)
    this.name = 'SemanticSearchError'
    this.status = status
  }
}

/**
 * Búsqueda semántica de ofertas (`GET /api/search`). El texto viaja en la
 * query, no se guarda y no pide cuenta; la paleta la usa con un límite chico.
 */
export async function fetchSemanticSearch(
  q: string,
  limit = 5,
  signal?: AbortSignal,
): Promise<JobsResponse> {
  const params = new URLSearchParams({ q, limit: String(limit) })
  const response = await fetch(`/api/search?${params.toString()}`, { signal })
  if (!response.ok) throw new SemanticSearchError(response.status)
  return (await response.json()) as JobsResponse
}

/** Estado del asistente Ether para la sesión actual (o anónimo). */
export async function fetchEtherStatus(
  signal?: AbortSignal,
): Promise<EtherStatus> {
  const response = await fetch('/api/ether/status', {
    signal,
    cache: 'no-store',
  })
  if (!response.ok) throw new EtherRequestError(response.status)
  return (await response.json()) as EtherStatus
}

/** Un mensaje suelto a Ether. No hay historial: el servidor no lo recuerda. */
export async function askEther(
  message: string,
  signal?: AbortSignal,
): Promise<EtherAnswer> {
  const response = await fetch('/api/ether/ask', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
    signal,
  })
  const body = (await response.json().catch(() => null)) as {
    answer?: unknown
    remaining?: unknown
    error?: unknown
  } | null
  if (!response.ok) {
    const code = typeof body?.error === 'string' ? body.error : ''
    const header = Number(response.headers.get('retry-after'))
    throw new EtherRequestError(
      response.status,
      code,
      Number.isFinite(header) && header > 0 ? header : null,
    )
  }
  return body as unknown as EtherAnswer
}

/** Puntos compactos del mapa para la misma consulta que la lista. */
export function fetchMapJobs(
  options: JobsQueryOptions,
  signal?: AbortSignal,
): Promise<MapResponse> {
  const query = buildQuery({ ...options, offset: 0, limit: PAGE_SIZE })
  return getJson<MapResponse>(`/api/jobs/map?${query}`, signal)
}

export function fetchMeta(signal?: AbortSignal): Promise<Meta> {
  return getJson<Meta>('/api/meta', signal)
}

/** The whole board summarised; carries nothing about the person asking. */
export function fetchMarket(
  signal?: AbortSignal,
  category = '',
  department = '',
): Promise<MarketReport> {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (department) params.set('department', department)
  const query = params.size > 0 ? `?${params}` : ''
  return getJson<MarketReport>(`/api/market${query}`, signal)
}

/** Las cotizaciones del BCU que la API guarda en memoria. */
export async function fetchRates(
  signal?: AbortSignal,
): Promise<ExchangeRate[]> {
  const { rates } = await getJson<{ rates: ExchangeRate[] }>(
    '/api/indicators/rates',
    signal,
  )
  return rates
}

/** La serie diaria del tablero, para la vista del analista: solo agregados. */
export function fetchMarketHistory(
  signal?: AbortSignal,
): Promise<MarketHistory> {
  return getJson<MarketHistory>('/api/market/history', signal)
}

/** Cuánto tarda la gente en el test de autoconocimiento (mediana, o null sin
 * muestra). Público y agregado: nada de la persona que pregunta. */
export function fetchTestDuration(signal?: AbortSignal): Promise<TestDuration> {
  return getJson<TestDuration>('/api/selftest/duration', signal)
}

/** The one request that carries anything about the person, and it carries no
 * identifier: see stats.ts for the whole payload. */
export async function sendStats(
  payload: AnonymousStats,
  privacy: Privacy,
): Promise<void> {
  if (!allows(privacy, 'stats')) return

  const response = await fetch('/api/stats', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  })
  if (!response.ok) throw new Error(`La API respondió ${response.status}`)
}

/** Los eventos de uso se mandan al irse de la pestaña, así que `sendBeacon`:
 * es el único envío que el navegador garantiza mientras descarga la página.
 * No devuelve nada porque no hay a quién avisarle si falló. */
export function sendEvents(events: UsageEvent[], privacy: Privacy): void {
  if (!allows(privacy, 'stats')) return

  const body = JSON.stringify({ events })

  if (
    navigator.sendBeacon(
      '/api/events',
      new Blob([body], { type: 'application/json' }),
    )
  )
    return

  void fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {})
}
