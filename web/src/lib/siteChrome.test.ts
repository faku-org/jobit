import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * La cabecera y el pie compartidos (app, panel de empresa y páginas del
 * servidor) navegan con rutas relativas: en local, ningún href puede saltar
 * al dominio de producción. Lo absoluto queda para canonical, og:, sitemap,
 * JSON-LD, correos y la URL del MCP que se copia para agentes externos.
 */

const src = join(import.meta.dir, '..')
const read = (file: string): string => readFileSync(join(src, file), 'utf8')

const CHROME = [
  'components/page/BrandLockup.tsx',
  'components/page/SiteFooter.tsx',
  'components/page/FooterArt.tsx',
  'components/page/island-chrome.ts',
  'empresas/PanelHeader.tsx',
]

describe('cabecera y pie compartidos', () => {
  test('ningún componente del cromo enlaza al dominio de producción', () => {
    for (const file of CHROME) {
      expect(read(file)).not.toContain('jobs.wefaber.net')
      expect(read(file)).not.toContain('PUBLIC_ORIGIN')
    }
  })

  test('la app y el panel usan el mismo pie, y el panel la misma cabecera', () => {
    expect(read('App.tsx')).toContain('<SiteFooter')
    expect(read('empresas/Dashboard.tsx')).toContain('<SiteFooter')
    expect(read('empresas/Dashboard.tsx')).toContain('<PanelHeader')
    expect(read('empresas/Panel.tsx')).toContain('<PanelHeader')
    expect(read('empresas/PanelHeader.tsx')).toContain('sticky')
  })

  test('la isla del tablero y el panel comparten un solo marco', () => {
    expect(read('components/page/island-chrome.ts')).toContain('surface-glass')
    for (const file of [
      'components/board/DynamicIsland.tsx',
      'empresas/PanelHeader.tsx',
    ]) {
      expect(read(file)).toContain('ISLAND_SHELL')
    }
  })

  test('el pie usa el arte y todas las pantallas el mismo cascarón de alto mínimo', () => {
    expect(read('components/page/SiteFooter.tsx')).toContain('<FooterArt')
    for (const file of [
      'App.tsx',
      'empresas/Dashboard.tsx',
      'empresas/Panel.tsx',
    ]) {
      expect(read(file)).toContain('app-shell')
    }
    expect(read('index.css')).toMatch(/\.app-shell \{[^}]*min-height: 100dvh/)
  })

  test('el contenido ocupa al menos una pantalla y el pie queda debajo', () => {
    const css = read('index.css')
    expect(css).toMatch(/html,\s*body,\s*#root \{[^}]*min-height: 100dvh/)
    expect(css).toMatch(/\.app-shell > main \{[^}]*min-height: 100dvh/)
  })
})
