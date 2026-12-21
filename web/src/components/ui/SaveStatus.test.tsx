import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { SaveState } from '../../lib/useAutosave.ts'
import { SaveStatus } from './SaveStatus.tsx'

const render = (state: SaveState) =>
  renderToStaticMarkup(<SaveStatus onRetry={() => {}} state={state} />)

describe('SaveStatus', () => {
  test('no ocupa lugar hasta que hay algo que decir', () => {
    expect(render('idle')).toBe('')
  })

  test('cada estado dice qué pasa, en una región que se anuncia sola', () => {
    const saving = render('saving')
    expect(saving).toContain('Guardando…')
    expect(saving).toContain('role="status"')
    expect(saving).toContain('aria-live="polite"')

    expect(render('saved')).toContain('Guardado.')
    expect(render('pending')).toContain('Sin conexión.')
  })

  test('el error se puede reintentar con un botón de verdad', () => {
    const html = render('error')
    expect(html).toContain('No se pudo guardar.')
    expect(html).toContain('Reintentar')
    expect(html).toContain('type="button"')
  })
})
