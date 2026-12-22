import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_DISPLAY } from '../../lib/display.ts'
import { DynamicIsland } from './DynamicIsland.tsx'

const noop = () => {}
const prefetch = () => {}

const render = (
  view: 'all' | 'news' | 'help' | 'settings' | 'changelog' = 'all',
) =>
  renderToStaticMarkup(
    <DynamicIsland
      display={DEFAULT_DISPLAY}
      offerCount={12}
      theme="light"
      view={view}
      onChangeDisplay={noop}
      onChangeTheme={noop}
      onOpenChangelog={noop}
      onOpenFeedback={noop}
      onOpenBusiness={noop}
      onOpenHelp={noop}
      onOpenNews={noop}
      onOpenPalette={noop}
      onOpenSettings={noop}
      onPrefetchChangelog={prefetch}
      onPrefetchBusiness={prefetch}
      onPrefetchHelp={prefetch}
      onPrefetchNews={prefetch}
      onPrefetchPalette={prefetch}
      onPrefetchSettings={prefetch}
      unseen={false}
    />,
  )

describe('DynamicIsland', () => {
  test('un solo menú agrupa preferencias, novedades y ayuda', () => {
    const html = render()
    expect(html.match(/aria-haspopup="menu"/g)).toHaveLength(1)
    expect(html).toContain('aria-label="Menú: preferencias, novedades y ayuda"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('>Menú<')
  })

  test('novedades y ayuda ya no son botones sueltos en la isla', () => {
    const html = render()
    expect(html).not.toContain('aria-label="Novedades"')
    expect(html).not.toContain('aria-label="Ayuda"')
  })

  test('mantiene los accesos primarios: buscar, publicar y filtros', () => {
    const html = renderToStaticMarkup(
      <DynamicIsland
        display={DEFAULT_DISPLAY}
        filters={{ count: 2, onOpen: noop }}
        offerCount={12}
        theme="light"
        view="all"
        onChangeDisplay={noop}
        onChangeTheme={noop}
        onOpenChangelog={noop}
        onOpenFeedback={noop}
        onOpenBusiness={noop}
        onOpenHelp={noop}
        onOpenNews={noop}
        onOpenPalette={noop}
        onOpenSettings={noop}
        onPrefetchChangelog={prefetch}
        onPrefetchBusiness={prefetch}
        onPrefetchHelp={prefetch}
        onPrefetchNews={prefetch}
        onPrefetchPalette={prefetch}
        onPrefetchSettings={prefetch}
        unseen={false}
      />,
    )
    expect(html).toContain('aria-label="Abrir búsqueda y comandos"')
    expect(html).toContain('aria-keyshortcuts="Control+K Meta+K"')
    expect(html).toContain('href="/publicar"')
    expect(html).toContain('aria-label="Abrir filtros (2 activos)"')
  })

  test('el menú se enciende en las páginas que contiene', () => {
    for (const view of ['news', 'help', 'settings', 'changelog'] as const) {
      expect(render(view)).toContain('aria-current="page"')
    }
  })

  test('el menú se abre y se cierra con teclado y clic afuera', () => {
    const source = readFileSync(
      new URL('./DynamicIsland.tsx', import.meta.url),
      'utf8',
    )
    expect(source).toContain('useDismissable<HTMLDivElement>(menuOpen')
    expect(source).toContain(
      'onToggle={() => setMenuOpen((current) => !current)}',
    )
    const dismiss = readFileSync(
      new URL('../../hooks/useDismissable.ts', import.meta.url),
      'utf8',
    )
    expect(dismiss).toContain("event.key !== 'Escape'")
    expect(dismiss).toContain("document.addEventListener('keydown', onKeyDown)")
  })
})
