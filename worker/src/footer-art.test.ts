import { describe, expect, test } from 'bun:test'
import {
  ART_H,
  ART_W,
  FALLBACK_WORDS,
  GLYPH_CAP,
  artWords,
  buildFooterArt,
  footerArtSvg,
} from './footer-art.ts'

const WORDS = artWords([
  'Auxiliar administrativo',
  'Cajero/a',
  'Desarrollador Backend',
  'Atención al cliente',
  'Atención al cliente',
  'Operario de depósito',
  'Cocinero',
  'Vendedor/a de campo',
  'Analista de datos',
  'Enfermero/a',
  'Chofer repartidor',
  'Recepcionista',
  'Ejecutivo comercial',
  'Docente de inglés',
])

describe('arte del pie', () => {
  test('el mismo seed y las mismas palabras dan el mismo SVG', () => {
    const one = footerArtSvg(
      buildFooterArt({ seed: '2026-12-13|2412', words: WORDS }),
    )
    const two = footerArtSvg(
      buildFooterArt({ seed: '2026-12-13|2412', words: WORDS }),
    )
    expect(one).toBe(two)
    const other = footerArtSvg(
      buildFooterArt({ seed: '2026-12-14|2412', words: WORDS }),
    )
    expect(other).not.toBe(one)
  })

  test('el orden de las palabras de entrada no cambia el dibujo', () => {
    const forward = artWords([
      'Cajero',
      'Cocinero',
      'Cajero',
      'Chofer repartidor',
    ])
    const backward = artWords([
      'Chofer repartidor',
      'Cajero',
      'Cocinero',
      'Cajero',
    ])
    expect(forward).toEqual(backward)
  })

  test('respeta el tope de glifos aunque haya muchas palabras', () => {
    const many = Array.from(
      { length: 200 },
      (_, index) => `PUESTO NÚMERO ${index}`,
    )
    const art = buildFooterArt({ seed: 'x', words: artWords(many, 200) })
    expect(art.glyphs).toBeLessThanOrEqual(GLYPH_CAP)
    expect(art.glyphs).toBeGreaterThan(200)
  })

  test('el texto del SVG sale limpio: mayúsculas, sin marcas y escapado', () => {
    const words = artWords([
      '<script>alert(1)</script>',
      'a & b <c>',
      'Soporte técnico',
    ])
    for (const word of words) expect(word).toMatch(/^[A-ZÁÉÍÓÚÜÑ0-9 /&+.-]+$/)
    const svg = footerArtSvg(buildFooterArt({ seed: 's', words }))
    expect(svg).not.toContain('<script')
    expect(svg).toContain('aria-hidden="true"')
    expect(svg).toContain(`viewBox="0 0 ${ART_W} ${ART_H}"`)
  })

  test('sin ofertas cae al vocabulario de respaldo', () => {
    expect(artWords([])).toEqual(FALLBACK_WORDS.slice(0, 12))
    const art = buildFooterArt({ seed: 's', words: artWords([]) })
    expect(art.rays.length).toBeGreaterThan(10)
  })

  test('rayos rectos y ondulados, con dispersos y fichas', () => {
    const art = buildFooterArt({ seed: '2026-12-13|2412', words: WORDS })
    expect(art.rays.some((ray) => ray.path)).toBe(true)
    expect(art.rays.some((ray) => !ray.path)).toBe(true)
    expect(art.scatter.length).toBeGreaterThan(0)
    expect(art.tiles.length).toBeGreaterThan(0)
  })

  test('se arma rápido', () => {
    const start = performance.now()
    for (let index = 0; index < 20; index += 1) {
      footerArtSvg(buildFooterArt({ seed: `s${index}`, words: WORDS }))
    }
    expect((performance.now() - start) / 20).toBeLessThan(15)
  })
})
