import { htmlToText } from '../careers/text.ts'
import {
  type CountryCode,
  countryName,
  currencyOf,
  DEFAULT_COUNTRY,
  readCountryConfig,
} from '../countries.ts'
import { fetchJson } from '../http.ts'
import type {
  JobDetail,
  JobStub,
  JobType,
  Remote,
  Salary,
  Source,
} from '../types.ts'

/**
 * JSearch (RapidAPI): búsqueda de Google for Jobs por país. La clave es la de
 * RapidAPI de la persona (`JOBIT_RAPID_TOKEN`) y se pide una sola página por
 * corrida, porque cada página se cobra contra su cuota.
 */
const SEARCH_URL = 'https://jsearch.p.rapidapi.com/search-v2'
const HOST = 'jsearch.p.rapidapi.com'
/** JSearch devuelve diez ofertas por página. */
const NUM_PAGES = 1
const DELAY_MS = 800

type Row = Record<string, unknown>
type Env = Record<string, string | undefined>

/** La consulta de JSearch para un país: `query` en español y `country` en ISO. */
export function queryFor(country: CountryCode = DEFAULT_COUNTRY): {
  query: string
  country: string
} {
  const code = country.toUpperCase()
  return {
    query: `empleos en ${countryName(code)}`,
    country: code.toLowerCase(),
  }
}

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

export function readToken(env: Env = process.env): string | null {
  return (env.JOBIT_RAPID_TOKEN ?? '').trim() || null
}

export const jsearchEnabled = (env: Env = process.env): boolean =>
  readToken(env) !== null

function jobTypeOf(value: unknown): JobType | null {
  if (typeof value !== 'string') return null
  const key = value.toUpperCase().replace(/[^A-Z]/g, '')
  if (key === 'FULLTIME') return 'full_time'
  if (key === 'PARTTIME') return 'part_time'
  if (key === 'INTERN' || key === 'INTERNSHIP') return 'internship'
  const text = value.toLowerCase()
  if (/tiempo completo|jornada completa/.test(text)) return 'full_time'
  if (/medio tiempo|part time/.test(text)) return 'part_time'
  if (/pasant|practica|pr[áa]ctica|practicas/.test(text)) return 'internship'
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

function readRemote(raw: Row): Remote | null {
  if (raw.job_is_remote === true) return 'remote'
  const kind = str(raw.job_workplace_type).toLowerCase()
  if (kind === 'remote') return 'remote'
  if (kind === 'hybrid') return 'hybrid'
  return null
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

/** La respuesta de JSearch: `{ status, data: { jobs: [...] } }`, la envoltura
 * vieja con `data: [...]`, o las filas sueltas. */
export function rowsFromPayload(payload: unknown): Row[] {
  let rows: unknown[] = []
  if (Array.isArray(payload)) {
    rows = payload
  } else if (payload !== null && typeof payload === 'object') {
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
  return rows.filter(
    (row): row is Row =>
      row !== null && typeof row === 'object' && !Array.isArray(row),
  )
}

export interface Mapped {
  stub: JobStub
  raw: Row
}

export function mapRow(
  raw: Row,
  today = new Date().toISOString(),
  country: CountryCode = DEFAULT_COUNTRY,
): Mapped | null {
  const title = str(raw.job_title)
  const applyUrl = str(raw.job_apply_link)
  if (!title || !isHttpUrl(applyUrl)) return null

  /** La consulta ya pide el país configurado; una fila de otro se descarta. */
  const expected = country.toUpperCase()
  const rowCountry = str(raw.job_country).toUpperCase()
  if (rowCountry && rowCountry !== expected) return null

  const sourceId = str(raw.job_id) || applyUrl
  return {
    raw,
    stub: {
      source: 'jsearch',
      source_id: sourceId,
      title,
      company: str(raw.employer_name) || null,
      department: str(raw.job_state) || null,
      city: str(raw.job_city) || null,
      category_raw: 'otros',
      date_posted: postedAt(raw) || today,
      remote: readRemote(raw),
      job_type: readJobType(raw),
      no_experience: false,
      apply_url: applyUrl,
    },
  }
}

export function parseDetail(raw: unknown): JobDetail | null {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return null
  const row = raw as Row
  return {
    description: htmlToText(str(row.job_description)),
    requirements: null,
    salary: readSalary(row),
    experience_years_min: null,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    opens_at: null,
    no_experience: false,
    job_type: readJobType(row),
  }
}

/** Lo que collect() ve y fetchDetail() devuelve sin pedir nada de nuevo. */
const rawBySourceId = new Map<string, Row>()

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  const token = readToken()
  if (!token) return []
  const { country } = readCountryConfig()
  const search = queryFor(country)

  const url = new URL(SEARCH_URL)
  url.searchParams.set('query', search.query)
  url.searchParams.set('country', search.country)
  url.searchParams.set('page', '1')
  url.searchParams.set('num_pages', String(NUM_PAGES))

  const payload = await fetchJson<unknown>(url.toString(), DELAY_MS, {
    // Una búsqueda que falla no se reintenta: cada pedido se cobra igual.
    retries: 0,
    headers: {
      'x-rapidapi-key': token,
      'x-rapidapi-host': HOST,
    },
  })
  if (!payload) return []

  const rows = rowsFromPayload(payload)
  const found = new Map<string, Mapped>()
  for (const row of rows) {
    const mapped = mapRow(row, undefined, country)
    if (mapped) found.set(mapped.stub.source_id, mapped)
  }

  rawBySourceId.clear()
  for (const [id, mapped] of found) rawBySourceId.set(id, mapped.raw)
  onProgress(`  búsqueda ${country}: ${found.size}/${rows.length} filas`)
  return [...found.values()].map((mapped) => mapped.stub)
}

export const jsearch: Source = {
  id: 'jsearch',
  collect,
  // La fila del listado ya trae la descripción: no hay segundo pedido.
  fetchDetail: async (stub) => rawBySourceId.get(stub.source_id) ?? null,
  parseDetail,
}
