import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Vidrio esmerilado solo por la vía compartida (DESIGN.md, "Sombras y
 * radios"; receta de la casa): ningún componente desenfoca por su cuenta con
 * `backdrop-blur`; el blur vive únicamente en las utilidades `surface-glass`
 * y `backdrop-glass` de `index.css`, con sus fallbacks sólidos (sin soporte,
 * transparencia reducida, colores forzados). Los scrims quedan sólidos. Y la
 * ficha scrollea sin barra visible pero con el final del contenido siempre
 * por encima de la pastilla de postular.
 */

const src = join(import.meta.dir, '..')

const read = (file: string): string => readFileSync(join(src, file), 'utf8')

const tsxFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return tsxFiles(path)
    return entry.name.endsWith('.tsx') ? [path] : []
  })

describe('el vidrio va solo por la utilidad compartida', () => {
  test('ningún componente usa backdrop-blur por su cuenta', () => {
    const offenders = tsxFiles(join(src, 'components'))
      .filter((file) => readFileSync(file, 'utf8').includes('backdrop-blur'))
      .map((file) => file.slice(src.length + 1))
    expect(offenders).toEqual([])
  })

  test('index.css concentra el blur en las utilidades, con fallbacks', () => {
    const css = read('index.css')
    expect(css).toContain('@utility surface-glass')
    // Tinte de token al 80%: nunca se baja por estética.
    expect(css).toContain('var(--glass-tint, var(--color-surface)) 80%')
    expect(css).toContain('@utility backdrop-glass')
    // Sin soporte, transparencia reducida y colores forzados: sólido.
    expect(css).toContain('@supports not')
    expect(css).toContain('@media (prefers-reduced-transparency: reduce)')
    expect(css).toContain('@media (forced-colors: active)')
    for (const file of ['theme.css', 'legal.css']) {
      expect(read(file)).not.toMatch(/backdrop-filter\s*:/)
    }
    expect(read('islands/job.css')).not.toMatch(/backdrop-filter\s*:/)
  })

  test('las superficies flotantes usan surface-glass, no clases sueltas', () => {
    for (const file of [
      'components/board/MobileTabBar.tsx',
      'components/board/DynamicIsland.tsx',
      'components/job/SendBar.tsx',
      'components/job/JobOfferPage.tsx',
    ]) {
      const source = read(file)
      expect(source).toContain('surface-glass')
      expect(source).not.toContain('bg-surface/80')
      expect(source).not.toContain('bg-surface/90')
    }
    // El velo bajo la barra del teléfono va por backdrop-glass.
    expect(read('components/board/MobileTabBar.tsx')).toContain(
      'backdrop-glass',
    )
  })

  test('los scrims de los modales quedan sólidos, sin blur', () => {
    const offenders = tsxFiles(join(src, 'components')).filter((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .some(
          (line) => line.includes('var(--scrim)') && line.includes('backdrop'),
        ),
    )
    expect(offenders).toEqual([])
  })

  test('la ficha pública desenfoca en capas, también con fallbacks', () => {
    const css = readFileSync(
      join(src, '..', '..', 'api/src/pages/css/job.css'),
      'utf8',
    )
    expect(css).toMatch(/backdrop-filter:\s*blur\(16px\)/)
    expect(css).toContain('@supports not')
    expect(css).toContain('@media (prefers-reduced-transparency: reduce)')
    expect(css).toContain('@media (forced-colors: active)')
  })
})

describe('la ficha scrollea sin barra y sin tapar el final', () => {
  test('index.css define la utilidad que oculta el scrollbar', () => {
    const css = read('index.css')
    expect(css).toContain('@utility no-scrollbar')
    expect(css).toContain('scrollbar-width: none')
    expect(css).toContain('&::-webkit-scrollbar')
  })

  test('la oferta y el armado aplican no-scrollbar a sus áreas de scroll', () => {
    expect(read('components/job/JobOfferPage.tsx')).toContain('no-scrollbar')
    const compose = read('components/job/ApplyMessage.tsx')
    // El contenedor de abajo del lg y cada sección desde el lg.
    expect(compose.match(/no-scrollbar/g)?.length).toBe(3)
  })

  test('el relleno inferior suma la pastilla, su borde y el safe-area', () => {
    for (const file of [
      'components/job/JobOfferPage.tsx',
      'components/job/ApplyMessage.tsx',
    ]) {
      const source = read(file)
      expect(source).toContain('var(--apply-pill,5rem)+1.5rem')
      expect(source).toContain('env(safe-area-inset-bottom)')
      expect(source).toContain('sm:pb-[calc(var(--apply-pill,5rem)+1.75rem)]')
    }
    // En el armado el relleno va en el contenido interno de cada panel.
    expect(
      read('components/job/ApplyMessage.tsx').match(/pillPadding/g)?.length,
    ).toBe(3)
  })
})
