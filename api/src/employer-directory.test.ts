import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DirectoryEntry } from './employer-directory.ts'

const FIXTURES = join(import.meta.dir, '../../data/test-employer-directory')
mkdirSync(FIXTURES, { recursive: true })

const JOBS_FILE = join(FIXTURES, 'jobs.json')

process.env.DB_FILE = ':memory:'
process.env.JOBS_FILE = JOBS_FILE
process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { clearFeedCache } = await import('./feed.ts')
const { app } = await import('./index.ts')
const companies = await import('./companies.ts')
const {
  buildEmployerDirectory,
  companiesDirectoryHtml,
  filterEmployerDirectory,
  paginateEmployerDirectory,
  sortEmployerDirectory,
} = await import('./employer-directory.ts')

const job = (id: string, overrides: Record<string, unknown> = {}) => ({
  id,
  source: 'buscojobs',
  source_id: id,
  title: 'Vendedor de mostrador',
  company: 'ACME S.A.',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T00:00:00.000Z',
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
  description: '',
  requirements: null,
  apply_url: `https://ejemplo.com/${id}`,
  duplicates: [],
  ...overrides,
})

const JOBS = [
  job('a1'),
  job('a2', { company: 'Acme S.A.', title: 'Cajero' }),
  job('b1', { company: 'Beta', department: 'Canelones', city: 'Las Piedras' }),
  job('e1', { company: 'Entrar' }),
  job('s1', { company: 'Mala </script><b>x</b>' }),
]

beforeEach(() => {
  closeDb()
  resetLimits()
  clearFeedCache()
  process.env.JOBS_FILE = JOBS_FILE
  writeFileSync(
    JOBS_FILE,
    JSON.stringify({
      scraped_at: '2026-09-05T06:00:00.000Z',
      sources: ['buscojobs'],
      count: JOBS.length,
      jobs: JOBS,
    }),
    'utf8',
  )
})

const get = (path: string): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`))

const account = (overrides: Record<string, unknown> = {}) => ({
  name: 'ACME S.A.',
  status: 'approved',
  logo: '',
  website: '',
  ...overrides,
})

describe('buildEmployerDirectory', () => {
  test('lista las empresas del tablero con conteo, rubro y departamento', () => {
    const entries = buildEmployerDirectory(JOBS as never, [])
    const acme = entries.find((entry) => entry.slug === 'acme-s-a')
    expect(acme).toEqual({
      slug: 'acme-s-a',
      label: 'ACME S.A.',
      count: 2,
      sector: 'Ventas y comercial',
      department: 'Montevideo',
      logo: null,
    })
  })

  test('una cuenta pendiente, suspendida o desactivada no se lista', () => {
    const pending = buildEmployerDirectory(JOBS as never, [
      account({ status: 'pending' }),
    ])
    expect(pending.map((entry) => entry.slug)).not.toContain('acme-s-a')

    const suspended = buildEmployerDirectory(JOBS as never, [
      account({ status: 'suspended' }),
    ])
    expect(suspended.map((entry) => entry.slug)).not.toContain('acme-s-a')

    const deactivated = buildEmployerDirectory(JOBS as never, [
      account({ deactivated: true }),
    ])
    expect(deactivated.map((entry) => entry.slug)).not.toContain('acme-s-a')
  })

  test('la cuenta aprobada suma el logo', () => {
    const entries = buildEmployerDirectory(JOBS as never, [
      account({ logo: '/api/empresas/media/c1/logo.png' }),
    ])
    expect(entries.find((entry) => entry.slug === 'acme-s-a')?.logo).toBe(
      'https://jobs.test/api/empresas/media/c1/logo.png',
    )
  })

  test('un slug reservado no se lista como empresa', () => {
    const entries = buildEmployerDirectory(JOBS as never, [])
    expect(entries.map((entry) => entry.slug)).not.toContain('entrar')
  })
})

describe('buscar, ordenar y paginar', () => {
  const entries = buildEmployerDirectory(JOBS as never, [])

  test('la búsqueda es por nombre, sin acentos ni mayúsculas', () => {
    expect(
      filterEmployerDirectory(entries, 'acme').map((entry) => entry.slug),
    ).toEqual(['acme-s-a'])
    expect(
      filterEmployerDirectory(entries, 'BETA').map((entry) => entry.slug),
    ).toEqual(['beta'])
    expect(filterEmployerDirectory(entries, '')).toHaveLength(entries.length)
  })

  test('ordenar por nombre o por ofertas', () => {
    expect(
      sortEmployerDirectory(entries, 'nombre').map((entry) => entry.label),
    ).toEqual(
      ['ACME S.A.', 'Beta', 'Mala </script><b>x</b>'].sort((a, b) =>
        a.localeCompare(b, 'es'),
      ),
    )
    const byOffers = sortEmployerDirectory(entries, 'ofertas')
    expect(byOffers[0]?.slug).toBe('acme-s-a')
    expect(byOffers[0]?.count).toBe(2)
  })

  test('más de 50: se pagina de a 50', () => {
    const many: DirectoryEntry[] = Array.from({ length: 55 }, (_, i) => ({
      slug: `e-${i}`,
      label: `Empresa ${i}`,
      count: 55 - i,
      sector: null,
      department: null,
      logo: null,
    }))
    const first = paginateEmployerDirectory(many, 1)
    expect(first.entries).toHaveLength(50)
    expect(first.pages).toBe(2)
    const second = paginateEmployerDirectory(many, 2)
    expect(second.entries).toHaveLength(5)
    expect(paginateEmployerDirectory(many, 99).page).toBe(2)
  })
})

describe('companiesDirectoryHtml', () => {
  test('escapa el nombre de la empresa', () => {
    const entries = buildEmployerDirectory(JOBS as never, [])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).not.toContain('</script><b>')
    expect(html).toContain('Mala &lt;/script&gt;')
    expect(html).toContain('href="https://jobs.test/empresas/acme-s-a"')
  })

  test('estado vacío cuando no hay empresas', () => {
    const html = companiesDirectoryHtml([], { q: '', sort: 'ofertas', page: 1 })
    expect(html).toContain('Todavía no hay empresas')
    const searched = companiesDirectoryHtml([], {
      q: 'nada',
      sort: 'ofertas',
      page: 1,
    })
    expect(searched).toContain('No encontramos empresas')
  })
})

describe('rutas', () => {
  test('GET /empresas lista las empresas y enlaza a su página', async () => {
    const response = await get('/empresas')
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('ACME S.A.')
    expect(html).toContain('2 ofertas abiertas')
    expect(html).toContain('href="https://jobs.test/empresas/acme-s-a"')
  })

  test('GET /empresas?q= filtra sin redirigir a la entrada', async () => {
    const response = await get('/empresas?q=beta')
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('Beta')
    expect(html).not.toContain('ACME S.A.')
  })

  test('GET /empresa/<slug> redirige para siempre a la plural, con la query', async () => {
    const response = await get('/empresa/acme-s-a?origen=viejo')
    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe(
      '/empresas/acme-s-a?origen=viejo',
    )
  })

  test('GET /empresas?recuperar=… redirige a la entrada con la misma query', async () => {
    const response = await get('/empresas?recuperar=abc.def')
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(
      '/empresas/entrar?recuperar=abc.def',
    )
  })

  test('GET /empresas?verificado=… también va a la entrada', async () => {
    const response = await get('/empresas?verificado=contact')
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(
      '/empresas/entrar?verificado=contact',
    )
  })

  test('el slug entrar no es una empresa pública en la API', async () => {
    const response = await get('/empresas/entrar')
    expect(response.status).toBe(404)
  })

  test('una empresa pendiente con cuenta no aparece en el directorio', async () => {
    const created = companies.create({ name: 'ACME S.A.', status: 'pending' })
    if (!created.ok) throw new Error(created.error)
    const html = await (await get('/empresas')).text()
    expect(html).not.toContain('acme-s-a')
  })
})
