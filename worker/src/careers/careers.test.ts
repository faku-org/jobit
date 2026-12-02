import { afterEach, describe, expect, test } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { dedupe } from '../dedupe.ts'
import { toJob } from '../normalize.ts'
import type { Job } from '../types.ts'
import { adapterFor, fetchAtsOffers, parseTenantKey } from './ats.ts'
import { applyUrl, createBudget } from './firecrawl.ts'
import { extractJsonLd, looksJsRendered } from './generic.ts'
import { createCtx, type Ctx } from './http.ts'
import { isAllowed, parseRobots } from './robots.ts'
import {
  applyOutcome,
  inUruguay,
  scrapeCareers,
  scrapePage,
  selectDue,
  type ScrapeOptions,
} from './scrape.ts'
import { toDetail, toStub } from './stubs.ts'
import type { PageState, RawOffer } from './types.ts'

const NOW = new Date('2026-12-01T12:00:00Z')

type Handler = (url: string, init?: RequestInit) => Response | Promise<Response>

/** Mock fetch: the first route whose key is a prefix of the URL answers. */
function mockFetch(routes: Record<string, Handler>): {
  fetch: typeof fetch
  calls: string[]
} {
  const calls: string[] = []
  const impl = async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input)
    calls.push(url)
    const key = Object.keys(routes).find((prefix) => url.startsWith(prefix))
    if (!key) return new Response('not found', { status: 404 })
    return (routes[key] as Handler)(url, init)
  }
  return { fetch: impl as unknown as typeof fetch, calls }
}

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const html = (body: string, status = 200): Response =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html' } })

const ctxFor = (routes: Record<string, Handler>): Ctx & { calls: string[] } => {
  const mock = mockFetch(routes)
  return Object.assign(
    createCtx({
      fetch: mock.fetch,
      now: () => NOW,
      sleep: async () => {},
      hostDelayMs: 0,
    }),
    { calls: mock.calls },
  )
}

const offer = (over: Partial<RawOffer> = {}): RawOffer => ({
  id: 'o1',
  title: 'Analista',
  company: null,
  location: 'Montevideo, Uruguay',
  url: 'https://empresa.com.uy/empleo/1',
  date: null,
  first_seen: '2026-11-01T00:00:00.000Z',
  description: 'desc',
  area: null,
  remote: null,
  ...over,
})

const page = (domain: string, url = `https://${domain}/empleo`) => ({
  domain,
  url,
  company: 'Empresa',
})

describe('robots', () => {
  const robots = `
User-agent: *
Disallow: /private
Allow: /private/open
Disallow: /*.pdf$

User-agent: JobItBot
Disallow: /secret
`
  test('own group wins over *', () => {
    const rules = parseRobots(robots, 'JobItBot/1.0')
    expect(isAllowed(rules, '/secret/x')).toBe(false)
    expect(isAllowed(rules, '/private')).toBe(true)
  })
  test('star group: longest match, wildcard and anchor', () => {
    const rules = parseRobots(robots, 'OtherBot')
    expect(isAllowed(rules, '/private/a')).toBe(false)
    expect(isAllowed(rules, '/private/open/a')).toBe(true)
    expect(isAllowed(rules, '/x/file.pdf')).toBe(false)
    expect(isAllowed(rules, '/x/file.pdf?v=1')).toBe(true)
    expect(isAllowed(rules, '/empleo')).toBe(true)
  })
  test('empty Disallow allows everything', () => {
    expect(isAllowed(parseRobots('User-agent: *\nDisallow:', 'x'), '/a')).toBe(
      true,
    )
  })
})

describe('ATS adapters', () => {
  test('parseTenantKey splits subdomain and path keys', () => {
    expect(parseTenantKey('fnc.gupy.io')).toEqual({
      vendor: 'gupy.io',
      tenant: 'fnc',
    })
    expect(parseTenantKey('lever.co/acme')).toEqual({
      vendor: 'lever.co',
      tenant: 'acme',
    })
    expect(adapterFor('humand.co/interagrovial')).toBeNull()
    expect(adapterFor('anda.com.uy')).toBeNull()
  })

  test('lever: maps postings and keeps only Uruguay', async () => {
    const ctx = ctxFor({
      'https://api.lever.co/v0/postings/acme': () =>
        json([
          {
            id: 'a1',
            text: 'Backend Dev',
            hostedUrl: 'https://jobs.lever.co/acme/a1',
            createdAt: Date.parse('2026-11-20T00:00:00Z'),
            descriptionPlain: 'Build things',
            categories: {
              location: 'Montevideo, Uruguay',
              team: 'Engineering',
            },
          },
          {
            id: 'a2',
            text: 'Sales',
            hostedUrl: 'https://jobs.lever.co/acme/a2',
            categories: { location: 'Madrid, Spain' },
          },
        ]),
    })
    const result = await fetchAtsOffers('lever.co/acme', ctx)
    expect(result?.strategy).toBe('ats:lever')
    expect(result?.offers).toHaveLength(1)
    expect(result?.offers[0]).toMatchObject({
      id: 'a1',
      title: 'Backend Dev',
      area: 'Engineering',
      date: '2026-11-20T00:00:00.000Z',
      description: 'Build things',
    })
  })

  test('greenhouse: unescapes the escaped HTML content', async () => {
    const ctx = ctxFor({
      'https://boards-api.greenhouse.io/v1/boards/foo/jobs': () =>
        json({
          jobs: [
            {
              id: 7,
              title: 'Data Analyst',
              absolute_url: 'https://boards.greenhouse.io/foo/jobs/7',
              location: { name: 'Montevideo' },
              updated_at: '2026-11-10T00:00:00Z',
              content:
                '&lt;p&gt;Hola &amp;amp; chau&lt;/p&gt;&lt;ul&gt;&lt;li&gt;SQL&lt;/li&gt;&lt;/ul&gt;',
              departments: [{ name: 'Data' }],
            },
          ],
        }),
    })
    const result = await fetchAtsOffers('greenhouse.io/foo', ctx)
    expect(result?.offers[0]?.description).toBe('Hola & chau\n- SQL')
    expect(result?.offers[0]?.area).toBe('Data')
  })

  test('recruitee: skips unpublished, joins locations', async () => {
    const ctx = ctxFor({
      'https://somnio.recruitee.com/api/offers/': () =>
        json({
          offers: [
            {
              id: 1,
              title: 'Senior .NET',
              status: 'published',
              careers_url: 'https://somnio.recruitee.com/o/senior-net',
              company_name: 'Somnio',
              locations: [
                { city: 'Montevideo', state: 'Montevideo', country: 'Uruguay' },
              ],
              description: '<p>Hi</p>',
              requirements: '<p>C#</p>',
              department: 'Tecnología',
              published_at: '2026-11-26 20:29:14 UTC',
              remote: true,
            },
            {
              id: 2,
              title: 'Draft',
              status: 'draft',
              careers_url: 'https://x.recruitee.com/o/d',
            },
          ],
        }),
    })
    const result = await fetchAtsOffers('somnio.recruitee.com', ctx)
    expect(result?.offers).toHaveLength(1)
    expect(result?.offers[0]).toMatchObject({
      company: 'Somnio',
      remote: 'remote',
      description: 'Hi\n\nC#',
    })
  })

  test('bamboohr: a failing detail request keeps the listing', async () => {
    const ctx = ctxFor({
      'https://paigo.bamboohr.com/careers/list': () =>
        json({
          result: [
            {
              id: '146',
              jobOpeningName: 'Riesgos',
              departmentLabel: 'Riesgos',
              location: { city: 'Montevideo', state: 'Montevideo' },
            },
          ],
        }),
      'https://paigo.bamboohr.com/careers/146/detail': () =>
        new Response('x', { status: 500 }),
    })
    const result = await fetchAtsOffers('paigo.bamboohr.com', ctx)
    expect(result?.offers).toHaveLength(1)
    expect(result?.offers[0]?.url).toBe(
      'https://paigo.bamboohr.com/careers/146',
    )
    expect(result?.offers[0]?.description).toBe('')
  })

  test('gupy: reads pageProps.jobs, empty list is no offers', async () => {
    const withJobs = {
      props: {
        pageProps: {
          careerPage: { name: 'FNC' },
          jobs: [
            {
              id: 9,
              name: 'Operario',
              city: 'Montevideo',
              state: 'Montevideo',
              country: 'Uruguay',
              publishedDate: '2026-11-30T00:00:00Z',
            },
          ],
        },
      },
    }
    const page = (data: unknown) =>
      html(
        `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(data)}</script></html>`,
      )
    const full = await fetchAtsOffers(
      'fnc.gupy.io',
      ctxFor({ 'https://fnc.gupy.io/': () => page(withJobs) }),
    )
    expect(full?.offers[0]).toMatchObject({
      id: '9',
      company: 'FNC',
      url: 'https://fnc.gupy.io/jobs/9',
    })
    const empty = await fetchAtsOffers(
      'fnc.gupy.io',
      ctxFor({
        'https://fnc.gupy.io/': () =>
          page({ props: { pageProps: { jobs: [] } } }),
      }),
    )
    expect(empty?.offers).toEqual([])
  })

  test('an HTTP error throws so the page is marked error, not empty', async () => {
    const ctx = ctxFor({
      'https://api.lever.co/': () => new Response('x', { status: 500 }),
    })
    await expect(fetchAtsOffers('lever.co/acme', ctx)).rejects.toThrow(
      'HTTP 500',
    )
  })
})

const JOB_LD = (extra = '') =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', name: 'Empresa' },
      {
        '@type': 'JobPosting',
        title: 'Cajero/a',
        description: '&lt;p&gt;Atender&lt;/p&gt;',
        datePosted: '2026-11-25',
        hiringOrganization: { name: 'Super SA' },
        jobLocation: {
          address: { addressLocality: 'Salto', addressCountry: 'UY' },
        },
        ...(extra ? JSON.parse(extra) : {}),
      },
    ],
  })}</script>`

describe('generic extraction', () => {
  test('reads JobPosting from @graph', () => {
    const offers = extractJsonLd(JOB_LD(), 'https://x.com.uy/empleo', NOW)
    expect(offers).toHaveLength(1)
    expect(offers[0]).toMatchObject({
      title: 'Cajero/a',
      company: 'Super SA',
      location: 'Salto, UY',
      description: 'Atender',
      url: 'https://x.com.uy/empleo',
    })
  })
  test('drops expired postings and survives broken JSON-LD', () => {
    const expired = JOB_LD('{"validThrough":"2026-11-01"}')
    const broken = '<script type="application/ld+json">{nope</script>'
    expect(extractJsonLd(broken + expired, 'https://x.com.uy', NOW)).toEqual([])
    expect(
      extractJsonLd(broken + JOB_LD(), 'https://x.com.uy', NOW),
    ).toHaveLength(1)
  })
  test('detects JS shells', () => {
    expect(
      looksJsRendered('<html><body><div id="root"></div></body></html>'),
    ).toBe(true)
    expect(
      looksJsRendered(
        `<html><body><div id="root">${'texto '.repeat(300)}</div></body></html>`,
      ),
    ).toBe(false)
    expect(looksJsRendered('<html><body><p>Hola</p></body></html>')).toBe(false)
  })
  test('inUruguay: location text, or no location on a .uy site', () => {
    expect(inUruguay(offer({ location: 'Madrid' }), 'x.com.uy')).toBe(false)
    expect(inUruguay(offer({ location: 'Salto' }), 'x.com')).toBe(false) // ambiguous name alone
    expect(inUruguay(offer({ location: 'Salto, Uruguay' }), 'x.com')).toBe(true)
    expect(inUruguay(offer({ location: '' }), 'x.com.uy')).toBe(true)
    expect(inUruguay(offer({ location: '' }), 'x.com')).toBe(false)
  })
})

describe('Firecrawl apply links', () => {
  const page = 'https://x.com.uy/empleo/'
  test('relative links resolve against the page', () => {
    expect(applyUrl('/job/1', page)).toBe('https://x.com.uy/job/1')
    expect(applyUrl('https://ats.com/a', page)).toBe('https://ats.com/a')
  })
  test('mailto, tel and empty fall back to the careers page', () => {
    expect(applyUrl('mailto:trabajo@x.com.uy', page)).toBe(page)
    expect(applyUrl('tel:0800', page)).toBe(page)
    expect(applyUrl('', page)).toBe(page)
  })
})

describe('scrapePage cascade', () => {
  test('json-ld on the page is used without Firecrawl', async () => {
    const ctx = ctxFor({
      'https://x.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://x.com.uy/empleo': () => html(`<html>${JOB_LD()}</html>`),
    })
    const outcome = await scrapePage(page('x.com.uy'), ctx, null)
    expect(outcome).toMatchObject({ status: 'ok', strategy: 'jsonld' })
    expect(outcome.offers).toHaveLength(1)
  })

  test('robots.txt disallow is respected and the page is never fetched', async () => {
    const ctx = ctxFor({
      'https://x.com.uy/robots.txt': () =>
        new Response('User-agent: *\nDisallow: /empleo', { status: 200 }),
      'https://x.com.uy/empleo': () => html('should not be read'),
    })
    const outcome = await scrapePage(page('x.com.uy'), ctx, null)
    expect(outcome.status).toBe('blocked-robots')
    expect(ctx.calls).not.toContain('https://x.com.uy/empleo')
  })

  test('no structured data and no Firecrawl: flagged, nothing invented', async () => {
    const shell = '<html><body><div id="root"></div></body></html>'
    const ctx = ctxFor({
      'https://spa.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://spa.com.uy/empleo': () => html(shell),
      'https://static.com.uy/robots.txt': () =>
        new Response('', { status: 404 }),
      'https://static.com.uy/empleo': () =>
        html('<html><body><h1>Trabajá con nosotros</h1></body></html>'),
    })
    const spa = await scrapePage(page('spa.com.uy'), ctx, null)
    const flat = await scrapePage(page('static.com.uy'), ctx, null)
    expect(spa).toMatchObject({ status: 'needs-render', offers: [] })
    expect(flat).toMatchObject({ status: 'unstructured', offers: [] })
  })

  test('Firecrawl extracts when HTML has nothing, and "empty" is no-offers', async () => {
    const budget = createBudget('fc-test', 0.1, 0.005)
    let answer: unknown = {
      offers: [
        {
          title: 'Mozo',
          location: 'Maldonado, Uruguay',
          apply_url: 'https://x.com.uy/mozo',
          area: 'Gastronomía',
        },
        { title: 'Chef', location: 'Madrid' },
      ],
    }
    const ctx = ctxFor({
      'https://x.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://x.com.uy/empleo': () => html('<html><body>hola</body></html>'),
      'https://api.firecrawl.dev/v2/scrape': (_url, init) => {
        const headers = (init?.headers ?? {}) as Record<string, string>
        expect(headers.Authorization).toBe('Bearer fc-test')
        return json({ success: true, data: { json: answer } })
      },
    })
    const found = await scrapePage(page('x.com.uy'), ctx, budget)
    expect(found).toMatchObject({ status: 'ok', strategy: 'firecrawl' })
    expect(found.offers.map((o) => o.title)).toEqual(['Mozo'])
    expect(budget?.calls).toBe(1)

    answer = { offers: [] }
    const empty = await scrapePage(page('x.com.uy'), ctx, budget)
    expect(empty).toMatchObject({ status: 'no-offers', strategy: 'firecrawl' })
  })

  test('Firecrawl stops at the USD cap and on 402', async () => {
    const ctxBase = {
      'https://x.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://x.com.uy/empleo': () => html('<html><body>hola</body></html>'),
    }
    const capped = createBudget('k', 0.03, 0.005)
    const ctx = ctxFor({
      ...ctxBase,
      'https://api.firecrawl.dev/': () =>
        json({ data: { json: { offers: [] } } }),
    })
    await scrapePage(page('x.com.uy'), ctx, capped)
    const second = await scrapePage(page('x.com.uy'), ctx, capped)
    expect(capped?.calls).toBe(1)
    expect(second.status).toBe('unstructured')

    const broke = createBudget('k', 1, 0.005)
    const ctx402 = ctxFor({
      ...ctxBase,
      'https://api.firecrawl.dev/': () => json({}, 402),
    })
    const outcome = await scrapePage(page('x.com.uy'), ctx402, broke)
    expect(outcome.status).toBe('error')
    expect(broke?.disabled).toBe(true)
  })

  test('Firecrawl 429 waits Retry-After and is not billed; credits come from the API', async () => {
    const budget = createBudget('k', 1, 0.005)
    const waits: number[] = []
    let hits = 0
    const mock = mockFetch({
      'https://x.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://x.com.uy/empleo': () => html('<html><body>hola</body></html>'),
      'https://api.firecrawl.dev/': () =>
        ++hits === 1
          ? new Response('{}', {
              status: 429,
              headers: { 'Retry-After': '14' },
            })
          : json({
              data: {
                json: {
                  offers: [{ title: 'Mozo', location: 'Maldonado, Uruguay' }],
                },
                metadata: { creditsUsed: 5 },
              },
            }),
    })
    const ctx = createCtx({
      fetch: mock.fetch,
      now: () => NOW,
      sleep: async (ms) => void waits.push(ms),
      hostDelayMs: 0,
    })
    const outcome = await scrapePage(page('x.com.uy'), ctx, budget)
    expect(outcome.status).toBe('ok')
    expect(waits).toContain(14_000)
    expect(budget?.calls).toBe(1)
    expect(budget?.credits).toBe(5)
    expect(budget?.spentUsd).toBeCloseTo(0.025)
  })

  test('a network error is an error outcome, not a throw', async () => {
    const ctx = ctxFor({
      'https://x.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://x.com.uy/empleo': () => {
        throw new Error('timeout')
      },
    })
    const outcome = await scrapePage(page('x.com.uy'), ctx, null)
    expect(outcome).toMatchObject({ status: 'error', error: 'timeout' })
  })
})

describe('expiry and state', () => {
  const nowIso = NOW.toISOString()
  const ok = (offers: RawOffer[]): PageState => ({
    key: 'x.com.uy',
    url: 'https://x.com.uy/empleo',
    company: 'Empresa',
    checked_at: '2026-11-30T00:00:00.000Z',
    status: 'ok',
    strategy: 'jsonld',
    error: null,
    failures: 0,
    offers,
  })
  const outcomeOf = (
    status: 'ok' | 'no-offers' | 'error',
    offers = [] as RawOffer[],
  ) => ({
    status,
    strategy: 'jsonld',
    error: status === 'error' ? 'boom' : null,
    offers: offers.map(({ first_seen: _first, ...rest }) => rest),
  })

  test('an offer that disappears from the page expires; survivors keep first_seen', () => {
    const previous = ok([offer({ id: 'a' }), offer({ id: 'b' })])
    const next = applyOutcome(
      previous,
      page('x.com.uy'),
      outcomeOf('ok', [offer({ id: 'a' })]),
      nowIso,
      3,
    )
    expect(next.offers.map((o) => o.id)).toEqual(['a'])
    expect(next.offers[0]?.first_seen).toBe('2026-11-01T00:00:00.000Z')
  })

  test('a new offer gets first_seen = now', () => {
    const next = applyOutcome(
      ok([]),
      page('x.com.uy'),
      outcomeOf('ok', [offer({ id: 'n' })]),
      nowIso,
      3,
    )
    expect(next.offers[0]?.first_seen).toBe(nowIso)
  })

  test('an empty page expires everything', () => {
    const next = applyOutcome(
      ok([offer()]),
      page('x.com.uy'),
      outcomeOf('no-offers'),
      nowIso,
      3,
    )
    expect(next.offers).toEqual([])
    expect(next.status).toBe('no-offers')
  })

  test('errors keep the offers until maxFailures, then expire', () => {
    let state = ok([offer()])
    state = applyOutcome(state, page('x.com.uy'), outcomeOf('error'), nowIso, 3)
    expect([state.failures, state.offers.length]).toEqual([1, 1])
    state = applyOutcome(state, page('x.com.uy'), outcomeOf('error'), nowIso, 3)
    expect([state.failures, state.offers.length]).toEqual([2, 1])
    state = applyOutcome(state, page('x.com.uy'), outcomeOf('error'), nowIso, 3)
    expect([state.failures, state.offers.length]).toEqual([3, 0])
    expect(state.error).toBe('boom')
  })

  test('a page that cannot be read without Firecrawl does not wipe its offers', () => {
    const next = applyOutcome(
      ok([offer()]),
      page('x.com.uy'),
      { status: 'needs-render', strategy: null, offers: [], error: null },
      nowIso,
      3,
    )
    expect(next.offers).toHaveLength(1)
    expect(next.status).toBe('needs-render')
  })

  test('selectDue: new first, then stalest; recent pages wait; cap applies', () => {
    const pages = ['a', 'b', 'c', 'd'].map((n) => ({
      ...page(`${n}.com.uy`),
      title: '',
      query: '',
      first_seen: '',
      last_seen: '',
      domain: `${n}.com.uy`,
    }))
    const hoursAgo = (h: number) =>
      new Date(NOW.getTime() - h * 3_600_000).toISOString()
    const state = {
      'a.com.uy': { ...ok([]), key: 'a.com.uy', checked_at: hoursAgo(1) }, // fresh ok: skip
      'b.com.uy': { ...ok([]), key: 'b.com.uy', checked_at: hoursAgo(30) },
      'c.com.uy': {
        ...ok([]),
        key: 'c.com.uy',
        status: 'no-offers' as const,
        checked_at: hoursAgo(100),
      },
    }
    const options = {
      recheckOkHours: 12,
      recheckEmptyHours: 72,
      maxPages: 2,
      force: false,
      only: null,
      status: null,
    }
    const due = selectDue(pages, state, options, NOW)
    expect(due.map((p) => p.domain)).toEqual(['d.com.uy', 'c.com.uy'])
    expect(
      selectDue(pages, state, { ...options, maxPages: 9, force: true }, NOW),
    ).toHaveLength(4)
  })
})

describe('scrapeCareers run', () => {
  let dir = ''
  afterEach(async () => {
    if (dir) await rm(dir, { recursive: true, force: true })
  })

  test('one failing page does not stop the run; state is written; removed pages expire', async () => {
    dir = await mkdtemp(join(tmpdir(), 'careers-'))
    const pagesPath = join(dir, 'pages.json')
    const statePath = join(dir, 'state.json')
    const entry = (domain: string) => ({
      domain,
      url: `https://${domain}/empleo`,
      title: '',
      company: domain,
      query: '',
      first_seen: '',
      last_seen: '',
    })
    await Bun.write(
      pagesPath,
      JSON.stringify({
        updated_at: '',
        count: 2,
        pages: [entry('bad.com.uy'), entry('good.com.uy')],
      }),
    )
    await Bun.write(
      statePath,
      JSON.stringify({
        updated_at: '',
        pages: {
          'gone.com.uy': {
            key: 'gone.com.uy',
            offers: [offer()],
            status: 'ok',
            failures: 0,
          },
        },
      }),
    )

    const ctx = ctxFor({
      'https://bad.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://bad.com.uy/empleo': () => new Response('x', { status: 500 }),
      'https://good.com.uy/robots.txt': () => new Response('', { status: 404 }),
      'https://good.com.uy/empleo': () => html(`<html>${JOB_LD()}</html>`),
    })
    const options: ScrapeOptions = {
      pagesPath,
      statePath,
      maxPages: 10,
      concurrency: 2,
      recheckOkHours: 12,
      recheckEmptyHours: 72,
      maxFailures: 3,
      force: false,
      only: null,
      status: null,
      firecrawl: null,
    }
    const { state, report } = await scrapeCareers(options, ctx)

    expect(report.byStatus).toEqual({ ok: 1, error: 1 })
    expect(state.pages['good.com.uy']?.offers).toHaveLength(1)
    expect(state.pages['bad.com.uy']).toMatchObject({
      status: 'error',
      failures: 1,
    })
    expect(state.pages['gone.com.uy']).toBeUndefined()
    const saved = (await Bun.file(statePath).json()) as {
      pages: Record<string, unknown>
    }
    expect(Object.keys(saved.pages).sort()).toEqual([
      'bad.com.uy',
      'good.com.uy',
    ])
  })
})

describe('pipeline: stubs, jobs and dedupe against portals', () => {
  const state: PageState = {
    key: 'x.com.uy',
    url: 'https://x.com.uy/empleo',
    company: 'Super S.A.',
    checked_at: NOW.toISOString(),
    status: 'ok',
    strategy: 'jsonld',
    error: null,
    failures: 0,
    offers: [],
  }

  test('stub carries the sitio_propio source and derives departamento/category', () => {
    const stub = toStub(
      state,
      offer({
        title: 'Cajero',
        location: 'Salto, Uruguay',
        area: 'Ventas',
        date: '2026-11-25T00:00:00.000Z',
      }),
    )
    expect(stub).toMatchObject({
      source: 'sitio_propio',
      source_id: 'x.com.uy:o1',
      company: 'Super S.A.',
      department: 'Salto',
      category_raw: 'ventas',
      date_posted: '2026-11-25T00:00:00.000Z',
    })
    const job = toJob(
      stub,
      toDetail(offer({ description: 'Atender clientes' })),
    )
    expect(job.description).toBe('Atender clientes')
    expect(job.source).toBe('sitio_propio')
  })

  test('without a site date the offer is dated by first_seen, not by every run', () => {
    expect(toStub(state, offer({ date: null })).date_posted).toBe(
      '2026-11-01T00:00:00.000Z',
    )
  })

  test('dedupe merges the own-site offer with the portal one despite legal suffixes', () => {
    const portal = toJob(
      {
        source: 'buscojobs',
        source_id: '1',
        title: 'Cajero',
        company: 'Super',
        department: 'Salto',
        city: null,
        category_raw: 'ventas',
        date_posted: '2026-11-24T00:00:00.000Z',
        remote: null,
        job_type: null,
        no_experience: false,
        apply_url: 'https://buscojobs.com.uy/1',
      },
      null,
    )
    const own = toJob(
      toStub(state, offer({ title: 'Cajero', location: 'Salto, Uruguay' })),
      toDetail(offer({ description: 'Descripción completa del puesto' })),
    )
    const merged: Job[] = dedupe([portal, own])
    expect(merged).toHaveLength(1)
    expect(merged[0]?.source).toBe('sitio_propio')
    expect(merged[0]?.duplicates.map((d) => d.source)).toEqual(['buscojobs'])
  })
})
