import { describe, expect, test } from 'bun:test'
import { countryName, deviceTitle, sortDevices } from './devices.ts'
import type { Device } from './session.ts'

const device = (overrides: Partial<Device>): Device => ({
  id: 'a'.repeat(16),
  browser: 'Chrome',
  os: 'Windows',
  country: 'UY',
  label: '',
  created_at: '2026-12-01T10:00:00.000Z',
  last_seen: '2026-12-01T10:00:00.000Z',
  current: false,
  ...overrides,
})

const ids = (list: Device[]): string[] => list.map((entry) => entry.id)

describe('deviceTitle', () => {
  test('el nombre a mano gana al navegador', () => {
    expect(deviceTitle(device({ label: 'Mi celu' }))).toBe('Mi celu')
  })

  test('sin nombre sale navegador y sistema, y sin datos queda vacío', () => {
    expect(deviceTitle(device({ browser: 'Safari', os: 'iPhone' }))).toBe(
      'Safari · iPhone',
    )
    expect(deviceTitle(device({ browser: '', os: '' }))).toBe('')
  })
})

describe('sortDevices', () => {
  const one = device({
    id: 'one',
    browser: 'Firefox',
    country: 'UY',
    last_seen: '2026-12-03T00:00:00.000Z',
    created_at: '2026-11-01T00:00:00.000Z',
    label: 'Zeta',
  })
  const two = device({
    id: 'two',
    browser: 'Chrome',
    country: 'AR',
    last_seen: '2026-12-05T00:00:00.000Z',
    created_at: '2026-10-01T00:00:00.000Z',
    label: 'Alfa',
  })
  const three = device({
    id: 'three',
    browser: '',
    country: '',
    last_seen: '2026-12-01T00:00:00.000Z',
    created_at: '2026-12-02T00:00:00.000Z',
    label: '',
  })
  const all = [one, two, three]

  test('por último uso y por inicio, lo más reciente primero', () => {
    expect(ids(sortDevices(all, 'lastSeen', 'es'))).toEqual([
      'two',
      'one',
      'three',
    ])
    expect(ids(sortDevices(all, 'created', 'es'))).toEqual([
      'three',
      'one',
      'two',
    ])
  })

  test('por nombre y por navegador, de la A a la Z y lo vacío al final', () => {
    expect(ids(sortDevices(all, 'name', 'es'))).toEqual(['two', 'one', 'three'])
    expect(ids(sortDevices(all, 'browser', 'es'))).toEqual([
      'two',
      'one',
      'three',
    ])
  })

  test('por país, con el país en el idioma de la pantalla y sin país al final', () => {
    expect(ids(sortDevices(all, 'country', 'es'))).toEqual([
      'two',
      'one',
      'three',
    ])
  })

  test('no toca la lista original', () => {
    const before = ids(all)
    sortDevices(all, 'name', 'es')
    expect(ids(all)).toEqual(before)
  })
})

describe('countryName', () => {
  test('traduce el código y deja vacío lo vacío', () => {
    expect(countryName('UY', 'es')).toBe('Uruguay')
    expect(countryName('', 'es')).toBe('')
  })
})
