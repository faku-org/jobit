import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  BUYER_GUIDES,
  COMPARISONS,
  aboutPageHtml,
  buyerGuide,
  comparisonsIndexHtml,
  pricingPageHtml,
  comparisonPageHtml,
  buyerGuidePageHtml,
} from './aeo.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const job = (overrides: Record<string, unknown> = {}) => ({
  id: 'a1',
  source: 'buscojobs',
  source_id: 'a1',
  title: 'Cajero para supermercado',
  company: 'Super Uno',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-12-01T00:00:00.000Z',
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
  opens_at: null,
  description: 'Atender la caja.',
  requirements: null,
  apply_url: 'https://ejemplo.com/aviso',
  duplicates: [],
  ...overrides,
})

describe('páginas AEO', () => {
  test('/que-es-jobit desambigua la marca y trae Organization + FAQPage', () => {
    const html = aboutPageHtml()
    expect(html).toContain('JobIt Uruguay')
    expect(html).toContain('usejobit.com')
    expect(html).toContain('jobitt.com')
    expect(html).toContain('findjobit.com')
    expect(html).toContain('"@type":"Organization"')
    expect(html).toContain('"alternateName":["JobIt Uruguay","JobIt UY"]')
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/que-es-jobit"',
    )
  })

  test('/precios explica qué es gratis y lo que está en preparación', () => {
    const html = pricingPageHtml()
    expect(html).toContain('<h1>Precios de JobIt</h1>')
    expect(html).toContain('Gratis hoy')
    expect(html).toContain('En preparación')
    expect(html).toContain('"@type":"FAQPage"')
  })

  test('las preguntas del comprador tienen FAQPage, ofertas y su enlace filtrado', () => {
    expect(BUYER_GUIDES.map((guide) => guide.slug)).toEqual([
      'trabajo-sin-experiencia',
      'primer-empleo',
      'trabajo-para-estudiantes',
      'trabajo-part-time',
      'llamados-publicos',
    ])
    for (const guide of BUYER_GUIDES) {
      const html = buyerGuidePageHtml(guide, [job()])
      expect(html).toContain(guide.title)
      expect(html).toContain('"@type":"FAQPage"')
      expect(html).toContain('"@type":"ItemList"')
      expect(html).toContain('href="/empleo/a1"')
      expect(html).toContain(`href="${guide.appQuery}"`)
      expect(html).toContain(
        `rel="canonical" href="https://jobs.test/${guide.slug}"`,
      )
    }
  })

  test('la guía de medio horario usa el término de búsqueda en title y H1', () => {
    const guide = buyerGuide('trabajo-part-time')!
    expect(guide.title).toBe('Trabajo de medio tiempo en Uruguay (part time)')
    const html = buyerGuidePageHtml(guide, [job()])
    expect(html).toContain(
      '<h1>Trabajo de medio tiempo en Uruguay (part time)</h1>',
    )
    expect(html).toContain(
      '<title>Trabajo de medio tiempo en Uruguay (part time)</title>',
    )
  })

  test('las comparativas enlazan al sitio del competidor con nofollow y traen FAQPage', () => {
    expect(COMPARISONS).toHaveLength(4)
    for (const item of COMPARISONS) {
      const html = comparisonPageHtml(item)
      expect(html).toContain('"@type":"FAQPage"')
      expect(html).toContain('rel="nofollow noopener"')
      expect(html).toContain(
        `rel="canonical" href="https://jobs.test/comparativas/${item.slug}"`,
      )
    }
    expect(comparisonsIndexHtml()).toContain('/comparativas/jobit-vs-buscojobs')
  })

  test('las alternativas a BuscoJobs no ponen a cada portal bajo la columna de JobIt', () => {
    const item = COMPARISONS.find((c) => c.slug === 'alternativas-a-buscojobs')!
    const html = comparisonPageHtml(item)
    expect(html).toContain('<th scope="col">Qué es</th>')
    expect(html).not.toContain('<th scope="col">JobIt</th>')
  })

  test('todas las guías enlazan a la de portales', () => {
    for (const guide of BUYER_GUIDES)
      expect(buyerGuidePageHtml(guide, [])).toMatch(
        /<section class="sec" id="seguir">.*donde-buscar-trabajo-en-uruguay/s,
      )
  })

  test('la portada tiene texto visible sin JS y Organization con desambiguación', () => {
    const html = readFileSync(
      join(import.meta.dir, '../../../web/index.html'),
      'utf8',
    )
    const root = html.match(/<div id="root">([\s\S]*?)<\/div>\s*<script/)
    expect(root).not.toBeNull()
    const text = (root?.[1] ?? '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    expect(text.length).toBeGreaterThan(400)
    expect(text).toContain('JobIt Uruguay')
    expect(text).toContain('Trabajo sin experiencia')
    // Con JavaScript se ve el esqueleto; sin él, el texto queda visible.
    expect(root?.[1]).toContain('class="boot-text"')
    expect(html).toContain('html:not([data-js]) .boot,')
    expect(html).toContain('"@type": "Organization"')
    expect(html).toContain('"disambiguatingDescription"')
    expect(html).toContain('usejobit.com')
    expect(html).toContain('findjobit.com')

    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
    expect(title.length).toBeGreaterThanOrEqual(50)
    expect(title.length).toBeLessThanOrEqual(60)
    const description =
      html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ?? ''
    expect(description.length).toBeGreaterThanOrEqual(100)
    expect(description.length).toBeLessThanOrEqual(130)

    const ld = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
    )?.[1]
    expect(ld).toBeDefined()
    const graph = (
      JSON.parse(ld ?? '{}') as {
        '@graph'?: { '@type'?: string; logo?: string }[]
      }
    )['@graph']
    // SoftwareApplication sin reseñas no califica como rich result y Google lo marca error.
    expect(graph?.some((item) => item['@type'] === 'WebApplication')).toBe(
      false,
    )
    expect(graph?.find((item) => item['@type'] === 'Organization')?.logo).toBe(
      'https://jobs.wefaber.net/logo.png',
    )
  })
})
