import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const DIR = mkdtempSync(join(tmpdir(), 'jobit-admin-metrics-'))
const JOBS_FILE = join(DIR, 'jobs.json')
const TODAY = new Date('2026-12-13T12:00:00Z')

const day = (offset: number): string =>
  new Date(TODAY.getTime() + offset * 86_400_000).toISOString().slice(0, 10)

const job = (over: Record<string, unknown>) =>
  ({
    id: `j-${Math.random().toString(36).slice(2)}`,
    source: 'buscojobs',
    source_id: '1',
    title: 'Puesto',
    company: 'Empresa X',
    department: 'Montevideo',
    city: 'Montevideo',
    category: 'otros',
    category_label: 'Otros',
    category_raw: '',
    date_posted: day(-1),
    level: 'entry',
    remote: null,
    job_type: 'full_time',
    salary: null,
    experience_years_min: null,
    no_experience: false,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    description: '',
    requirements: null,
    apply_url: 'https://example.test/apply',
    duplicates: [],
    ...over,
  }) as never

const fixture = {
  scraped_at: '2026-12-13T06:00:00Z',
  sources: ['buscojobs', 'jobit'],
  count: 4,
  jobs: [
    job({
      id: 'a',
      source: 'buscojobs',
      date_posted: day(0),
      salary: { min: 30000, max: 50000, currency: 'UYU' },
      no_experience: true,
    }),
    job({
      id: 'b',
      source: 'buscojobs',
      date_posted: day(-3),
      salary: { min: 60000, max: 60000, currency: 'UYU' },
      category: 'tech',
      category_label: 'Tecnología',
    }),
    job({
      id: 'c',
      source: 'empleo',
      date_posted: day(-40),
      salary: null,
      department: 'Canelones',
    }),
    job({
      id: 'd',
      source: 'jobit',
      date_posted: day(-8),
      salary: { min: 1000, max: 2000, currency: 'USD' },
      no_experience: true,
    }),
  ],
}
writeFileSync(JOBS_FILE, JSON.stringify(fixture))

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.JOBS_FILE = JOBS_FILE
const STATS = join(DIR, 'stats.jsonl')
const EVENTS = join(DIR, 'events.jsonl')
process.env.STATS_FILE = STATS
process.env.EVENTS_FILE = EVENTS
writeFileSync(
  EVENTS,
  [
    JSON.stringify({
      day: day(-1),
      kind: 'search',
      role: 'otro',
      category: 'otros',
      filters: [],
      results: 3,
    }),
    JSON.stringify({
      day: day(-20),
      kind: 'search',
      role: 'otro',
      category: 'otros',
      filters: [],
      results: 0,
    }),
  ].join('\n') + '\n',
)
writeFileSync(
  STATS,
  JSON.stringify({
    day: day(-1),
    education: '',
    has_degree: false,
    degrees: 0,
    courses: 1,
    experience_years: null,
    saved: 2,
    applications: 1,
    interviews: 0,
    closed: 0,
    sources: ['buscojobs'],
  }) + '\n',
)
delete process.env.CF_ACCESS_TEAM_DOMAIN
delete process.env.CF_ACCESS_AUD

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const { seedAdmin } = await import('./test/admin.ts')
const {
  loadAdminMetrics,
  buildAdminMetrics,
  metricsToCsv,
  clearAdminMetricsCache,
} = await import('./admin-metrics.ts')
const { buildUsageReport } = await import('./usage.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
  clearAdminMetricsCache()
  delete process.env.CF_ACCESS_TEAM_DOMAIN
  delete process.env.CF_ACCESS_AUD
})

afterAll(() => {
  rmSync(DIR, { recursive: true, force: true })
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

describe('GET /api/admin/metrics', () => {
  test('sin sesión del admin: 401', async () => {
    const response = await call('/api/admin/metrics?days=30')
    expect(response.status).toBe(401)
  })

  test('con Access encendido y sin JWT: 403 aunque haya sesión', async () => {
    process.env.CF_ACCESS_TEAM_DOMAIN = 'jobit-test.cloudflareaccess.com'
    process.env.CF_ACCESS_AUD = 'aud'
    const { resetCfAccessCache } = await import('./cf-access.ts')
    resetCfAccessCache()
    const admin = seedAdmin()
    const response = await call('/api/admin/metrics?days=30', {
      headers: { cookie: admin.cookie },
    })
    expect(response.status).toBe(403)
  })

  test('con sesión: agregados de oferta, demanda y salud, sin datos personales', async () => {
    const admin = seedAdmin()
    db().run(
      `INSERT INTO companies (id, name, slug, email, status, website_verified, created_at, updated_at)
       VALUES ('co1', 'Secreta SA', 'secreta-sa', 'privado@example.test', 'approved', 1, ?, ?)`,
      [new Date().toISOString(), new Date().toISOString()],
    )
    db().run(
      `INSERT INTO company_accounts (company_id, password_hash, created_at, updated_at)
       VALUES ('co1', 'x', ?, ?)`,
      [new Date().toISOString(), new Date().toISOString()],
    )
    db().run(
      `INSERT INTO offers (id, company_id, title, status, created_at, updated_at, published_at)
       VALUES ('off1', 'co1', 'Propia', 'published', ?, ?, ?)`,
      [
        new Date().toISOString(),
        new Date().toISOString(),
        new Date().toISOString(),
      ],
    )

    const response = await call('/api/admin/metrics?days=30', {
      headers: { cookie: admin.cookie },
    })
    expect(response.status).toBe(200)
    const body = (await response.json()) as Awaited<
      ReturnType<typeof loadAdminMetrics>
    >
    expect(body.days).toBe(30)
    expect(body.offers.active).toBeGreaterThanOrEqual(4)
    expect(body.offers.bySource).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ value: 'buscojobs', count: 2 }),
      ]),
    )
    expect(body.demand.label).toBe('eventos_por_dia_sin_usuarios_unicos')
    expect(body.demand.searches).toBeGreaterThanOrEqual(1)
    expect(body.health.scrapedAt).toBe('2026-12-13T06:00:00Z')
    expect(body.companies.withAccount).toBe(1)
    expect(body.companies.publishedOffers).toBe(1)
    const text = JSON.stringify(body)
    expect(text).not.toContain('privado@example.test')
    expect(text).not.toContain('Secreta SA')
  })

  test('el CSV trae el mismo corte y la nota de método', async () => {
    const admin = seedAdmin()
    const response = await call('/api/admin/metrics.csv?days=30', {
      headers: { cookie: admin.cookie },
    })
    expect(response.status).toBe(200)
    const text = await response.text()
    expect(text).toContain('eventos_por_dia_sin_usuarios_unicos')
    expect(text).toContain('ofertas_por_dia')
    expect(text).not.toContain('@example.test')
  })

  test('sin sesión el CSV también cierra: 401', async () => {
    const response = await call('/api/admin/metrics.csv?days=30')
    expect(response.status).toBe(401)
  })

  test('loadAdminMetrics con fecha fija: mediana y crecimiento sin anterior', async () => {
    const report = await loadAdminMetrics(30, TODAY)
    const uyu = report.offers.salaryMedians.find((m) => m.currency === 'UYU')
    // (30k+50k)/2 = 40k y 60k → mediana 50k.
    expect(uyu?.median).toBe(50000)
    expect(report.offers.withSalaryShare).toBe(75)
    expect(report.offers.noExperienceShare).toBe(50)
  })
})

describe('buildAdminMetrics (puro)', () => {
  test('el crecimiento semana contra semana usa la serie, no la ventana', () => {
    const jobs = [
      job({ id: 'x1', date_posted: day(-1) }),
      job({ id: 'x2', date_posted: day(-8) }),
      job({ id: 'x3', date_posted: day(-9) }),
    ] as never[]
    const usage = buildUsageReport([], [], jobs as never, {
      days: 30,
      today: TODAY,
    })
    const report = buildAdminMetrics({
      jobs: jobs as never,
      scrapedAt: '',
      sources: [],
      usage,
      usageLongDaily: usage.daily,
      aggregates: {
        companyStatus: [],
        companiesTotal: 0,
        companiesWithAccount: 0,
        companiesVerifiedDomain: 0,
        companiesCreatedDays: [],
        publishedOffers: 0,
        publishedOffersByCompanies: 0,
        serviceStatus: [],
        servicesTotal: 0,
        servicesCreatedInWindow: 0,
        providers: 0,
        offerDaily: [],
        offerDailyByDay: new Map(),
      },
      days: 30,
      today: TODAY,
      uptimeSeconds: 42,
    })
    expect(report.offers.growth.week).toEqual({
      previous: 2,
      delta: -1,
      pct: -50,
    })
    expect(report.health.apiUptimeSeconds).toBe(42)
    expect(metricsToCsv(report)).toContain('ofertas_por_dia')
  })
})
