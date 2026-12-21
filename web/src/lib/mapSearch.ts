import { employerSlug } from './employers.ts'
import type { Job, MapBounds, Salary, SalaryPreference } from './types.ts'

export type { MapBounds } from './types.ts'

/**
 * Lógica pura del mapa de búsqueda: los puntos compactos que manda la API se
 * convierten en GeoJSON para el heat map y los clusters de empresas, y los
 * filtros de cercanía y sueldo se aplican en el navegador. El origen de la
 * persona nunca sale de acá.
 */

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

export interface MapGeo {
  lat: number
  lng: number
}

export interface MapCompany {
  slug: string
  name: string
  count: number
  lat: number
  lng: number
}

export interface MapFeature {
  type: 'Feature'
  geometry: { type: 'Point'; coordinates: [number, number] }
  properties: Record<string, string | number | boolean>
}

export interface MapFeatureCollection {
  type: 'FeatureCollection'
  features: MapFeature[]
}

export interface MapRangeFilters {
  /** Origen para el filtro de cercanía; null = sin filtro de distancia. */
  origin: MapGeo | null
  radiusKm: number
  salary: SalaryPreference
}

const EARTH_RADIUS_KM = 6371

const rad = (degrees: number): number => (degrees * Math.PI) / 180

/** Distancia en línea recta (haversine) entre dos puntos, en kilómetros. */
export function distanceKm(a: MapGeo, b: MapGeo): number {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const lat1 = rad(a.lat)
  const lat2 = rad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** La misma cuenta de sueldo que hace la API, pero local sobre los puntos. */
export function matchesSalary(
  salary: Salary | null,
  range: SalaryPreference,
): boolean {
  if (salary === null) return range.includeUnknown
  const low = salary.min ?? salary.max ?? 0
  const high = salary.max ?? salary.min ?? 0
  if (low === 0 && high === 0) return range.includeUnknown
  if (range.min !== null && high < range.min) return false
  if (range.max !== null && low > range.max) return false
  return true
}

export const hasSalaryRange = (range: SalaryPreference): boolean =>
  range.min !== null || range.max !== null || !range.includeUnknown

/**
 * Recorta los puntos por cercanía y sueldo. Con origen, además ordena de más
 * cerca a más lejos: es la lista de "Cerca de mí".
 */
export function filterMapJobs(
  jobs: readonly MapJob[],
  range: MapRangeFilters,
): MapJob[] {
  const salaryActive = hasSalaryRange(range.salary)
  const within = jobs.filter((job) => {
    if (salaryActive && !matchesSalary(job.salary, range.salary)) return false
    if (
      range.origin &&
      distanceKm(range.origin, { lat: job.lat, lng: job.lng }) > range.radiusKm
    )
      return false
    return true
  })
  if (!range.origin) return within
  return [...within].sort(
    (a, b) =>
      distanceKm(range.origin!, { lat: a.lat, lng: a.lng }) -
      distanceKm(range.origin!, { lat: b.lat, lng: b.lng }),
  )
}

const roundCoord = (value: number): number => Number(value.toFixed(6))

export function jobsGeoJson(jobs: readonly MapJob[]): MapFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: jobs.map((job) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [roundCoord(job.lng), roundCoord(job.lat)],
      },
      properties: {
        id: job.id,
        title: job.title,
        company: job.company ?? '',
        category: job.category,
      },
    })),
  }
}

/**
 * Una empresa por slug, con el promedio de sus puntos y cuántas ofertas
 * tiene. Se calcula sobre las ofertas ya filtradas, así las empresas del mapa
 * siempre coinciden con los puntos visibles.
 */
export function aggregateCompanies(jobs: readonly MapJob[]): MapCompany[] {
  const groups = new Map<
    string,
    MapCompany & { totalLat: number; totalLng: number }
  >()
  for (const job of jobs) {
    if (!job.company) continue
    const slug = employerSlug(job.company)
    if (!slug) continue
    const current = groups.get(slug)
    if (current) {
      current.count += 1
      current.totalLat += job.lat
      current.totalLng += job.lng
    } else {
      groups.set(slug, {
        slug,
        name: job.company,
        count: 1,
        totalLat: job.lat,
        totalLng: job.lng,
        lat: job.lat,
        lng: job.lng,
      })
    }
  }
  return [...groups.values()]
    .map((group) => ({
      slug: group.slug,
      name: group.name,
      count: group.count,
      lat: roundCoord(group.totalLat / group.count),
      lng: roundCoord(group.totalLng / group.count),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export function companiesGeoJson(
  companies: readonly MapCompany[],
): MapFeatureCollection {
  return {
    type: 'FeatureCollection',
    features: companies.map((company) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [roundCoord(company.lng), roundCoord(company.lat)],
      },
      properties: {
        slug: company.slug,
        name: company.name,
        count: company.count,
      },
    })),
  }
}

/** Aproximación para decidir si el mapa se movió de la zona aplicada. */
export function sameBounds(
  one: MapBounds | null,
  other: MapBounds | null,
): boolean {
  if (one === null || other === null) return one === other
  const tolerance = 0.0005
  return (
    Math.abs(one.west - other.west) < tolerance &&
    Math.abs(one.south - other.south) < tolerance &&
    Math.abs(one.east - other.east) < tolerance &&
    Math.abs(one.north - other.north) < tolerance
  )
}

/** Formato que entiende la API (`bbox=west,south,east,north`). */
export const boundsToParam = (bounds: MapBounds): string =>
  [bounds.west, bounds.south, bounds.east, bounds.north]
    .map((value) => roundCoord(value))
    .join(',')
