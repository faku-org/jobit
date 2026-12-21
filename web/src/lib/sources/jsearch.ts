import { categoryLabel } from '@jobit/worker/categories'
import {
  countryName,
  currencyOf,
  DEFAULT_COUNTRY,
  parseCountry,
} from '@jobit/worker/countries'
import type { Job, JobType, Salary } from '../types.ts'
import type { ApiSource, SourceError, SourceResult } from './types.ts'

/**
 * JSearch (RapidAPI) como fuente del navegador: la persona pega su clave de
 * RapidAPI y la búsqueda sale directo de su navegador. La API abre CORS (el
 * preflight permite `x-rapidapi-key` y `x-rapidapi-host` y refleja el origen,
 * también en desarrollo), así que la clave no pasa por JobIt.
 *
 * Una página de 10 ofertas por consulta alcanza para sumar al tablero sin
 * gastar la cuota de la persona: cada página se cobra contra su plan.
 */

const SEARCH_URL = 'https://jsearch.p.rapidapi.com/search-v2'
const HOST = 'jsearch.p.rapidapi.com'
/** JSearch devuelve diez ofertas por página. */
const NUM_PAGES = 1
const TIMEOUT_MS = 15_000

type Row = Record<string, unknown>

const str = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : ''

const num = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) ? value : null

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function jobTypeOf(value: unknown): JobType | null {
  if (typeof value !== 'string') return null
  const key = value.toUpperCase().replace(/[^A-Z]/g, '')
  if (key === 'FULLTIME') return 'full_time'
  if (key === 'PARTTIME') return 'part_time'
  if (key === 'INTERN' || key === 'INTERNSHIP') return 'internship'
  const text = value.toLowerCase()
  if (/tiempo completo|jornada completa/.test(text)) return 'full_time'
  if (/medio tiempo|part time/.test(text)) return 'part_time'
  if (/pasant|pr[áa]ctica/.test(text)) return 'internship'
  return null
}

function readJobType(raw: Row): JobType | null {
  const types = raw.job_employment_types
  if (Array.isArray(types)) {
    for (const value of types) {
      const kind = jobTypeOf(value)
      if (kind) return kind
    }
  }
  return jobTypeOf(raw.job_employment_type)
}

function readSalary(raw: Row): Salary | null {
  const min = num(raw.job_min_salary)
  const max = num(raw.job_max_salary)
  if (min === null && max === null) return null
  const country = str(raw.job_country).toUpperCase() || DEFAULT_COUNTRY
  return {
    min,
    max,
    currency: str(raw.job_salary_currency) || currencyOf(country),
  }
}

function postedAt(raw: Row): string {
  const iso = str(raw.job_posted_at_datetime_utc)
  if (iso && !Number.isNaN(Date.parse(iso))) return new Date(iso).toISOString()
  const timestamp = num(raw.job_posted_at_timestamp)
  if (timestamp !== null) {
    const date = new Date(timestamp * 1000)
    if (!Number.isNaN(date.getTime())) return date.toISOString()
  }
  return new Date().toISOString()
}

function toJob(raw: Row, expectedCountry = DEFAULT_COUNTRY): Job | null {
  const title = str(raw.job_title)
  const applyUrl = str(raw.job_apply_link)
  if (!title || !isHttpUrl(applyUrl)) return null

  /** La consulta ya pide el país activo; una fila de otro se descarta igual. */
  const country = str(raw.job_country).toUpperCase()
  if (country && country !== expectedCountry.toUpperCase()) return null

  const isRemote = raw.job_is_remote === true
  const sourceId = str(raw.job_id) || applyUrl
  const company = str(raw.employer_name)
  const state = str(raw.job_state)
  const city = str(raw.job_city)

  return {
    id: `jsearch:${sourceId}`,
    source: 'jsearch',
    source_id: sourceId,
    title,
    company: company || null,
    department: state || null,
    city: city || null,
    category: 'otros',
    category_label: categoryLabel('otros'),
    date_posted: postedAt(raw),
    level: null,
    remote: isRemote ? 'remote' : null,
    job_type: readJobType(raw),
    salary: readSalary(raw),
    experience_years_min: null,
    no_experience: false,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    description:
      typeof raw.job_description === 'string' ? raw.job_description : '',
    requirements: null,
    apply_url: applyUrl,
    duplicates: [],
  }
}

/** La respuesta de JSearch: `{ status, data: { jobs: [...] } }`, la envoltura
 * vieja con `data: [...]`, o las filas sueltas. */
export function jobsFromPayload(
  payload: unknown,
  country: string = DEFAULT_COUNTRY,
): Job[] {
  let rows: unknown[] = Array.isArray(payload) ? payload : []
  if (
    !Array.isArray(payload) &&
    payload !== null &&
    typeof payload === 'object'
  ) {
    const data = (payload as Row).data
    if (Array.isArray(data)) rows = data
    else if (
      data !== null &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      Array.isArray((data as Row).jobs)
    ) {
      rows = (data as Row).jobs as unknown[]
    } else if (Array.isArray((payload as Row).jobs)) {
      rows = (payload as Row).jobs as unknown[]
    }
  }

  return rows.flatMap((row) => {
    if (row === null || typeof row !== 'object') return []
    const job = toJob(row as Row, country)
    return job ? [job] : []
  })
}

/** Los estados de RapidAPI traducidos a los códigos del panel. */
export function errorFrom(status: number): SourceError {
  if (status === 401 || status === 403) return 'clave_invalida'
  if (status === 429) return 'sin_cupo'
  return 'sin_respuesta'
}

function isEnvelope(payload: unknown): boolean {
  if (Array.isArray(payload)) return true
  if (payload === null || typeof payload !== 'object') return false
  const data = (payload as Row).data
  return (
    Array.isArray(data) ||
    (data !== null &&
      typeof data === 'object' &&
      !Array.isArray(data) &&
      Array.isArray((data as Row).jobs)) ||
    Array.isArray((payload as Row).jobs)
  )
}

export async function search(
  key: string,
  signal?: AbortSignal,
  country = DEFAULT_COUNTRY,
): Promise<SourceResult> {
  const cleaned = key.trim()
  if (!cleaned) return { jobs: [], error: 'sin_clave' }
  const code = parseCountry(country) ?? DEFAULT_COUNTRY

  const url = new URL(SEARCH_URL)
  url.searchParams.set('query', `empleos en ${countryName(code)}`)
  url.searchParams.set('country', code.toLowerCase())
  url.searchParams.set('page', '1')
  url.searchParams.set('num_pages', String(NUM_PAGES))

  try {
    const response = await fetch(url, {
      headers: {
        'x-rapidapi-key': cleaned,
        'x-rapidapi-host': HOST,
      },
      signal: signal ?? AbortSignal.timeout(TIMEOUT_MS),
    })

    const payload: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      return { jobs: [], error: errorFrom(response.status) }
    }

    if (!isEnvelope(payload)) return { jobs: [], error: 'formato_raro' }

    const jobs = jobsFromPayload(payload, code)
    if (jobs.length === 0) return { jobs: [], error: 'sin_ofertas' }
    return { jobs, error: null }
  } catch {
    return { jobs: [], error: 'sin_respuesta' }
  }
}

export const jsearch: ApiSource = {
  id: 'jsearch',
  name: 'JSearch',
  keyUrl: 'https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch',
  needsKey: true,
  search,
}
