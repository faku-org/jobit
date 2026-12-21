import { filterJobs } from './filter.ts'
import { jobGeo } from './place.ts'
import type { Job, JobsQuery, MapBounds, Result } from './types.ts'

/**
 * Puntos del mapa de búsqueda. La API manda solo lo necesario para el heat map,
 * los clusters de empresas y la lista compacta; el navegador arma el GeoJSON y
 * filtra por cercanía y sueldo sin que el origen de la persona salga de ahí.
 *
 * Tope de puntos: el tablero ronda las 2400 ofertas y MapLibre dibuja ese
 * GeoJSON en el cliente sin problema. Si el feed crece, se recorta parejo en
 * vez de mandar un JSON gigante.
 */
export const MAP_POINT_LIMIT = 5000

export interface MapJob {
  id: string
  title: string
  company: string | null
  category: string
  category_label: string
  department: string | null
  city: string | null
  date_posted: string
  level: Job['level']
  remote: Job['remote']
  job_type: Job['job_type']
  no_experience: boolean
  salary: Job['salary']
  lat: number
  lng: number
  place: string
}

export interface MapResponse {
  total: number
  jobs: MapJob[]
}

/** Rectángulo `west,south,east,north`, o error si no es un pedido válido. */
export function parseBounds(
  raw: string | undefined,
): Result<MapBounds | undefined> {
  if (raw === undefined || raw.trim() === '')
    return { ok: true, value: undefined }
  const parts = raw.split(',').map((part) => Number(part.trim()))
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) {
    return { ok: false, error: 'bbox inválido: se esperan cuatro números' }
  }
  const [west, south, east, north] = parts as [number, number, number, number]
  if (
    Math.abs(west) > 180 ||
    Math.abs(east) > 180 ||
    Math.abs(south) > 90 ||
    Math.abs(north) > 90 ||
    west > east ||
    south > north
  ) {
    return { ok: false, error: 'bbox inválido: coordenadas fuera de rango' }
  }
  return { ok: true, value: { west, south, east, north } }
}

function toMapJob(job: Job): MapJob | null {
  const geo = jobGeo(job)
  if (!geo) return null
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    category: job.category,
    category_label: job.category_label,
    department: job.department,
    city: job.city,
    date_posted: job.date_posted,
    level: job.level,
    remote: job.remote,
    job_type: job.job_type,
    no_experience: job.no_experience,
    salary: job.salary,
    lat: geo.lat,
    lng: geo.lng,
    place: geo.label,
  }
}

export function mapJobs(
  jobs: Job[],
  query: JobsQuery,
  now: number = Date.now(),
): MapResponse {
  const found = filterJobs(
    jobs,
    { ...query, offset: 0, limit: MAP_POINT_LIMIT },
    now,
  ).jobs
  const points = found.flatMap((job) => {
    const point = toMapJob(job)
    return point ? [point] : []
  })
  return { total: points.length, jobs: points }
}
