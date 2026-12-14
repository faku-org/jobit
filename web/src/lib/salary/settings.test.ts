import { beforeEach, describe, expect, test } from 'bun:test'
import {
  DEFAULT_SALARY_SETTINGS,
  SALARY_SETTINGS_KEY,
  clearSalarySettings,
  readSalarySettings,
  writeSalarySettings,
} from './settings.ts'

const store = new Map<string, string>()

beforeEach(() => {
  store.clear()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, String(value)),
      removeItem: (key: string) => store.delete(key),
    },
  })
})

describe('salary settings', () => {
  test('sin nada guardado vuelve a la configuración de fábrica', () => {
    expect(readSalarySettings()).toEqual(DEFAULT_SALARY_SETTINGS)
  })

  test('guarda y devuelve la situación y el viaje', () => {
    writeSalarySettings({
      spouse: true,
      children: 2,
      commute: {
        mode: 'bus',
        tripsPerDay: 2,
        daysPerMonth: 22,
        kmPerDay: 20,
        litresPer100Km: 8,
      },
    })
    expect(readSalarySettings()).toEqual({
      spouse: true,
      children: 2,
      commute: {
        mode: 'bus',
        tripsPerDay: 2,
        daysPerMonth: 22,
        kmPerDay: 20,
        litresPer100Km: 8,
      },
    })
  })

  test('descarta lo que no tiene sentido y recorta los extremos', () => {
    store.set(
      SALARY_SETTINGS_KEY,
      JSON.stringify({
        spouse: 'sí',
        children: 99,
        commute: { mode: 'barco', tripsPerDay: -3, daysPerMonth: 999 },
      }),
    )
    const settings = readSalarySettings()
    expect(settings.spouse).toBe(false)
    expect(settings.children).toBe(12)
    expect(settings.commute).toMatchObject({
      mode: 'none',
      tripsPerDay: 0,
      daysPerMonth: 31,
    })
  })

  test('un JSON roto no rompe la lectura', () => {
    store.set(SALARY_SETTINGS_KEY, '{no es json')
    expect(readSalarySettings()).toEqual(DEFAULT_SALARY_SETTINGS)
  })

  test('clear borra lo guardado', () => {
    writeSalarySettings({ ...DEFAULT_SALARY_SETTINGS, spouse: true })
    clearSalarySettings()
    expect(readSalarySettings()).toEqual(DEFAULT_SALARY_SETTINGS)
    expect(store.has(SALARY_SETTINGS_KEY)).toBe(false)
  })
})
