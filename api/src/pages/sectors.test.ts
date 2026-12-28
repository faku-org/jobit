import {
  SECTORS,
  companiesNow,
  isIndexableSector,
  sectorBySlug,
} from '@jobit/worker/business-sectors'
import { describe, expect, test } from 'bun:test'
import type { Job } from '../types.ts'
import { sectorPageHtml, sectorTitle } from './sectors.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const sector = (slug: string) => {
  const found = sectorBySlug(slug)
  if (!found) throw new Error(`no existe el sector ${slug}`)
  return found
}

const job = (id: string): Job =>
  ({
    id,
    title: 'Vendedor',
    category: 'ventas',
    department: 'Montevideo',
    salary: null,
  }) as unknown as Job

const FORMAT = new Intl.NumberFormat('es-UY')

describe('/emprender/<sector>', () => {
  test('cada sector muestra sus números y la fuente', () => {
    for (const entry of SECTORS) {
      const html = sectorPageHtml(entry, [])
      expect(html.match(/<h1/g), entry.slug).toHaveLength(1)
      expect(html).toContain(FORMAT.format(companiesNow(entry)))
      expect(html).toContain(FORMAT.format(entry.people))
      expect(html).toContain('4.1.1.xls')
      expect(html).toContain(
        `rel="canonical" href="https://jobs.test/emprender/${entry.slug}"`,
      )
      expect(html).toContain('"@type":"BreadcrumbList"')
      expect(sectorTitle(entry).length, entry.slug).toBeLessThanOrEqual(70)
    }
  })

  test('sin datos suficientes responde con noindex', () => {
    for (const entry of SECTORS)
      expect(
        sectorPageHtml(entry, []).includes('content="noindex, follow"'),
        entry.slug,
      ).toBe(!isIndexableSector(entry))
  })

  test('las actividades que no entran se suman en una fila', () => {
    const html = sectorPageHtml(sector('industria'), [])
    expect(html).toContain('Otras 12 actividades')
    expect(html).not.toContain('Tabaco')
    expect(sectorPageHtml(sector('comercio'), [])).not.toContain('Otras ')
  })

  test('las ofertas van desde tres y dichas como de JobIt', () => {
    const comercio = sector('comercio')
    expect(sectorPageHtml(comercio, [job('1'), job('2')])).not.toContain(
      'id="contratar"',
    )
    const html = sectorPageHtml(comercio, [job('1'), job('2'), job('3')])
    expect(html).toContain('id="contratar"')
    expect(html).toContain('no el mismo recorte que usa el INE')
    expect(html).toContain('href="/departamento/Montevideo"')
    expect(html).toContain('muy pocas dicen cuánto pagan')
  })
})
