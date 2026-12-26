import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { directLinks, SAMPLE_JOB_ID } from './directLinks.ts'

const hrefs = (jobId?: string): string[] =>
  directLinks(jobId).flatMap((group) => group.links.map((link) => link.href))

describe('directLinks', () => {
  test('la primera es la ficha directa con una oferta real', () => {
    const groups = directLinks()
    const primary = groups[0]?.links[0]
    expect(SAMPLE_JOB_ID).toBe('66f3f46c1b3f')
    expect(primary?.href).toBe(`/empleo/${SAMPLE_JOB_ID}`)
    expect(primary?.label).toContain('Oferta directa')
  })

  test('lista los listados y las páginas de marca que existen', () => {
    const all = hrefs()
    for (const expected of [
      '/puesto/vendedor',
      '/rubro/ventas',
      '/departamento/Montevideo',
      '/mercado',
      '/empresas',
      '/publicar',
      '/design',
      '/press',
      '/investors',
      '/contacto',
    ]) {
      expect(all).toContain(expected)
    }
    expect(new Set(all).size).toBe(all.length)
  })

  test('acepta otro id, lo codifica y cae al de ejemplo si viene vacío', () => {
    expect(hrefs('otra-oferta')).toContain('/empleo/otra-oferta')
    expect(hrefs('a/b')).toContain('/empleo/a%2Fb')
    expect(directLinks('  ')[0]?.links[0]?.href).toBe(
      `/empleo/${SAMPLE_JOB_ID}`,
    )
  })
})

describe('solo existe en desarrollo', () => {
  const main = readFileSync(join(import.meta.dir, '..', 'main.tsx'), 'utf8')

  test('el overlay se importa detrás de import.meta.env.DEV', () => {
    expect(main).toMatch(
      /const DevDirectLinks = import\.meta\.env\.DEV\s*\?\s*lazy\(/,
    )
    expect(main).toContain("import('./components/dev/DirectLinksOverlay.tsx')")
  })
})
