import { beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'
process.env.EVENTS_FILE = join(
  import.meta.dir,
  '../../data/test-analytics-events.jsonl',
)
process.env.STATS_FILE = join(
  import.meta.dir,
  '../../data/test-analytics-stats.jsonl',
)
process.env.ADMIN_INSECURE_COOKIES = 'true'

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const { buildAnalyticsExport } = await import('./usage.ts')

const HASH = await Bun.password.hash('abrite sesamo')
const TODAY = new Date('2026-12-09T12:00:00Z')

beforeEach(() => {
  closeDb()
  resetLimits()
  process.env.ADMIN_PASSWORD_HASH = HASH
})

describe('buildAnalyticsExport', () => {
  test('suma el corte del panel con el detalle por día y tipo', () => {
    const report = buildAnalyticsExport(
      [
        {
          day: '2026-12-09',
          education: 'secondary',
          degrees: 0,
          courses: 0,
          experienceYears: null,
          saved: 2,
          applications: 0,
          interviews: 0,
          closed: 0,
          sources: [],
        },
      ],
      [
        {
          day: '2026-12-09',
          kind: 'search',
          role: 'cajero',
          category: 'ventas',
          filters: ['q'],
          results: 0,
        },
        {
          day: '2026-12-08',
          kind: 'search',
          role: 'cajero',
          category: 'ventas',
          filters: ['q'],
          results: 3,
        },
        { day: '2026-12-09', kind: 'section_view', section: 'services' },
        { day: '2026-12-09', kind: 'section_view', section: 'services' },
        { day: '2026-12-09', kind: 'section_view', section: 'no-es-una-vista' },
        {
          day: '2026-12-09',
          kind: 'service_search',
          category: 'oficios',
          filters: ['q'],
          results: 0,
        },
        { day: '2026-12-09', kind: 'test_done', minutes: 12 },
        // Fuera de la ventana de 7 días: no cuenta en ningún corte.
        {
          day: '2026-01-01',
          kind: 'search',
          role: 'cajero',
          category: 'ventas',
          filters: ['q'],
          results: 9,
        },
      ],
      [],
      { days: 7, today: TODAY },
    )

    expect(report.schema_version).toBe(1)
    expect(report.from).toBe('2026-12-03')
    expect(report.to).toBe('2026-12-09')
    expect(report.totals.searches).toBe(2)
    expect(report.totals.empty_searches).toBe(1)
    expect(report.totals.service_searches).toBe(1)
    expect(report.totals.empty_service_searches).toBe(1)
    expect(report.totals.test_done).toBe(1)
    expect(report.totals.summaries).toBe(1)

    expect(report.sections).toEqual([{ value: 'services', count: 2 }])
    expect(report.test_done_minutes).toEqual([{ value: '12', count: 1 }])
    expect(report.events_by_day_kind).toContainEqual({
      day: '2026-12-09',
      kind: 'section_view',
      count: 3,
    })
    expect(report.events_by_day_kind).toContainEqual({
      day: '2026-12-08',
      kind: 'search',
      count: 1,
    })
    expect(
      report.events_by_day_kind.some((row) => row.day === '2026-01-01'),
    ).toBe(false)
    expect(report.roles).toHaveLength(1)
    expect(report.roles[0]).toMatchObject({ value: 'cajero', count: 2 })
  })
})

describe('GET /api/admin/analytics/export', () => {
  const call = (path: string, init: RequestInit = {}): Promise<Response> =>
    app.handle(new Request(`http://localhost${path}`, init))

  async function login(): Promise<string> {
    const response = await call('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'abrite sesamo' }),
    })
    return (response.headers.get('set-cookie') ?? '').split(';')[0] ?? ''
  }

  test('sin sesión contesta 401', async () => {
    const response = await call('/api/admin/analytics/export?days=7')
    expect(response.status).toBe(401)
  })

  test('con sesión devuelve el JSON versionado del corte', async () => {
    const cookie = await login()
    const response = await call('/api/admin/analytics/export?days=7', {
      headers: { cookie },
    })
    expect(response.status).toBe(200)

    const report = (await response.json()) as {
      schema_version: number
      days: number
      totals: { searches: number }
    }
    expect(report.schema_version).toBe(1)
    expect(report.days).toBe(7)
    expect(report.totals.searches).toBe(0)
  })
})
