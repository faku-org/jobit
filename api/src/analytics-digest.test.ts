import { beforeEach, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { parseDigestArgs } from './analytics-digest-cli.ts'
import {
  ANALYTICS_DIGEST_SCHEMA_VERSION,
  buildAnalyticsDigest,
  renderAnalyticsDigest,
} from './analytics-digest.ts'
import type { SearchReport } from './searchconsole.ts'
import { buildAnalyticsExport } from './usage.ts'

process.env.DB_FILE = ':memory:'
process.env.EVENTS_FILE = join(
  import.meta.dir,
  '../../data/test-digest-events.jsonl',
)
process.env.STATS_FILE = join(
  import.meta.dir,
  '../../data/test-digest-stats.jsonl',
)
process.env.ADMIN_INSECURE_COOKIES = 'true'
delete process.env.GSC_SITE_URL
delete process.env.GSC_SERVICE_ACCOUNT_FILE
delete process.env.GSC_SERVICE_ACCOUNT_JSON

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { resetCache } = await import('./cache.ts')
const { app } = await import('./index.ts')
const { seedAdmin } = await import('./test/admin.ts')

const TODAY = new Date('2026-12-09T12:00:00Z')

const analytics = buildAnalyticsExport(
  [],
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
      day: '2026-12-09',
      kind: 'section_view',
      section: 'services',
    },
  ],
  [],
  { days: 7, today: TODAY },
)

const search: SearchReport = {
  enabled: true,
  site: 'sc-domain:wefaber.net',
  from: '2026-12-03',
  to: '2026-12-09',
  totals: { clicks: 8, impressions: 270 },
  rows: [
    {
      query: 'empleo',
      clicks: 1,
      impressions: 40,
      ctr: 0.025,
      position: 8.5,
    },
    {
      query: 'ya primero',
      clicks: 5,
      impressions: 50,
      ctr: 0.1,
      position: 2.1,
    },
    {
      query: 'cerca',
      clicks: 2,
      impressions: 80,
      ctr: 0.025,
      position: 11.2,
    },
    {
      query: 'sin datos',
      clicks: 0,
      impressions: 100,
      ctr: 0,
      position: 0,
    },
  ],
  pages: [
    {
      page: 'https://jobs.wefaber.net/rubro/ventas',
      clicks: 1,
      impressions: 60,
      ctr: 0.016,
      position: 9.4,
    },
    {
      page: 'https://jobs.wefaber.net/empleo/1',
      clicks: 4,
      impressions: 30,
      ctr: 0.133,
      position: 1.5,
    },
  ],
}

beforeEach(() => {
  closeDb()
  resetLimits()
  resetCache()
})

describe('buildAnalyticsDigest', () => {
  test('junta la analítica propia y Search Console con quick wins por consulta y página', () => {
    const digest = buildAnalyticsDigest(analytics, { ok: true, value: search })
    expect(digest.schema_version).toBe(ANALYTICS_DIGEST_SCHEMA_VERSION)
    expect(digest.days).toBe(7)
    expect(digest.analytics.totals.searches).toBe(1)
    expect(digest.search_console.enabled).toBe(true)
    if (digest.search_console.enabled && !('error' in digest.search_console)) {
      expect(digest.search_console.queries).toHaveLength(4)
      expect(digest.search_console.pages).toHaveLength(2)
      expect(
        digest.search_console.quick_wins.queries.map((row) => row.target),
      ).toEqual(['cerca', 'empleo'])
      expect(
        digest.search_console.quick_wins.pages.map((row) => row.target),
      ).toEqual(['https://jobs.wefaber.net/rubro/ventas'])
    }
  })

  test('Search Console apagado o con error no rompe el digest', () => {
    expect(buildAnalyticsDigest(analytics, null).search_console).toEqual({
      enabled: false,
    })
    expect(
      buildAnalyticsDigest(analytics, {
        ok: false,
        error: 'Google respondió 403',
      }).search_console,
    ).toEqual({ enabled: true, error: 'Google respondió 403' })
  })
})

describe('renderAnalyticsDigest', () => {
  test('arma el Markdown con la actividad y las tablas de Google', () => {
    const markdown = renderAnalyticsDigest(
      buildAnalyticsDigest(analytics, { ok: true, value: search }),
    )
    expect(markdown).toContain('# JobIt · Resumen de analítica')
    expect(markdown).toContain('Búsquedas:')
    expect(markdown).toContain('Se busca y no hay')
    expect(markdown).toContain('### Consultas')
    expect(markdown).toContain('### Páginas')
    expect(markdown).toContain('### Quick wins por consulta')
    expect(markdown).toContain('cerca')
  })

  test('explica cuando Search Console está apagado', () => {
    const markdown = renderAnalyticsDigest(
      buildAnalyticsDigest(analytics, null),
    )
    expect(markdown).toContain('Google Search Console')
    expect(markdown).toContain('Apagado')
  })
})

describe('parseDigestArgs', () => {
  test('lee días, formato y salida', () => {
    expect(
      parseDigestArgs(['--days', '90', '--format', 'json', '--out', 'x.json']),
    ).toEqual({
      days: 90,
      format: 'json',
      out: 'x.json',
      help: false,
    })
    expect(parseDigestArgs([])).toEqual({
      days: 30,
      format: 'md',
      out: undefined,
      help: false,
    })
    expect(() => parseDigestArgs(['--days', '0'])).toThrow()
    expect(() => parseDigestArgs(['--format', 'csv'])).toThrow()
  })
})

describe('GET /api/admin/analytics/digest', () => {
  const call = (path: string, init: RequestInit = {}): Promise<Response> =>
    app.handle(new Request(`http://localhost${path}`, init))

  test('sin sesión contesta 401', async () => {
    const response = await call('/api/admin/analytics/digest?days=7')
    expect(response.status).toBe(401)
  })

  test('con sesión devuelve el digest versionado', async () => {
    const cookie = await seedAdmin().cookie
    const response = await call('/api/admin/analytics/digest?days=7', {
      headers: { cookie },
    })
    expect(response.status).toBe(200)
    const digest = (await response.json()) as {
      schema_version: number
      days: number
      analytics: { totals: { searches: number } }
      search_console: { enabled: boolean }
    }
    expect(digest.schema_version).toBe(1)
    expect(digest.days).toBe(7)
    expect(digest.analytics.totals.searches).toBe(0)
    expect(digest.search_console).toEqual({ enabled: false })
  })
})
