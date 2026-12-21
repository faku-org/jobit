import { afterEach, describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { DeviceSync } from '../../hooks/useDeviceSync.ts'
import {
  DEFAULT_PRIVACY,
  privacyOf,
  withCategory,
  withZdr,
} from '../../lib/privacy.ts'
import { EMPTY_PROFILE } from '../../lib/profile.ts'
import { DeviceSyncSection } from './DeviceSyncSection.tsx'

const open = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)
const noop = () => Promise.resolve()

const base: DeviceSync = {
  linked: false,
  blocked: false,
  busy: false,
  error: '',
  pairing: null,
  notice: '',
  startPairing: noop,
  cancelPairing: noop,
  claim: () => Promise.resolve(true),
  unlink: noop,
}

const render = (sync: DeviceSync, privacy = open) => {
  Object.assign(globalThis, {
    window: { location: { origin: 'https://jobit.example', hash: '' } },
  })
  return renderToStaticMarkup(
    <DeviceSyncSection privacy={privacy} sync={sync} />,
  )
}

describe('DeviceSyncSection', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window
  })

  test('sin enlace: ofrece mostrar el código y tipear uno', () => {
    const html = render(base)
    expect(html).toContain('Mostrar código y QR')
    expect(html).toContain('Vincular')
    expect(html).not.toContain('Desenlazar')
    /* El botón de Vincular no se deshabilita por estar vacío: valida al
       intentar y enfoca el campo. */
    expect(html.match(/disabled=""/g)).toBeNull()
  })

  test('con un código a la vista: QR, código con guion y cuenta regresiva', () => {
    const html = render({
      ...base,
      linked: true,
      pairing: { code: 'ABCD2345', expiresAt: Date.now() + 120_000 },
    })
    expect(html).toContain('<svg')
    expect(html).toContain('ABCD-2345')
    expect(html).toContain('Vence en')
    expect(html).toContain('Desenlazar este navegador')
  })

  test('con ZDR: bloqueado, sin acciones de red y diciéndolo', () => {
    const html = render({ ...base, blocked: true }, withZdr(open, true))
    expect(html).toContain('modo privado total')
    /* Mostrar, el campo y Vincular: nada se puede tocar. */
    expect(html.match(/disabled=""/g)).toHaveLength(3)
  })

  test('con sync apagado dice que está en Privacidad', () => {
    const html = render(
      { ...base, blocked: true },
      withCategory(open, 'sync', false),
    )
    expect(html).toContain('apagada en Privacidad')
  })

  test('vinculado y bloqueado: aclara que no se toca la copia del servidor', () => {
    const html = render(
      { ...base, linked: true, blocked: true },
      withZdr(open, true),
    )
    expect(html).toContain('en pausa')
    expect(html).toContain('no se toca')
  })

  test('centered: el QR y su código van centrados; sin la opción, como siempre', () => {
    Object.assign(globalThis, {
      window: { location: { origin: 'https://jobit.example', hash: '' } },
    })
    const sync = {
      ...base,
      pairing: { code: 'ABCD2345', expiresAt: Date.now() + 120_000 },
    }
    const centered = renderToStaticMarkup(
      <DeviceSyncSection centered privacy={open} sync={sync} />,
    )
    expect(centered).toContain('data-centered="true"')
    expect(centered).toContain('mx-auto')
    expect(centered).toContain('text-center')
    const plain = renderToStaticMarkup(
      <DeviceSyncSection privacy={open} sync={sync} />,
    )
    expect(plain).not.toContain('data-centered')
    expect(plain).not.toContain('mx-auto')
    expect(plain).not.toContain('text-center')
  })
})
