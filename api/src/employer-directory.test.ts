import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DirectoryEntry } from './employer-directory.ts'
import { compositeOver, contrastRatio, textOnColor } from './pages/contrast.ts'
import { LIGHT } from './pages/tokens.ts'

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
  DIR_BAND_ALPHA,
  DIR_BAND_BANNER_ALPHA,
  buildEmployerDirectory,
  companiesDirectoryHtml,
  filterEmployerDirectory,
  paginateEmployerDirectory,
  selectFeaturedDirectory,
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
      banner: null,
      tagline: '',
      size: '',
      brandColor: '',
      highlights: [],
      featured: false,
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

  test('la cuenta aprobada suma logo, banner y campos de perfil', () => {
    const entries = buildEmployerDirectory(JOBS as never, [
      account({
        logo: '/api/empresas/media/c1/logo.png',
        banner: '/api/empresas/media/c1/banner.png',
        tagline: '  Bajada de Acme  ',
        size: '2-10',
        brand_color: '#A4DD00',
        highlights: ['JobIt', 'Cortex'],
        website_verified: true,
      }),
    ])
    const acme = entries.find((entry) => entry.slug === 'acme-s-a')
    expect(acme?.banner).toBe(
      'https://jobs.test/api/empresas/media/c1/banner.png',
    )
    expect(acme?.tagline).toBe('  Bajada de Acme  ')
    expect(acme?.size).toBe('2-10')
    expect(acme?.brandColor).toBe('#a4dd00')
    expect(acme?.highlights).toEqual(['JobIt', 'Cortex'])
    expect(acme?.featured).toBe(true)
    expect(companies.companySizeLabel('2-10')).toBe('2 a 10 personas')
    expect(companies.companySizeLabel('1')).toBe('1 persona')
    expect(companies.companySizeLabel('')).toBe('')
  })

  test('sin sitio verificado no es destacada, aunque esté aprobada', () => {
    const entries = buildEmployerDirectory(JOBS as never, [
      account({ website_verified: false }),
    ])
    expect(entries.find((entry) => entry.slug === 'acme-s-a')?.featured).toBe(
      false,
    )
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
      banner: null,
      tagline: '',
      size: '',
      brandColor: '',
      highlights: [],
      featured: false,
    }))
    const first = paginateEmployerDirectory(many, 1)
    expect(first.entries).toHaveLength(50)
    expect(first.pages).toBe(2)
    const second = paginateEmployerDirectory(many, 2)
    expect(second.entries).toHaveLength(5)
    expect(paginateEmployerDirectory(many, 99).page).toBe(2)
  })
})

describe('texto sobre el color de marca', () => {
  test('sobre lima va oscuro: la crema del wireframe no se elige', () => {
    expect(textOnColor('#a4dd00')).toBe('#000000')
    expect(
      contrastRatio('#a4dd00', textOnColor('#a4dd00')),
    ).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio('#a4dd00', '#fff8e1')).toBeLessThan(2)
  })

  test('sobre oscuro va blanco, sobre claro va negro', () => {
    expect(textOnColor('#0d47a1')).toBe('#ffffff')
    expect(textOnColor('#ffffff')).toBe('#000000')
    expect(textOnColor('#000000')).toBe('#ffffff')
    expect(textOnColor('no-es-hex')).toBe('#000000')
  })

  test('siempre hay un 4,5:1 entre negro y blanco', () => {
    for (const hex of [
      '#a4dd00',
      '#2196f3',
      '#777777',
      '#808080',
      '#f8bbd0',
      '#123456',
    ]) {
      expect(contrastRatio(hex, textOnColor(hex))).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('la banda de vidrio sobre la marca pasa AA contra el color efectivo', () => {
    // El CSS usa este mismo alfa: color-mix(in srgb, #fff 62%, transparent).
    expect(DIR_BAND_ALPHA).toBe(0.62)
    expect(compositeOver('#ffffff', 0.62, '#000000')).toBe('#9e9e9e')
    expect(compositeOver('#ffffff', 1, '#a4dd00')).toBe('#ffffff')
    expect(compositeOver('#ffffff', 0, '#a4dd00')).toBe('#a4dd00')
    for (const brand of [
      '#a4dd00',
      '#0d47a1',
      '#ffffff',
      '#000000',
      '#808080',
      '#1565c0',
    ]) {
      const effective = compositeOver('#ffffff', DIR_BAND_ALPHA, brand)
      expect(
        contrastRatio(effective, textOnColor(effective)),
      ).toBeGreaterThanOrEqual(4.5)
    }
    // Lima: el efectivo manda tinta oscura, nunca crema.
    const lime = compositeOver('#ffffff', DIR_BAND_ALPHA, '#a4dd00')
    expect(textOnColor(lime)).toBe('#000000')
  })

  test('con banner, el tinte al 85% pasa AA sobre cualquier fondo', () => {
    expect(DIR_BAND_BANNER_ALPHA).toBe(0.85)
    for (const backdrop of [
      '#000000',
      '#ffffff',
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#808080',
    ]) {
      const effective = compositeOver(
        '#ffffff',
        DIR_BAND_BANNER_ALPHA,
        backdrop,
      )
      expect(contrastRatio(effective, LIGHT.ink)).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('destacadas', () => {
  const entry = (overrides: Partial<DirectoryEntry>): DirectoryEntry => ({
    slug: 'x',
    label: 'X',
    count: 1,
    sector: null,
    department: null,
    logo: null,
    banner: null,
    tagline: '',
    size: '',
    brandColor: '',
    highlights: [],
    featured: true,
    ...overrides,
  })

  test('hasta 4, por ofertas, solo candidatas con ofertas', () => {
    const entries = [
      entry({ slug: 'a', label: 'A', count: 2 }),
      entry({ slug: 'b', label: 'B', count: 9 }),
      entry({ slug: 'c', label: 'C', count: 5, featured: false }),
      entry({ slug: 'd', label: 'D', count: 0 }),
      entry({ slug: 'e', label: 'E', count: 7 }),
      entry({ slug: 'f', label: 'F', count: 3 }),
      entry({ slug: 'g', label: 'G', count: 1 }),
    ]
    expect(selectFeaturedDirectory(entries).map((e) => e.slug)).toEqual([
      'b',
      'e',
      'f',
      'a',
    ])
    expect(selectFeaturedDirectory([])).toEqual([])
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

  const fullAccount = (overrides: Record<string, unknown> = {}) =>
    account({
      logo: '/api/empresas/media/c1/logo.png',
      banner: '/api/empresas/media/c1/banner.png',
      tagline: 'Bajada propia',
      size: '2-10',
      brand_color: '#a4dd00',
      highlights: ['JobIt', 'Cortex'],
      website_verified: true,
      ...overrides,
    })

  test('estructura: título, Uruguay y controles en píldora, sin JS', () => {
    const html = companiesDirectoryHtml([], { q: '', sort: 'ofertas', page: 1 })
    expect(html).toContain('<h1 class="dir-title">Empresas en JobIt</h1>')
    expect(html).toContain('dir-section-title">Uruguay</h2>')
    expect(html).toContain('<form class="dir-controls" method="get"')
    expect(html).toContain('name="q"')
    expect(html).toContain('name="orden"')
    expect(html).toContain('type="submit"')
    expect(html).not.toContain('dir-featured-grid')
  })

  test('tarjeta completa: link único, bajada, tamaño y chip de destacados', () => {
    // Sin banner manda el color de marca: ahí se ve el texto calculado.
    const entries = buildEmployerDirectory(JOBS as never, [
      fullAccount({ banner: '' }),
    ])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).toContain('aria-label="ACME S.A."')
    expect(html).toContain('Bajada propia')
    expect(html).toContain('2 a 10 personas')
    expect(html).toContain('JobIt, Cortex')
    // Con destacados en el chip, las ofertas igual se ven en la tarjeta.
    expect(html).toContain('dir-offers-line">2 ofertas abiertas')
    expect(html).toContain('--dir-brand-on:#000000')
    // Destacadas: panel con la misma tarjeta.
    expect(html).toContain('dir-featured-title')
    expect(html).toContain('>Destacadas</h2>')
    expect(html).toContain('dir-card--featured')
  })

  test('con banner la banda usa el tinte fuerte y la tinta de token', () => {
    const entries = buildEmployerDirectory(JOBS as never, [fullAccount()])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).toContain('dir-band--banner-glass')
    expect(html).toContain(`--dir-band-on:${LIGHT.ink}`)
    expect(html).toContain('class="dir-glow" aria-hidden="true"')
  })

  test('sin destacados el chip muestra las ofertas; sin bajada, rubro y departamento', () => {
    const entries = buildEmployerDirectory(JOBS as never, [
      account({ size: '1' }),
    ])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).toContain('dir-chip--main">2 ofertas abiertas')
    expect(html).toContain('Ventas y comercial · Montevideo')
    expect(html).toContain('1 persona')
    expect(html).not.toContain('dir-featured-grid')
  })

  test('sin logo ni marca va la inicial; enlace nombrable por la empresa', () => {
    const entries = buildEmployerDirectory(JOBS as never, [])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).toContain('class="dir-initial" aria-hidden="true">A</span>')
    expect(html).toContain(
      'href="https://jobs.test/empresas/acme-s-a" aria-label="ACME S.A."',
    )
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
