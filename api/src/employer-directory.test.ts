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
const { employerFacets, employerProfile } = await import('./employers.ts')
const { sameEmployerName } = await import('./employer-page.ts')
const {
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

  test('una cuenta no lista no oculta a la empresa scrapeada: figura sin datos de la cuenta', () => {
    const rich = {
      logo: '/api/empresas/media/c1/logo.png',
      banner: '/api/empresas/media/c1/banner.png',
      tagline: 'Bajada no pública',
      size: '2-10',
      brand_color: '#A4DD00',
      highlights: ['Secreto'],
      website_verified: false,
      website: 'https://acme.example',
    }
    for (const candidate of [
      account({ ...rich, status: 'pending' }),
      account({ ...rich, status: 'suspended' }),
      account({ ...rich, status: 'approved', deactivated: true }),
      account({ ...rich, status: 'approved' }),
      account({
        ...rich,
        status: 'approved',
        website_verified: true,
        totp_enabled: false,
      }),
    ]) {
      const entries = buildEmployerDirectory(JOBS as never, [candidate])
      const acme = entries.find((entry) => entry.slug === 'acme-s-a')
      expect(acme).toBeDefined()
      expect(acme?.logo).toBeNull()
      expect(acme?.banner).toBeNull()
      expect(acme?.tagline).toBe('')
      expect(acme?.size).toBe('')
      expect(acme?.brandColor).toBe('')
      expect(acme?.highlights).toEqual([])
      expect(acme?.featured).toBe(false)
      expect(acme?.count).toBe(2)
    }
  })

  test('una cuenta sola, sin ofertas scrapeadas, no se lista aunque esté verificada', () => {
    const entries = buildEmployerDirectory(JOBS as never, [
      account({
        name: 'Solitaria SA',
        logo: '/api/empresas/media/c9/logo.png',
        website: 'https://solitaria.example',
        website_verified: true,
      }),
    ])
    expect(entries.map((entry) => entry.slug)).not.toContain('solitaria-sa')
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
    expect(acme?.banner).toBe('/api/empresas/media/c1/banner.png')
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
      '/api/empresas/media/c1/logo.png',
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
    expect(html).toContain('href="/empresas/acme-s-a"')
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
    // Sin banner, el color de marca va solo como lavado plano del recuadro.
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
    expect(html).toContain('dir-bannerslot--wash')
    expect(html).toContain('--dir-brand:#a4dd00')
    expect(html).not.toContain('dir-band--')
    expect(html).toContain('dir-logotile')
    // Destacadas: panel con la misma tarjeta.
    expect(html).toContain('dir-featured-title')
    expect(html).toContain('>Destacadas</h2>')
    expect(html).toContain('dir-card--featured')
  })

  test('con banner el recuadro muestra la imagen, sin banda de color', () => {
    const entries = buildEmployerDirectory(JOBS as never, [fullAccount()])
    const html = companiesDirectoryHtml(entries, {
      q: '',
      sort: 'ofertas',
      page: 1,
    })
    expect(html).toContain('dir-bannerslot--img')
    expect(html).toContain('dir-bannerimg')
    expect(html).not.toContain('dir-band--')
    expect(html).toContain('class="dir-featured"')
    expect(html).not.toContain('dir-glow')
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
    expect(html).toContain('dir-logotile--initial')
    expect(html).toContain('aria-hidden="true">A</span>')
    expect(html).toContain('href="/empresas/acme-s-a" aria-label="ACME S.A."')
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
    expect(html).toContain('href="/empresas/acme-s-a"')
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

  test('una empresa pendiente con cuenta sigue en el directorio, sin datos de la cuenta', async () => {
    const created = companies.create({
      name: 'ACME S.A.',
      status: 'pending',
      tagline: 'Bajada no pública',
      highlights: ['Destacado secreto'],
    })
    if (!created.ok) throw new Error(created.error)
    const html = await (await get('/empresas')).text()
    expect(html).toContain('href="/empresas/acme-s-a"')
    expect(html).not.toContain('Bajada no pública')
    expect(html).not.toContain('Destacado secreto')
  })
})

describe('rendimiento del directorio', () => {
  test('con miles de ofertas y cientos de empresas: mismo resultado y una sola pasada', () => {
    const EMPLOYERS = 300
    const JOBS_COUNT = 3000
    const categories = [
      'ventas',
      'tecnologia',
      'administracion',
      'logistica',
      'atencion-cliente',
    ]
    const departments = [
      'Montevideo',
      'Canelones',
      'Maldonado',
      'Salto',
      'Rivera',
      null,
    ]
    const baseNames = Array.from(
      { length: EMPLOYERS },
      (_, i) => `Empresa ${String.fromCharCode(65 + (i % 26))}${i % 7} S.A.`,
    )
    let seed = 123456789
    const next = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    const jobs = Array.from({ length: JOBS_COUNT }, (_, i) => {
      const name = baseNames[Math.floor(next() * EMPLOYERS)]!
      const company =
        i % 5 === 0
          ? name.toUpperCase()
          : i % 5 === 1
            ? name.replace(' S.A.', '')
            : name
      const category = categories[Math.floor(next() * categories.length)]!
      return job(`perf-${i}`, {
        company,
        category,
        category_label: `Rubro ${category}`,
        department:
          departments[Math.floor(next() * departments.length)] ?? null,
        date_posted: new Date(Date.UTC(2026, 0, 1) + i * 60000).toISOString(),
        title: ['Vendedor', 'Cajero', 'Programador', 'Administrativo'][i % 4],
        no_experience: i % 3 === 0,
      })
    })
    const accounts = baseNames.slice(0, 60).map((name, i) => ({
      name: name.toUpperCase(),
      status: i % 3 === 0 ? 'approved' : 'pending',
      logo: `/api/empresas/media/c${i}/logo.png`,
      website: i % 2 === 0 ? '' : 'https://empresa.example',
      website_verified: i % 4 === 0,
      tagline: i % 2 === 0 ? `Bajada ${i}` : '',
      size: i % 2 === 0 ? '2-10' : '',
      brand_color: i % 5 === 0 ? '#A4DD00' : '',
      highlights: i % 3 === 0 ? [`Producto ${i}`] : [],
    }))

    /** La cuenta vieja: una ficha completa por cada empresa, reagrupando todo
     * el tablero cada vez. Se usa de referencia para comparar la salida. */
    const reference = employerFacets(
      jobs as never,
      undefined,
      Number.POSITIVE_INFINITY,
    )
      .filter((facet) => !companies.isReservedCompanySlug(facet.value))
      .map((facet) => {
        const profile = employerProfile(jobs as never, facet.value)
        const account = accounts.find((candidate) =>
          sameEmployerName(candidate.name, facet.value),
        )
        const shown =
          account &&
          account.status === 'approved' &&
          (!account.website || account.website_verified)
            ? account
            : undefined
        return {
          slug: facet.value,
          label: facet.label,
          count: facet.count,
          sector: profile?.categories[0]?.label ?? null,
          department: profile?.departments[0]?.value ?? null,
          tagline: shown?.tagline ?? '',
          size: shown?.size ?? '',
          logo: shown ? shown.logo : null,
          brandColor:
            shown?.brand_color && shown.brand_color === '#A4DD00'
              ? '#a4dd00'
              : '',
          featured: Boolean(shown?.website_verified && facet.count > 0),
        }
      })

    const started = performance.now()
    const entries = buildEmployerDirectory(jobs as never, accounts)
    const elapsed = performance.now() - started

    expect(entries.length).toBeGreaterThan(200)
    expect(
      entries.map((entry) => ({
        slug: entry.slug,
        label: entry.label,
        count: entry.count,
        sector: entry.sector,
        department: entry.department,
        tagline: entry.tagline,
        size: entry.size,
        logo: entry.logo,
        brandColor: entry.brandColor,
        featured: entry.featured,
      })),
    ).toEqual(reference)
    /** O(n) tarda milisegundos; O(n²) con este tamaño tardaba cerca de un
     * segundo. El límite es holgado para que no sea frágil en CI. */
    expect(elapsed).toBeLessThan(500)
  })
})
