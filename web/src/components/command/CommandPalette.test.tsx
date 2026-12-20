import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { CommandPalette } from './CommandPalette.tsx'

const render = (): string =>
  renderToStaticMarkup(
    <CommandPalette
      onClose={() => {}}
      onNavigate={() => {}}
      onOpenJob={() => {}}
      onReplayOnboarding={() => {}}
    />,
  )

describe('CommandPalette', () => {
  test('es un diálogo modal con combobox y listbox accesibles', () => {
    const html = render()
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('aria-labelledby="command-palette-title"')
    expect(html).toContain('id="command-palette-title"')
    expect(html).toContain('Buscar ofertas o ir a…')
    expect(html).toContain('role="combobox"')
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('aria-controls="command-palette-listbox"')
    expect(html).toContain('role="listbox"')
    expect(html).toContain('aria-label="Buscar ofertas o comandos"')
  })

  test('lista comandos agrupados, con Ether y el onboarding', () => {
    const html = render()
    expect(html).toContain('Ir a')
    expect(html).toContain('Acciones')
    expect(html).toContain('Configuración')
    expect(html).toContain('Ofertas')
    expect(html).toContain('Guardadas')
    expect(html).toContain('Mis postulaciones')
    expect(html).toContain('Preguntale a Ether')
    expect(html).toContain('Premium')
    expect(html).toContain('Volver a ver el onboarding')
    expect(html).toContain('Privacidad y borrado')
    expect(html).toContain('Fuentes de ofertas')
    expect(html).toContain('Autoconocimiento')
    /* Sin servicios encendidos no aparece su comando. */
    expect(html).not.toContain('>Servicios<')
  })

  test('reutiliza el velo y el panel de los diálogos de la app', () => {
    const html = render()
    expect(html).toContain('bg-[var(--scrim)]')
    expect(html).toContain('border-sky/50')
    expect(html).toContain('bg-surface')
    expect(html).toContain('shadow-[var(--shadow-panel)]')
    expect(html).toContain('sm:max-w-xl')
    expect(html).toContain('max-sm:h-[calc(100dvh-env(safe-area-inset-top))]')
    expect(html).toContain('z-70')
  })

  test('muestra las ayudas de teclado en escritorio', () => {
    const html = render()
    expect(html).toContain('Navegar')
    expect(html).toContain('Elegir')
    expect(html).toContain('Cerrar')
    expect(html).toContain('Esc')
    expect(html).toContain('↑')
    expect(html).toContain('↓')
  })

  test('no persiste búsquedas ni conversación en el navegador', () => {
    const source = readFileSync(
      new URL('./CommandPalette.tsx', import.meta.url),
      'utf8',
    )
    expect(source).not.toContain('localStorage')
    expect(source).not.toContain('sessionStorage')
    expect(source).not.toContain('dangerouslySetInnerHTML')
    expect(source).toContain("document.addEventListener('keydown', onKeyDown)")
    expect(source).toContain("event.key === 'Escape'")
    expect(source).toContain("document.body.style.overflow = 'hidden'")
    expect(source).toContain('returnFocusRef.current?.current')
  })
})
