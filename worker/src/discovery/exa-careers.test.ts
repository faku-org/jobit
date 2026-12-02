import { describe, expect, test } from 'bun:test'
import {
  buildQueries,
  discover,
  guessCompany,
  isBlocked,
  mergePages,
  registrableDomain,
  resultsToPages,
  type CareersPage,
} from './exa-careers.ts'

const page = (
  domain: string,
  over: Partial<CareersPage> = {},
): CareersPage => ({
  domain,
  url: `https://${domain}/empleo`,
  title: '',
  company: domain,
  query: 'q',
  first_seen: '2026-01-01T00:00:00.000Z',
  last_seen: '2026-01-01T00:00:00.000Z',
  ...over,
})

describe('registrableDomain', () => {
  test('strips subdomains and www', () => {
    expect(registrableDomain('https://www.anda.com.uy/institucional')).toBe(
      'anda.com.uy',
    )
    expect(registrableDomain('https://oportunidades.divino.com.uy/')).toBe(
      'divino.com.uy',
    )
    expect(registrableDomain('https://talento.mevuelo.com')).toBe('mevuelo.com')
    expect(registrableDomain('https://practia.uy/trabajar')).toBe('practia.uy')
  })
  test('rejects junk', () => {
    expect(registrableDomain('not a url')).toBeNull()
    expect(registrableDomain('ftp://x.com')).toBeNull()
    expect(registrableDomain('http://localhost')).toBeNull()
    expect(registrableDomain('http://10.0.0.1/x')).toBeNull()
  })
})

describe('isBlocked', () => {
  test('matches exact and parent domains', () => {
    expect(isBlocked('computrabajo.com.uy')).toBe(true)
    expect(isBlocked('uy.linkedin.com')).toBe(true)
    expect(isBlocked('anda.com.uy')).toBe(false)
    expect(isBlocked('notlinkedin.com')).toBe(false)
  })
})

describe('guessCompany', () => {
  test('drops generic segments', () => {
    expect(guessCompany('Trabajá en ANDA | ANDA', 'anda.com.uy')).toBe('ANDA')
    expect(guessCompany('Empleo - Belnova', 'belnova.com.uy')).toBe('Belnova')
  })
  test('falls back to the domain label', () => {
    expect(guessCompany('Trabaja con nosotros', 'bilpa.com.uy')).toBe('Bilpa')
    expect(guessCompany(null, 'gns.com.uy')).toBe('Gns')
  })
})

describe('resultsToPages', () => {
  test('dedupes by domain and drops aggregators', () => {
    const pages = resultsToPages(
      [
        { url: 'https://anda.com.uy/a', title: 'ANDA' },
        { url: 'https://www.anda.com.uy/b', title: 'ANDA 2' },
        { url: 'https://uy.indeed.com/x', title: 'Indeed' },
      ],
      'q',
      '2026-02-01T00:00:00.000Z',
    )
    expect(pages.map((p) => p.domain)).toEqual(['anda.com.uy'])
    expect(pages[0]?.url).toBe('https://anda.com.uy/a')
  })
})

describe('mergePages', () => {
  test('keeps first_seen, bumps last_seen, adds new, never drops old', () => {
    const merged = mergePages(
      [page('a.com.uy'), page('b.com.uy')],
      [
        page('a.com.uy', {
          last_seen: '2026-02-01T00:00:00.000Z',
          url: 'https://a.com.uy/otra',
        }),
        page('c.com.uy', { first_seen: '2026-02-01T00:00:00.000Z' }),
      ],
    )
    expect(merged.map((p) => p.domain)).toEqual([
      'a.com.uy',
      'b.com.uy',
      'c.com.uy',
    ])
    const a = merged[0]
    expect(a?.first_seen).toBe('2026-01-01T00:00:00.000Z')
    expect(a?.last_seen).toBe('2026-02-01T00:00:00.000Z')
    expect(a?.url).toBe('https://a.com.uy/empleo')
  })
})

describe('buildQueries', () => {
  test('respects the limit and has no duplicates', () => {
    const queries = buildQueries(120)
    expect(queries.length).toBe(108)
    expect(new Set(queries).size).toBe(108)
    expect(buildQueries(5).length).toBe(5)
  })
})

const json = (
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
): Response => new Response(JSON.stringify(body), { status, headers })

const base = {
  apiKey: 'test',
  sleep: async () => {},
  now: () => new Date('2026-02-01T00:00:00Z'),
}

describe('discover', () => {
  test('stops at the search cap and sums cost', async () => {
    let calls = 0
    const report = await discover({
      ...base,
      maxSearches: 3,
      maxUsd: 1,
      fetchImpl: (async () => {
        calls++
        return json({
          results: [
            { url: `https://empresa${calls}.com.uy/empleo`, title: 'E' },
          ],
          costDollars: { total: 0.007 },
        })
      }) as unknown as typeof fetch,
    })
    expect(calls).toBe(3)
    expect(report.stopped).toBe('search-cap')
    expect(report.found.size).toBe(3)
    expect(report.costUsd).toBeCloseTo(0.021)
  })

  test('stops at the USD cap', async () => {
    const report = await discover({
      ...base,
      maxSearches: 50,
      maxUsd: 0.01,
      fetchImpl: (async () =>
        json({
          results: [],
          costDollars: { total: 0.007 },
        })) as unknown as typeof fetch,
    })
    expect(report.searches).toBe(2)
    expect(report.stopped).toBe('usd-cap')
  })

  test('402 stops cleanly', async () => {
    const report = await discover({
      ...base,
      maxSearches: 10,
      maxUsd: 1,
      fetchImpl: (async () => json({}, 402)) as unknown as typeof fetch,
    })
    expect(report.stopped).toBe('payment-required')
    expect(report.searches).toBe(0)
  })

  test('429 honors Retry-After then succeeds', async () => {
    const waits: number[] = []
    let calls = 0
    const report = await discover({
      ...base,
      sleep: async (ms) => void waits.push(ms),
      maxSearches: 1,
      maxUsd: 1,
      fetchImpl: (async () =>
        ++calls === 1
          ? json({}, 429, { 'retry-after': '3' })
          : json({
              results: [],
              costDollars: { total: 0.007 },
            })) as unknown as typeof fetch,
    })
    expect(waits).toEqual([3000])
    expect(report.searches).toBe(1)
  })
})
