import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_DISPLAY } from '../../lib/display.ts'
import type { InstallPrompt } from '../../hooks/useInstallPrompt.ts'
import { PreferencesButton, PreferencesPopover } from './PreferencesMenu.tsx'

const noop = () => {}
const prefetch = () => {}

const install: InstallPrompt = {
  canInstall: true,
  installed: false,
  ios: false,
  install: () => Promise.resolve('accepted'),
}

const render = (open = true) =>
  renderToStaticMarkup(
    <PreferencesPopover
      display={DEFAULT_DISPLAY}
      install={install}
      open={open}
      theme="light"
      unseen={false}
      onChangeDisplay={noop}
      onChangeTheme={noop}
      onClose={noop}
      onOpenChangelog={noop}
      onOpenFeedback={noop}
      onOpenBusiness={noop}
      onOpenHelp={noop}
      onOpenNews={noop}
      onOpenSettings={noop}
      onPrefetchChangelog={prefetch}
      onPrefetchBusiness={prefetch}
      onPrefetchHelp={prefetch}
      onPrefetchNews={prefetch}
      onPrefetchSettings={prefetch}
    />,
  )

describe('PreferencesMenu', () => {
  test('el botón anuncia que abre un menú y su alcance', () => {
    const html = renderToStaticMarkup(
      <PreferencesButton
        active={false}
        open={false}
        unseen={false}
        onPrefetch={prefetch}
        onToggle={noop}
      />,
    )
    expect(html).toContain('type="button"')
    expect(html).toContain('aria-haspopup="menu"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-label="Menú: preferencias, novedades y ayuda"')
  })

  test('agrupa preferencias, páginas y más con roles accesibles', () => {
    const html = render()
    expect(html).toContain('role="menu"')
    expect(html).toContain('aria-label="Menú"')
    expect(html).toContain('role="group"')
    for (const label of ['Tema', 'Idioma', 'Páginas', 'Más']) {
      expect(html).toContain(`aria-label="${label}"`)
    }
  })

  test('conserva todos los accesos: configuración, novedades, emprendedores, ayuda, changelog, feedback e instalar', () => {
    const html = render()
    for (const label of [
      'Configuración',
      'Novedades',
      'Emprendedores',
      'Ayuda',
      'Novedades de JobIt',
      'Enviar feedback',
      'Instalar JobIt',
    ]) {
      expect(html).toContain(label)
    }
    expect(html).toContain('Claro')
    expect(html).toContain('Oscuro')
    expect(html).toContain('Sistema')
    expect(html).toContain('Español')
    expect(html).toContain('English')
    expect(html).toContain('Português')
  })

  test('cada acción es un botón nativo para llegar con Tab y activar con Enter', () => {
    const html = render()
    const items = html.match(/role="menuitem"/g) ?? []
    expect(items).toHaveLength(7)
    expect(html.match(/type="button"/g)?.length).toBeGreaterThanOrEqual(12)
    expect(html).not.toMatch(/<a [^>]*role="menuitem"/)
  })

  test('cerrado no deja el menú en el DOM', () => {
    expect(render(false)).toBe('')
  })
})
