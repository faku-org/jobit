import { describe, expect, test } from 'bun:test'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'
const dir = mkdtempSync(join(tmpdir(), 'jobit-cache-'))
process.env.JOBS_FILE = join(dir, 'jobs.json')
writeFileSync(
  process.env.JOBS_FILE,
  JSON.stringify({
    generated_at: '2026-12-12T00:00:00.000Z',
    jobs: [
      {
        id: 'a',
        source: 'buscojobs',
        source_id: 'a',
        title: 'Cajero de mostrador',
        company: 'Empresa SA',
        department: 'Montevideo',
        city: 'Montevideo',
        category: 'ventas',
        category_label: 'Ventas y comercial',
        category_raw: 'ventas',
        date_posted: '2026-12-01T00:00:00.000Z',
        level: 'entry',
        remote: null,
        job_type: 'full_time',
        salary: null,
        experience_years_min: null,
        no_experience: true,
        education_level: null,
        schedule: null,
        vacancies: null,
        closes_at: null,
        description: 'Atención al público.',
        requirements: null,
        apply_url: 'https://ejemplo.com/a',
        duplicates: [],
      },
    ],
  }),
)

const { app } = await import('./index.ts')
const {
  isCacheable,
  matches,
  PUBLIC_EMPRESAS_ROUTES,
  PRIVATE_EMPRESAS_SEGMENTS,
} = await import('./http-cache.ts')

const call = (path: string, init: RequestInit = {}) =>
  app.handle(new Request(`http://localhost${path}`, init))

describe('isCacheable', () => {
  test('las lecturas públicas sí', () => {
    for (const path of [
      '/api/jobs',
      '/api/jobs/abc',
      '/api/meta',
      '/api/market',
      '/api/indicators/rates',
      '/api/empresas',
      '/api/empresas/acme',
    ])
      expect(isCacheable(path)).toBe(true)
  })

  test('el panel, la cuenta y lo que escribe no', () => {
    for (const path of [
      '/api/empresas/session',
      '/api/empresas/offers',
      '/api/empresas/metrics',
      '/api/empresas/me',
      '/api/empresas/media/x/logo',
      '/api/auth/session',
      '/api/events',
      '/api/admin/companies',
    ])
      expect(isCacheable(path)).toBe(false)
  })

  test('toda ruta GET de /api/empresas/ está en la allow-list o es privada conocida', () => {
    const unclassified = new Set<string>()
    for (const route of app.routes) {
      if (route.method !== 'GET') continue
      if (!route.path.startsWith('/api/empresas/')) continue
      if (PUBLIC_EMPRESAS_ROUTES.includes(`${route.method} ${route.path}`))
        continue
      const segment = /^\/api\/empresas\/([^/]+)/.exec(route.path)?.[1]
      if (segment !== undefined && PRIVATE_EMPRESAS_SEGMENTS.has(segment))
        continue
      unclassified.add(`${route.method} ${route.path}`)
    }
    expect([...unclassified].sort()).toEqual([])
  })

  test('la allow-list de empresas no declara rutas que la app no registra', () => {
    for (const allowed of PUBLIC_EMPRESAS_ROUTES) {
      const [method, path] = allowed.split(' ')
      expect(method).toBe('GET')
      expect(
        app.routes.some(
          (route) => route.method === method && route.path === path,
        ),
      ).toBe(true)
    }
  })

  test('la ficha pública se cachea y los tramos del panel no', () => {
    // El único tramo de un solo segmento con ETag es el de la ficha pública
    // (`:slug`); los tramos del panel quedan afuera, y el test de enumeración
    // obliga a clasificar cualquier ruta nueva antes de que exista.
    expect(isCacheable('/api/empresas/acme')).toBe(true)
    expect(isCacheable('/api/empresas/session')).toBe(false)
    expect(isCacheable('/api/empresas/offers')).toBe(false)
  })
})

describe('matches', () => {
  test('acepta la etiqueta débil o fuerte, en lista o con asterisco', () => {
    expect(matches('W/"abc"', 'W/"abc"')).toBe(true)
    expect(matches('"abc"', 'W/"abc"')).toBe(true)
    expect(matches('"x", W/"abc"', 'W/"abc"')).toBe(true)
    expect(matches('*', 'W/"abc"')).toBe(true)
    expect(matches('"otra"', 'W/"abc"')).toBe(false)
    expect(matches(null, 'W/"abc"')).toBe(false)
  })
})

describe('ETag en las respuestas', () => {
  test('una lectura pública trae ETag y la segunda vuelta es un 304 vacío', async () => {
    const first = await call('/api/empresas')
    expect(first.status).toBe(200)
    const etag = first.headers.get('etag')
    expect(etag).toMatch(/^W\/"/)
    expect(first.headers.get('cache-control')).toBe('private, no-cache')
    expect(first.headers.get('x-content-type-options')).toBe('nosniff')
    const body = await first.json()

    const again = await call('/api/empresas', {
      headers: { 'if-none-match': etag ?? '' },
    })
    expect(again.status).toBe(304)
    expect(await again.text()).toBe('')

    const stale = await call('/api/empresas', {
      headers: { 'if-none-match': 'W/"vieja"' },
    })
    expect(stale.status).toBe(200)
    expect(await stale.json()).toEqual(body)
  })

  test('un error no lleva ETag', async () => {
    const missing = await call('/api/empresas/no-existe-esta')
    expect(missing.status).toBe(404)
    expect(missing.headers.get('etag')).toBeNull()
  })

  test('el panel no lleva ETag', async () => {
    const panel = await call('/api/empresas/session')
    expect(panel.status).toBe(401)
    expect(panel.headers.get('etag')).toBeNull()
  })
})
