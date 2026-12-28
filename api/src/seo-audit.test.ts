import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Auditoría SEO de punta a punta: recorre el sitemap como lo haría un buscador
 * y mira en cada página lo que piden las guías (openaeo, marketingskills,
 * open-seo): que responda 200 sin JavaScript, que se pueda indexar, que tenga
 * título, descripción, canonical propio y un solo h1, y que el JSON-LD se lea.
 */

process.env.DB_FILE = ':memory:'
process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const FIXTURES = join(import.meta.dir, '../../data/test-seo')
mkdirSync(FIXTURES, { recursive: true })
const JOBS_FILE = join(FIXTURES, 'jobs.json')
process.env.JOBS_FILE = JOBS_FILE

const job = (id: string, title: string) => ({
  id,
  source: 'buscojobs',
  source_id: id,
  title,
  company: 'Super Uno',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T00:00:00.000Z',
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: true,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description: 'Atender la caja y reponer góndolas.',
  requirements: null,
  apply_url: `https://ejemplo.com/aviso/${id}`,
  duplicates: [],
})

writeFileSync(
  JOBS_FILE,
  JSON.stringify({
    scraped_at: '2026-09-01T00:00:00.000Z',
    sources: ['buscojobs'],
    count: 3,
    jobs: [
      job('seo1', 'Cajero para supermercado'),
      job('seo2', 'Cajera de supermercado'),
      job('seo3', 'Repositor de supermercado'),
    ],
  }),
  'utf8',
)

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { clearFeedCache } = await import('./feed.ts')
const { app } = await import('./index.ts')

beforeEach(() => {
  closeDb()
  clearFeedCache()
  resetLimits()
})

const ORIGIN = 'https://jobs.test'
/** nginx sirve estas como HTML estático del front; no pasan por la API. */
const STATIC = new Set(['/', '/terminos', '/privacidad'])

const call = (path: string): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`))

const attr = (html: string, pattern: RegExp): string | undefined =>
  html.match(pattern)?.[1]

async function sitemapPaths(): Promise<string[]> {
  const response = await call('/sitemap.xml')
  expect(response.status).toBe(200)
  const xml = await response.text()
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]!).pathname,
  )
}

describe('auditoría SEO del sitemap', () => {
  test('el sitemap trae las páginas fijas, los listados, las fichas y la empresa', async () => {
    const paths = await sitemapPaths()
    for (const path of [
      '/',
      '/mercado',
      '/publicar',
      '/departamento/Montevideo',
      '/rubro/ventas',
      '/empleo/seo1',
      '/empresas',
    ])
      expect(paths).toContain(path)
    expect(paths.some((path) => path.startsWith('/empresas/'))).toBe(true)
    expect(new Set(paths).size).toBe(paths.length)
  })

  test('cada página del sitemap se puede indexar y está completa', async () => {
    const problems: string[] = []
    for (const path of await sitemapPaths()) {
      if (STATIC.has(path)) continue
      const response = await call(path)
      const where = `${path}:`
      if (response.status !== 200) {
        problems.push(`${where} responde ${response.status}`)
        continue
      }
      if (!response.headers.get('content-type')?.includes('text/html'))
        problems.push(`${where} no es HTML`)
      const html = await response.text()

      if (!/<html[^>]+lang="[a-z]{2}/.test(html))
        problems.push(`${where} sin lang`)
      const title = attr(html, /<title>([^<]*)<\/title>/)
      if (!title?.trim()) problems.push(`${where} sin título`)
      else if (title.length > 70)
        problems.push(`${where} título de ${title.length} letras`)
      const description = attr(
        html,
        /<meta name="description" content="([^"]*)"/,
      )
      if (!description?.trim()) problems.push(`${where} sin descripción`)
      const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/)
      if (canonical === undefined) problems.push(`${where} sin canonical`)
      else if (new URL(canonical).pathname !== new URL(path, ORIGIN).pathname)
        problems.push(`${where} canonical apunta a ${canonical}`)
      if (/<meta name="robots" content="[^"]*noindex/.test(html))
        problems.push(`${where} dice noindex`)
      const h1s = html.match(/<h1[\s>]/g)?.length ?? 0
      if (h1s !== 1) problems.push(`${where} tiene ${h1s} h1`)
      for (const match of html.matchAll(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      )) {
        try {
          const data = JSON.parse(match[1]!) as Record<string, unknown>
          if (data['@context'] !== 'https://schema.org')
            problems.push(`${where} JSON-LD sin @context de schema.org`)
        } catch {
          problems.push(`${where} JSON-LD que no se lee`)
        }
      }
    }
    expect(problems).toEqual([])
  })

  test('/pricing redirige a /precios y /precios responde en HTML', async () => {
    const redirect = await call('/pricing')
    expect(redirect.status).toBe(301)
    expect(redirect.headers.get('location')).toBe('/precios')
    const page = await call('/precios')
    expect(page.status).toBe(200)
    expect(page.headers.get('content-type')).toContain('text/html')
  })

  test('las preguntas del comprador y comparativas están en el sitemap', async () => {
    const paths = await sitemapPaths()
    for (const path of [
      '/que-es-jobit',
      '/agentes',
      '/precios',
      '/donde-buscar-trabajo-en-uruguay',
      '/emprender',
      '/emprender/comercio',
      '/emprender/gastronomia-y-alojamiento',
      '/comparativas',
      '/comparativas/jobit-vs-buscojobs',
      '/trabajo-sin-experiencia',
      '/primer-empleo',
      '/trabajo-para-estudiantes',
      '/trabajo-part-time',
      '/llamados-publicos',
    ])
      expect(paths).toContain(path)
  })

  test('la guía de portales cuenta las ofertas del feed por fuente', async () => {
    const response = await call('/donde-buscar-trabajo-en-uruguay')
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('3 avisos en JobIt<')
    expect(html).toContain('3 avisos en total')
  })

  test('llms.txt, la portada, nginx y Vite conocen la guía de portales', async () => {
    const root = join(import.meta.dir, '../..')
    for (const file of [
      'web/public/llms.txt',
      'web/index.html',
      'web/vite.config.ts',
      'deploy/nginx.conf',
    ])
      expect(await Bun.file(join(root, file)).text()).toContain(
        'donde-buscar-trabajo-en-uruguay',
      )
  })

  test('nginx y Vite mandan /emprender y /servicios a la API', async () => {
    const root = join(import.meta.dir, '../..')
    for (const file of [
      'deploy/nginx.conf',
      'deploy/selfhost/nginx.conf.template',
    ]) {
      const nginx = await Bun.file(join(root, file)).text()
      for (const location of [
        '= /agentes',
        '= /emprender',
        '^~ /emprender/',
        '= /emprendedores',
        '= /servicios',
        '^~ /servicios/',
      ])
        expect(nginx, file).toContain(`location ${location} {`)
    }
    const vite = await Bun.file(join(root, 'web/vite.config.ts')).text()
    expect(vite).toContain("'/emprender'")
    expect(vite).toContain("'/servicios'")
  })

  test('la portada en texto es solo para quien no acepta HTML', async () => {
    const nginx = await Bun.file(
      join(import.meta.dir, '../../deploy/nginx.conf'),
    ).text()
    const source = nginx.match(/\$http_accept ~\* "([^"]+)"/)?.[1]
    expect(source).toBeDefined()
    const cli = new RegExp(source!, 'i')
    expect(cli.test('text/plain')).toBe(true)
    expect(cli.test('text/html, text/plain;q=0.8, */*')).toBe(false)
    expect(cli.test('text/plain, text/html')).toBe(false)
    expect(cli.test('text/html,application/xhtml+xml')).toBe(false)
  })

  test('robots deja pasar a los rastreadores de IA y apunta al sitemap', async () => {
    const robots = await Bun.file(
      join(import.meta.dir, '../../web/public/robots.txt'),
    ).text()
    expect(robots).toMatch(/User-agent: \*\s+Allow: \//)
    expect(robots).toContain('Sitemap: https://jobs.wefaber.net/sitemap.xml')
    for (const bot of [
      'GPTBot',
      'ClaudeBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'PerplexityBot',
      'CCBot',
      'Google-Extended',
    ])
      expect(robots).not.toMatch(
        new RegExp(`User-agent: ${bot}\\s+Disallow: /\\s`),
      )
  })

  test('los crawlers de IA estan nombrados y hay texto completo', async () => {
    const dir = join(import.meta.dir, '../../web/public')
    const robots = await Bun.file(join(dir, 'robots.txt')).text()
    for (const bot of ['GPTBot', 'Claude-User', 'PerplexityBot', 'CCBot'])
      expect(robots).toContain(`User-agent: ${bot}\n`)
    expect(robots).not.toContain('User-agent: Google-Extended')
    expect(robots.match(/Disallow: \/api\//g)).toHaveLength(2)
    const full = await Bun.file(join(dir, 'llms-full.txt')).text()
    expect(full.startsWith('# ')).toBe(true)
    expect(full.length).toBeGreaterThan(2000)
  })
})
