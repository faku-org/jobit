import { describe, expect, test } from 'bun:test'
import { discover } from './discovery/exa-careers.ts'
import {
  FIXTURE_CAREERS,
  fixtureExaFetch,
  fixtureProvider,
} from './fixtures.ts'
import { attachGeo, chooseProvider, GeoCache, URUGUAY } from './geo.ts'
import type { Job } from './types.ts'

const job = (over: Partial<Job> = {}): Job => ({
  id: 'a',
  source: 'buscojobs',
  source_id: '1',
  title: 'Cajero',
  company: 'Tienda Inglesa',
  department: 'Montevideo',
  city: 'Pocitos',
  category: '',
  category_label: '',
  category_raw: '',
  date_posted: '2026-01-01',
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  opens_at: null,
  description: '',
  requirements: null,
  apply_url: 'https://example.com/1',
  duplicates: [],
  geo: null,
  ...over,
})

const inside = (lat: number, lng: number): boolean =>
  lat >= URUGUAY.low.latitude &&
  lat <= URUGUAY.high.latitude &&
  lng >= URUGUAY.low.longitude &&
  lng <= URUGUAY.high.longitude

describe('proveedor de ubicación de prueba', () => {
  test('GEO_PROVIDER=fixture lo elige sin clave', () => {
    const warns: string[] = []
    const original = console.warn
    console.warn = (m: string) => void warns.push(m)
    const provider = chooseProvider({ GEO_PROVIDER: 'fixture' })
    console.warn = original
    expect(provider?.name).toBe('fixture')
    expect(warns).toHaveLength(1)
  })

  test('cae en el departamento que nombra la consulta', async () => {
    const provider = fixtureProvider()
    const montevideo = await provider.search(
      'Tienda Inglesa, Montevideo, Uruguay',
    )
    const salto = await provider.search('Frigorífico, Salto, Uruguay')
    expect(montevideo).not.toBeNull()
    expect(salto).not.toBeNull()
    expect(inside(montevideo!.lat, montevideo!.lng)).toBe(true)
    expect(inside(salto!.lat, salto!.lng)).toBe(true)
    // Salto está al norte: la latitud tiene que ser bien distinta.
    expect(salto!.lat).toBeGreaterThan(montevideo!.lat + 2)
    expect(salto!.name).toBe('Frigorífico')
  })

  test('la misma consulta da siempre el mismo punto', async () => {
    const provider = fixtureProvider()
    const first = await provider.search('Tienda Inglesa, Montevideo, Uruguay')
    const second = await provider.search('Tienda Inglesa, Montevideo, Uruguay')
    expect(second).toEqual(first!)
  })

  test('las coordenadas no entran a la caché de geo', async () => {
    const jobs = [job(), job({ id: 'b', company: 'Farmashop' })]
    const cache = GeoCache.memory()
    const { resolved } = await attachGeo(jobs, {
      provider: fixtureProvider(),
      cache,
    })
    expect(resolved).toBe(jobs.length)
    expect(
      jobs.every((one) => one.geo && one.geo.place_id?.startsWith('fixture:')),
    ).toBe(true)
    // Sin ruta no escribe: `save()` no tiene dónde, y no se crea ningún archivo.
    await cache.save()
    expect(cache.size).toBe(jobs.length)
  })
})

describe('descubrimiento de Exa de prueba', () => {
  test('devuelve páginas de la lista y no cuesta nada', async () => {
    const report = await discover({
      apiKey: 'fixture',
      maxSearches: 4,
      maxUsd: 1,
      fetchImpl: fixtureExaFetch,
      sleep: async () => {},
    })
    expect(report.searches).toBe(4)
    expect(report.costUsd).toBe(0)
    expect(report.found.size).toBeGreaterThan(0)
    expect(report.stopped).toBe('search-cap')
    const urls = new Set(FIXTURE_CAREERS.map((page) => page.url))
    for (const page of report.found.values())
      expect(urls.has(page.url)).toBe(true)
  })

  test('las páginas en ATS se agrupan por cuenta', async () => {
    const report = await discover({
      apiKey: 'fixture',
      maxSearches: 1,
      maxUsd: 1,
      fetchImpl: fixtureExaFetch,
      sleep: async () => {},
    })
    for (const key of report.found.keys()) {
      expect(key.includes('://')).toBe(false)
      expect(key).not.toContain('/')
    }
  })
})
