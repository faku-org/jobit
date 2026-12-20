import { categoryLabel } from '@jobit/worker/categories'
import { DEFAULT_COUNTRY, parseCountry } from '@jobit/worker/countries'
import {
  type Mapped,
  extractRows,
  mapSearchRow,
  parseDetail,
} from '@jobit/worker/sources/treg-map'
import type { Job } from '../types.ts'
import type { ApiSource, SourceError, SourceResult } from './types.ts'

/** La respuesta del proxy propio, que a su vez devuelve lo del gateway. */
export const PROXY_PATH = '/api/fuentes/treg'

/**
 * Treg (https://treg.to/jobs-api) como fuente del navegador: la persona pega
 * su clave del gateway y la búsqueda por país se pide a través del proxy de
 * JobIt, que la reenvía al gateway sin guardar ni registrar nada.
 *
 * El mapeo es el mismo del worker (`worker/src/sources/treg-map.ts`): si la
 * fila del gateway cambia de forma, se arregla en un solo lugar y las dos
 * listas cuentan igual.
 */

const TIMEOUT_MS = 15_000
/** Una página por consulta: cada llamada del gateway se cobra (10 filas
 * entran en el tope de US$0.02 que pone el proxy). */
const PAGE_LIMIT = 10

type Row = Record<string, unknown>

function toJob(mapped: Mapped): Job {
  const { stub, raw } = mapped
  const detail = parseDetail(raw)
  return {
    id: `treg:${stub.source_id}`,
    source: 'treg',
    source_id: stub.source_id,
    title: stub.title,
    company: stub.company,
    department: stub.department,
    city: stub.city,
    category: 'otros',
    category_label: categoryLabel('otros'),
    date_posted: stub.date_posted,
    level: null,
    remote: stub.remote,
    job_type: detail?.job_type ?? stub.job_type,
    salary: detail?.salary ?? null,
    experience_years_min: null,
    no_experience: false,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    description: detail?.description ?? '',
    requirements: null,
    apply_url: stub.apply_url,
    duplicates: [],
  }
}

/** La respuesta del gateway: `{output: {jobs, next_cursor}}`, o las filas sueltas. */
export function jobsFromPayload(payload: unknown): Job[] {
  const output =
    payload !== null &&
    typeof payload === 'object' &&
    'output' in payload &&
    typeof (payload as Row).output === 'object'
      ? (payload as Row).output
      : payload
  return extractRows(output)
    .slice(0, PAGE_LIMIT)
    .flatMap((row) => {
      const mapped = mapSearchRow(row)
      return mapped ? [toJob(mapped)] : []
    })
}

/** El código que devuelve el proxy: un enum chico, nunca el texto del gateway. */
export function errorFrom(status: number, body: unknown): SourceError {
  const code =
    body !== null && typeof body === 'object' ? (body as Row).error : undefined
  if (code === 'sin_clave') return 'sin_clave'
  if (code === 'clave_invalida') return 'clave_invalida'
  if (code === 'sin_cupo') return 'sin_cupo'
  if (code === 'sin_respuesta') return 'sin_respuesta'
  return status === 401 || status === 403 ? 'clave_invalida' : 'sin_respuesta'
}

export async function search(
  key: string,
  signal?: AbortSignal,
  country = DEFAULT_COUNTRY,
): Promise<SourceResult> {
  const cleaned = key.trim()
  if (!cleaned) return { jobs: [], error: 'sin_clave' }
  const code = parseCountry(country) ?? DEFAULT_COUNTRY

  try {
    const response = await fetch(PROXY_PATH, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Treg-Token': cleaned,
      },
      body: JSON.stringify({ country: code, limit: PAGE_LIMIT }),
      signal: signal ?? AbortSignal.timeout(TIMEOUT_MS),
    })

    const payload: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      return { jobs: [], error: errorFrom(response.status, payload) }
    }

    const jobs = jobsFromPayload(payload)
    if (jobs.length === 0) return { jobs: [], error: 'sin_ofertas' }
    return { jobs, error: null }
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') {
      return { jobs: [], error: 'sin_respuesta' }
    }
    return { jobs: [], error: 'sin_respuesta' }
  }
}

export const treg: ApiSource = {
  id: 'treg',
  name: 'Treg',
  keyUrl: 'https://treg.to/jobs-api',
  needsKey: true,
  search,
}
