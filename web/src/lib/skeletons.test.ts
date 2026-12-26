import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Los esqueletos de Suspense comparten el contenedor con el contenido real:
 * conservan su margen superior para no pegarse al borde del div mientras
 * carga, y los que ya viven en un envoltorio con margen no lo duplican.
 */

const src = join(import.meta.dir, '..')
const read = (file: string): string => readFileSync(join(src, file), 'utf8')

describe('esqueletos de carga', () => {
  test('JobListSkeleton recibe el margen de su vista', () => {
    const states = read('components/board/States.tsx')
    expect(states).toContain('export function JobListSkeleton({ className')
    expect(states).toContain('className={`space-y-3 ${className}`}')
  })

  test('cada fallback conserva el margen superior de su página', () => {
    const app = read('App.tsx')
    const pages: [string, string, string][] = [
      ['SettingsPage', 'components/settings/SettingsPage.tsx', 'mt-2'],
      ['SelfTest', 'components/test/SelfTest.tsx', 'mt-2'],
      ['ChangelogPage', 'components/changelog/ChangelogPage.tsx', 'mt-6'],
      ['SalaryPage', 'components/salary/SalaryPage.tsx', 'mt-6'],
      ['BusinessPage', 'components/business/BusinessPage.tsx', 'mt-6'],
      ['HelpPage', 'components/help/HelpPage.tsx', 'mt-6'],
      [
        'MyApplicationsPage',
        'components/postulaciones/MyApplicationsPage.tsx',
        'mt-6',
      ],
      ['SearchPanel', 'components/map/SearchPanel.tsx', 'mt-4'],
    ]
    for (const [page, file, margin] of pages) {
      expect(read(file)).toContain(`className="${margin}`)
      expect(app).toMatch(
        new RegExp(
          `<Suspense fallback=\\{<JobListSkeleton className="${margin}" />\\}>\\s*<${page}`,
        ),
      )
    }
  })

  test('Mercado ya está dentro de su envoltorio con margen', () => {
    const app = read('App.tsx')
    expect(app).toMatch(/isMarketView \? \(\s*<div className="mt-6">/)
    expect(app).toContain('<MarketSkeleton />')
    expect(read('components/market/MarketSkeleton.tsx')).toContain(
      'export function MarketPanelSkeleton()',
    )
  })
})
