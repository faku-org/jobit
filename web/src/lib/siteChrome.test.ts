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
    expect(read('empresas/PanelHeader.tsx')).toContain('surface-glass')
    expect(read('empresas/PanelHeader.tsx')).toContain('sticky')
  })
})
