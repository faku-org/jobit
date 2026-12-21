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

describe('aura: el borde se diluye al entrar y vuelve con glow al salir', () => {
  test('anillo y cometa se cruzan con transiciones, sin saltar entre gradientes', async () => {
    const css = await readText('../../../web/src/theme.css')
    // `--aura-rest` y `--aura-glow` están registradas: sin eso no transicionan.
    expect(css).toMatch(/@property --aura-rest\s*\{[^}]*<number>/)
    expect(css).toMatch(/@property --aura-glow\s*\{[^}]*<number>/)
    // Ya no se cambia de gradiente en hover: se pintan las dos capas y se reparte la opacidad.
    expect(css).not.toContain('--aura-gradient:')
    expect(css).toMatch(/--aura-rest:\s*0;[^}]*--aura-glow:\s*1;/)
    // Entrada corta en el estado activo; salida larga en el de reposo.
    expect(css).toMatch(/transition:\s*--aura-rest 260ms ease-out/)
    expect(css).toMatch(/transition:\s*--aura-rest 640ms ease-out/)
  })

  test('con movimiento reducido el anillo queda entero y sin transición', async () => {
    const css = await readText('../../../web/src/theme.css')
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion'))
    expect(reduced).toMatch(
      /--aura-rest:\s*1;[^}]*--aura-glow:\s*0;[^}]*transition:\s*none/,
    )
    expect(css).toMatch(
      /\[data-motion='reduce'\] \.aura-edge:focus-within::after\s*\{[^}]*--aura-rest:\s*1/,
    )
  })
})

describe('tarjetas de `.facts` sin estirarse', () => {
  test('cada tarjeta mide su contenido y no copia el alto de la de al lado', async () => {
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

describe('ficha: tilde visible y aviso de apertura sin caja anidada', () => {
  test('el tick usa un check grande y grueso, no el trazo fino de 12 px', async () => {
    const css = await readText('./css/job.css')
    const tick = css.match(/ul\.checks \.tick\s*\{([^}]*)\}/)
    expect(tick).not.toBeNull()
    expect(tick?.[1]).toMatch(/width:\s*1\.35rem;/)
    expect(tick?.[1]).toMatch(/height:\s*1\.35rem;/)
    expect(tick?.[1]).toMatch(/background:\s*var\(--panel\);/)
    expect(tick?.[1]).toMatch(/color:\s*var\(--onpanel\);/)
    const check = await readText('./icons.ts')
    expect(check).toContain('check: \'<path d="M20 6 9 17l-5-5"/>\'')
    expect(check).toContain('stroke-width="${strokeWidth}"')
    const text = await readText('./job-text.ts')
    expect(text).toContain("icon('check', 16, 3)")
  })

  test('el aviso de apertura va plano dentro de .apply, sin borde ni caja propios', async () => {
    const css = await readText('./css/job.css')
    const opens = css.match(/\.apply \.apply-opens\s*\{([^}]*)\}/)
    expect(opens).not.toBeNull()
    expect(opens?.[1]).not.toMatch(/\bborder(?:-color|-width|-style)?\s*:/)
    expect(opens?.[1]).not.toMatch(/\bbackground(?:-color)?\s*:/)
    expect(opens?.[1]).not.toMatch(/box-shadow\s*:/)
    expect(STYLESHEET).not.toContain(".apply .btn[aria-disabled='true']")
    // El CTA habilitado conserva la caja del botón y .apply sigue siendo el único contenedor.
    expect(STYLESHEET).toMatch(/\.apply \.btn\s*\{[^}]*flex:\s*1 1 9rem;/)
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
