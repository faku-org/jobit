import { describe, expect, test } from 'bun:test'
import { type VisibilityInput, panelVisibility } from './visibility.ts'

const base: VisibilityInput = {
  status: 'approved',
  totp_enabled: true,
  website: '',
  website_verification: null,
  public_visible: true,
}

const verification = (verified: boolean) => ({
  host: 'acme.uy',
  record_name: '_jobit.acme.uy',
  record_value: 'x',
  verified,
  checked_at: '',
})

describe('estado de visibilidad del panel', () => {
  test('aprobada, con segundo paso y sin sitio: visible', () => {
    expect(panelVisibility(base)).toBe('visible')
  })

  test('con sitio verificado: visible; sin verificar: falta el dominio', () => {
    expect(
      panelVisibility({
        ...base,
        website: 'https://acme.uy',
        website_verification: verification(true),
      }),
    ).toBe('visible')
    expect(
      panelVisibility({
        ...base,
        website: 'https://acme.uy',
        website_verification: verification(false),
      }),
    ).toBe('domain')
    expect(panelVisibility({ ...base, website: 'https://acme.uy' })).toBe(
      'domain',
    )
  })

  test('sin segundo paso: falta el 2FA, aunque el dominio también falte', () => {
    expect(panelVisibility({ ...base, totp_enabled: false })).toBe('totp')
    expect(
      panelVisibility({
        ...base,
        totp_enabled: false,
        website: 'https://acme.uy',
      }),
    ).toBe('totp')
  })

  test('pendiente y suspendida mandan sobre lo demás', () => {
    expect(
      panelVisibility({ ...base, status: 'pending', totp_enabled: false }),
    ).toBe('pending')
    expect(panelVisibility({ ...base, status: 'suspended' })).toBe('suspended')
  })

  test('si la API dice que no es pública y no hay otra causa, cuenta como el segundo paso', () => {
    expect(panelVisibility({ ...base, public_visible: false })).toBe('totp')
  })
})
