import { describe, expect, test } from 'bun:test'
import { mapJobs, parseBounds } from './map.ts'
import type { Job } from './types.ts'

const NOW = Date.parse('2026-08-17T00:00:00Z')

const job = (overrides: Partial<Job> & Pick<Job, 'id'>): Job => ({
  source: 'buscojobs',
  source_id: '1',
  title: 'Vendedor de salón',
  company: 'Empresa SA',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-08-16T00:00:00',
  level: 'mid',
  remote: null,
  job_type: 'full_time',
  salary: { min: 25000, max: null, currency: 'UYU' },
  experience_years_min: 2,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: 1,
  closes_at: null,
  description: 'Atención al público en local comercial.',
  requirements: null,
  apply_url: 'https://www.buscojobs.com.uy/x-ID-1',
  duplicates: [],
  ...overrides,
})

describe('parseBounds', () => {
  test('sin bbox no hay rectángulo', () => {
    expect(parseBounds(undefined)).toEqual({ ok: true, value: undefined })
    expect(parseBounds('')).toEqual({ ok: true, value: undefined })
  })

  test('lee west,south,east,north', () => {
    expect(parseBounds('-56.4,-35.2,-55.8,-34.5')).toEqual({
      ok: true,
      value: { west: -56.4, south: -35.2, east: -55.8, north: -34.5 },
    })
  })

  test('rechaza valores incompletos, invertidos o fuera del planeta', () => {
    expect(parseBounds('-56.4,-35.2,-55.8').ok).toBe(false)
    expect(parseBounds('oeste,sur,este,norte').ok).toBe(false)
    expect(parseBounds('-55.8,-35.2,-56.4,-34.5').ok).toBe(false)
    expect(parseBounds('-56.4,-34.5,-55.8,-35.2').ok).toBe(false)
    expect(parseBounds('-190,-35.2,-55.8,-34.5').ok).toBe(false)
  })
})

describe('mapJobs', () => {
  const jobs = [
    job({
      id: 'a',
      geo: {
        lat: -34.9,
        lng: -56.18,
        label: 'Montevideo',
        source: 'places',
        place_id: '1',
      },
    }),
    job({
      id: 'b',
      company: 'Otra SA',
      geo: {
        lat: -34.9,
        lng: -54.95,
        label: 'Maldonado',
        source: 'address',
        place_id: '2',
      },
    }),
    job({ id: 'c', geo: null }),
  ]

  test('manda solo ofertas con coordenadas, en formato compacto', () => {
    const result = mapJobs(jobs, { limit: 50, offset: 0 }, NOW)
    expect(result.total).toBe(2)
    expect(result.jobs.map((entry) => entry.id)).toEqual(['a', 'b'])
    expect(result.jobs[0]).toMatchObject({
      id: 'a',
      lat: -34.9,
      lng: -56.18,
      place: 'Montevideo',
      salary: { min: 25000, max: null, currency: 'UYU' },
    })
    expect(result.jobs[0]).not.toHaveProperty('description')
  })

  test('respeta los filtros y el rectángulo del mapa', () => {
    const result = mapJobs(
      jobs,
      {
        bbox: { west: -56.4, south: -35.2, east: -55.8, north: -34.5 },
        limit: 50,
        offset: 0,
      },
      NOW,
    )
    expect(result.jobs.map((entry) => entry.id)).toEqual(['a'])
  })
})
