import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Sin vidrio esmerilado (DESIGN.md, "Sombras y radios"): ningún componente
 * desenfoca lo que pasa detrás con `backdrop-blur`, las superficies flotantes
 * van sólidas y la ficha scrollea sin barra visible pero con el final del
 * contenido siempre por encima de la pastilla de postular.
 */

const src = join(import.meta.dir, '..')

const read = (file: string): string => readFileSync(join(src, file), 'utf8')

const tsxFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return tsxFiles(path)
    return entry.name.endsWith('.tsx') ? [path] : []
  })

describe('sin blur de fondo', () => {
  test('ningún componente usa backdrop-blur', () => {
    const offenders = tsxFiles(join(src, 'components'))
      .filter((file) => readFileSync(file, 'utf8').includes('backdrop-blur'))
      .map((file) => file.slice(src.length + 1))
    expect(offenders).toEqual([])
  })

  test('ningún CSS de la app declara backdrop-filter', () => {
    for (const file of ['theme.css', 'index.css', 'legal.css']) {
      expect(read(file)).not.toMatch(/backdrop-filter\s*:/)
    }
    expect(read('islands/job.css')).not.toMatch(/backdrop-filter\s*:/)
  })

  test('las pastillas flotantes y la barra del teléfono van sólidas', () => {
    for (const file of [
      'components/board/MobileTabBar.tsx',
      'components/board/DynamicIsland.tsx',
      'components/job/SendBar.tsx',
      'components/job/JobOfferPage.tsx',
    ]) {
      const source = read(file)
      expect(source).not.toContain('bg-surface/80')
      expect(source).not.toContain('bg-surface/90')
    }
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
