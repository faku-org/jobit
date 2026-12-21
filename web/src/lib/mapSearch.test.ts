import { describe, expect, test } from 'bun:test'
import {
  aggregateCompanies,
  boundsToParam,
  companiesGeoJson,
  distanceKm,
  filterMapJobs,
  jobsGeoJson,
  matchesSalary,
  sameBounds,
} from './mapSearch.ts'
import type { MapJob } from './mapSearch.ts'
import { EMPTY_SALARY } from './types.ts'

const job = (overrides: Partial<MapJob> & Pick<MapJob, 'id'>): MapJob => ({
  title: 'Vendedor',
  company: 'Empresa SA',
  category: 'ventas',
  category_label: 'Ventas',
  department: 'Montevideo',
  city: 'Montevideo',
  date_posted: '2026-08-16T00:00:00',
  level: 'entry',
  remote: null,
  job_type: 'full_time',
  no_experience: false,
  salary: null,
  lat: -34.9,
  lng: -56.18,
  place: 'Montevideo',
  ...overrides,
})

describe('distanceKm', () => {
  test('mismo punto es cero y un grado de latitud ronda 111 km', () => {
    expect(distanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 })).toBe(0)
    const north = distanceKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })
    expect(north).toBeGreaterThan(111)
    expect(north).toBeLessThan(112)
  })
})

describe('matchesSalary', () => {
  test('sin rango acepta todo, incluso ofertas sin sueldo', () => {
    expect(matchesSalary(null, EMPTY_SALARY)).toBe(true)
    expect(
      matchesSalary({ min: 20000, max: null, currency: 'UYU' }, EMPTY_SALARY),
    ).toBe(true)
  })

  test('respeta min, max y las ofertas que no publican sueldo', () => {
    const range = { min: 30000, max: 50000, includeUnknown: false }
    expect(matchesSalary(null, range)).toBe(false)
    expect(
      matchesSalary({ min: 25000, max: null, currency: 'UYU' }, range),
    ).toBe(false)
    expect(
      matchesSalary({ min: 35000, max: null, currency: 'UYU' }, range),
    ).toBe(true)
    expect(
      matchesSalary({ min: 55000, max: 60000, currency: 'UYU' }, range),
    ).toBe(false)
  })
})

describe('filterMapJobs', () => {
  const jobs = [
    job({ id: 'near', lat: -34.9, lng: -56.18 }),
    job({ id: 'far', lat: -34.9, lng: -54.95 }),
    job({
      id: 'well-paid',
      lat: -34.91,
      lng: -56.17,
      salary: { min: 40000, max: null, currency: 'UYU' },
    }),
  ]
  const origin = { lat: -34.9, lng: -56.18 }

  test('con origen filtra por radio y ordena de más cerca a más lejos', () => {
    const result = filterMapJobs(jobs, {
      origin,
      radiusKm: 10,
      salary: EMPTY_SALARY,
    })
    expect(result.map((entry) => entry.id)).toEqual(['near', 'well-paid'])
  })

  test('sin origen no recorta por distancia', () => {
    const result = filterMapJobs(jobs, {
      origin: null,
      radiusKm: 10,
      salary: EMPTY_SALARY,
    })
    expect(result).toHaveLength(3)
  })

  test('el rango de sueldo recorta aunque no haya origen', () => {
    const result = filterMapJobs(jobs, {
      origin: null,
      radiusKm: 10,
      salary: { min: 30000, max: null, includeUnknown: false },
    })
    expect(result.map((entry) => entry.id)).toEqual(['well-paid'])
  })
})

describe('GeoJSON y empresas', () => {
  const jobs = [
    job({
      id: 'a',
      company: 'Empresa SA',
      lat: -34.90123456,
      lng: -56.18123456,
    }),
    job({ id: 'b', company: 'Empresa SA', lat: -34.91, lng: -56.19 }),
    job({ id: 'c', company: 'Otra', lat: -34.95, lng: -56.2 }),
    job({ id: 'd', company: null }),
  ]

  test('jobsGeoJson usa [lng, lat] y redondea a seis decimales', () => {
    const result = jobsGeoJson(jobs)
    expect(result.type).toBe('FeatureCollection')
    expect(result.features).toHaveLength(4)
    expect(result.features[0]?.geometry.coordinates).toEqual([
      -56.181235, -34.901235,
    ])
    expect(result.features[0]?.properties).toMatchObject({
      id: 'a',
      title: 'Vendedor',
    })
  })

  test('agrupa empresas por slug con el promedio de sus puntos', () => {
    const companies = aggregateCompanies(jobs)
    expect(companies.map((entry) => [entry.slug, entry.count])).toEqual([
      ['empresa-sa', 2],
      ['otra', 1],
    ])
    const first = companies[0]!
    expect(first.lat).toBeCloseTo((-34.90123456 - 34.91) / 2, 5)
    expect(first.lng).toBeCloseTo((-56.18123456 - 56.19) / 2, 5)
  })

  test('companiesGeoJson manda slug, nombre y conteo', () => {
    const result = companiesGeoJson(aggregateCompanies(jobs))
    expect(result.features[0]?.properties).toMatchObject({
      slug: 'empresa-sa',
      name: 'Empresa SA',
      count: 2,
    })
  })
})

describe('zona del mapa', () => {
  test('sameBounds tolera el redondeo de la vista y distingue una zona nueva', () => {
    const one = { west: -56.4, south: -35.2, east: -55.8, north: -34.5 }
    expect(sameBounds(one, { ...one, west: -56.4002 })).toBe(true)
    expect(sameBounds(one, { ...one, west: -56.5 })).toBe(false)
    expect(sameBounds(one, null)).toBe(false)
    expect(sameBounds(null, null)).toBe(true)
  })

  test('boundsToParam escribe cuatro números redondeados', () => {
    expect(
      boundsToParam({
        west: -56.18123456,
        south: -35,
        east: -55.8,
        north: -34.5,
      }),
    ).toBe('-56.181235,-35,-55.8,-34.5')
  })
})
