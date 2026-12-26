import { describe, expect, test } from 'bun:test'
import {
  countryName,
  currencyOf,
  isAllowedCountry,
  mentionsCountry,
  parseCountry,
  readCountryConfig,
} from './countries.ts'

describe('parseCountry', () => {
  test('acepta ISO de dos letras y normaliza a mayúsculas', () => {
    expect(parseCountry('uy')).toBe('UY')
    expect(parseCountry(' Ar ')).toBe('AR')
    expect(parseCountry('UY1')).toBeNull()
    expect(parseCountry('')).toBeNull()
    expect(parseCountry(undefined)).toBeNull()
    expect(parseCountry(3)).toBeNull()
  })
})

describe('readCountryConfig', () => {
  test('sin variables el país y la lista son Uruguay', () => {
    expect(readCountryConfig({})).toEqual({ country: 'UY', countries: ['UY'] })
  })

  test('JOBIT_COUNTRY elige el país activo', () => {
    expect(readCountryConfig({ JOBIT_COUNTRY: 'ar' })).toEqual({
      country: 'AR',
      countries: ['AR'],
    })
  })

  test('JOBIT_COUNTRIES suma la lista permitida, sin duplicados ni basura', () => {
    expect(
      readCountryConfig({
        JOBIT_COUNTRY: 'AR',
        JOBIT_COUNTRIES: 'uy, AR, uy1, uy, cl',
      }),
    ).toEqual({ country: 'AR', countries: ['UY', 'AR', 'CL'] })
  })

  test('el país activo siempre queda permitido', () => {
    const config = readCountryConfig({
      JOBIT_COUNTRY: 'CL',
      JOBIT_COUNTRIES: 'UY,AR',
    })
    expect(config.countries).toContain('CL')
    expect(isAllowedCountry(config, 'cl')).toBe(true)
    expect(isAllowedCountry(config, 'BR')).toBe(false)
  })

  test('una variable inválida vuelve a Uruguay', () => {
    expect(
      readCountryConfig({ JOBIT_COUNTRY: 'URUGUAY', JOBIT_COUNTRIES: '??' }),
    ).toEqual({ country: 'UY', countries: ['UY'] })
  })
})

describe('nombres, monedas y menciones', () => {
  test('countryName y currencyOf', () => {
    expect(countryName('UY')).toBe('Uruguay')
    expect(countryName('AR')).toBe('Argentina')
    expect(countryName('zz')).toBe('ZZ')
    expect(currencyOf('uy')).toBe('UYU')
    expect(currencyOf('AR')).toBe('ARS')
    expect(currencyOf('ZZ')).toBe('USD')
  })

  test('mentionsCountry reconoce nombre, alias y código', () => {
    expect(mentionsCountry('Buenos Aires, Argentina', 'AR')).toBe(true)
    expect(mentionsCountry('Remote (ar)', 'AR')).toBe(true)
    expect(mentionsCountry('Montevideo, Uruguay', 'AR')).toBe(false)
    expect(mentionsCountry('São Paulo, Brazil', 'BR')).toBe(true)
    expect(mentionsCountry('', 'AR')).toBe(false)
  })
})
