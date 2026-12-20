import { describe, expect, test } from 'bun:test'
import { STYLESHEET } from './stylesheet.ts'

/**
 * Regresiones visuales de la ficha pública `/empleo/:id` (reportadas sobre
 * https://jobs.wefaber.net/empleo/66f3f46c1b3f). Son chequeos sobre el CSS
 * fuente y la hoja servida: no hace falta navegador para que el bug no vuelva.
 */
const readText = (rel: string): Promise<string> =>
  Bun.file(new URL(rel, import.meta.url)).text()

describe('isla de la ficha: utilidades y colisiones de clases', () => {
  test('las utilidades de Tailwind de la isla no van dentro de una capa', async () => {
    const css = await readText('../../../web/src/islands/job.css')
    const utilities = css.match(
      /@import\s+['"]tailwindcss\/utilities\.css['"][^;]*;/,
    )
    expect(utilities).not.toBeNull()
    expect(utilities?.[0]).not.toContain('layer(')
    expect(utilities?.[0]).toContain('source(none)')
  })

  test('la isla recupera el reset mínimo de preflight que esperan sus componentes', async () => {
    const css = await readText('../../../web/src/islands/job.css')
    expect(css).toContain(':where(#job-fit, .place-map, .place-commute) ul,')
    expect(css).toMatch(
      /:where\(#job-fit, \.place-map, \.place-commute\) svg\s*\{\s*display:\s*block;/,
    )
    expect(css).toContain(':where(#job-fit, .place-map, .place-commute) p,')
    expect(css).toMatch(
      /:where\(#job-fit, \.place-map, \.place-commute\) dd \{\s*margin:\s*0;/,
    )
  })

  test('las páginas de marca no definen un `.grid` global que pise la utilidad de la isla', async () => {
    const css = await readText('./css/brand.css')
    const bare = /(^|\n)\s*\.grid(?:\s*[,{.])|(^|\n)\s*(?:ol|ul)\.grid\s*[,{]/
    expect(bare.test(css)).toBe(false)
    expect(css).toContain('.brand-grid {')
    expect(css).toContain('ol.brand-grid,')
    // La hoja publicada tampoco trae la regla vieja.
    expect(/(^|\n)\.grid\s*\{/.test(STYLESHEET)).toBe(false)
  })
})

describe('aura: diálogos ocultos no cuentan como abiertos', () => {
  test('la regla que apaga el aura solo mira `aria-modal` visibles', async () => {
    const css = await readText('../../../web/src/theme.css')
    // Ninguna regla de apagado puede volver a mirar un `aria-modal` sin filtrar `hidden`.
    expect(css).not.toContain("html:has([aria-modal='true'])")
    const guarded = css.match(
      /html:has\(\[aria-modal='true'\]:not\(\[hidden\]\)\)/g,
    )
    expect(guarded?.length ?? 0).toBeGreaterThanOrEqual(4)
  })
})

describe('tarjetas de `.facts` en flujo vertical', () => {
  test('cierre y "Dónde se trabaja" van apiladas en una sola columna', async () => {
    const css = await readText('./css/job.css')
    const facts = css.match(/\.sheet\s+\.facts\s*\{([^}]*)\}/)
    expect(facts).not.toBeNull()
    expect(facts?.[1]).toMatch(
      /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*;/,
    )
    expect(facts?.[1]).not.toMatch(/auto-fit|repeat\(/)
    expect(facts?.[1]).toMatch(/align-items:\s*start\s*;/)
    expect(STYLESHEET).toMatch(
      /\.sheet\s+\.facts\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*;/,
    )
    expect(STYLESHEET).not.toMatch(/\.sheet\s+\.facts\s*\{[^}]*auto-fit/)
  })

  test('el mapa y el traslado ocupan el ancho de la tarjeta de lugar', async () => {
    const css = await readText('./css/job.css')
    expect(css).toMatch(
      /\.place-map,\s*\.place-commute\s*\{[^}]*grid-column:\s*1\s*\/\s*-1\s*;/,
    )
  })
})

describe('botones de `.keep` alineados', () => {
  test('los dos botones se alinean por arriba y no por línea base', async () => {
    const css = await readText('./css/job.css')
    const keep = css.match(/\.keep\s+\.btn\s*\{([^}]*)\}/)
    expect(keep).not.toBeNull()
    expect(keep?.[1]).toMatch(/vertical-align:\s*top\s*;/)
    expect(STYLESHEET).toMatch(
      /\.keep\s+\.btn\s*\{[^}]*vertical-align:\s*top\s*;/,
    )
  })
})
