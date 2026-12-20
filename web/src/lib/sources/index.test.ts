import { describe, expect, test } from 'bun:test'
import {
  API_SOURCES,
  EMPTY_SOURCE_SETTINGS,
  readSourceSettings,
  sourcesForCountry,
} from './index.ts'
import type { SourceSettings } from './types.ts'

describe('API_SOURCES', () => {
  test('trae treg y jsearch, que piden clave', () => {
    expect(API_SOURCES.map((source) => source.id)).toEqual(['treg', 'jsearch'])
    expect(API_SOURCES.map((source) => source.name)).toEqual([
      'Treg',
      'JSearch',
    ])
    expect(API_SOURCES.every((source) => source.needsKey)).toBe(true)
  })

  test('las dos cubren cualquier país configurado', () => {
    expect(sourcesForCountry('UY').map((source) => source.id)).toEqual([
      'treg',
      'jsearch',
    ])
    expect(sourcesForCountry('AR').map((source) => source.id)).toEqual([
      'treg',
      'jsearch',
    ])
  })
})

describe('readSourceSettings', () => {
  const off: SourceSettings = { id: 'jsearch', key: '', enabled: false }

  test('sin nada guardado ofrece cada fuente apagada y sin clave', () => {
    expect(readSourceSettings(undefined)).toEqual(EMPTY_SOURCE_SETTINGS)
    expect(readSourceSettings([])).toEqual(EMPTY_SOURCE_SETTINGS)
    expect(readSourceSettings('texto')).toEqual(EMPTY_SOURCE_SETTINGS)
  })

  test('la clave se recorta y se toma tal cual', () => {
    expect(
      readSourceSettings([
        { id: 'treg', key: '  treg_abc123  ', enabled: true },
        { id: 'jsearch', key: '  rapid_key_9  ', enabled: true },
      ]),
    ).toEqual([
      { id: 'treg', key: 'treg_abc123', enabled: true },
      { id: 'jsearch', key: 'rapid_key_9', enabled: true },
    ])
  })

  test('una fuente que ya no existe no se guarda', () => {
    expect(
      readSourceSettings([
        { id: 'otra', key: 'x', enabled: true },
        { id: 'treg', key: 'k', enabled: true },
      ]),
    ).toEqual([{ id: 'treg', key: 'k', enabled: true }, { ...off }])
  })

  test('una clave absurda no entra entera', () => {
    const [treg, jsearch] = readSourceSettings([
      { id: 'treg', key: 'k'.repeat(4096), enabled: true },
      { id: 'jsearch', key: 'j'.repeat(4096), enabled: true },
    ])
    expect(treg?.key).toHaveLength(512)
    expect(jsearch?.key).toHaveLength(512)
  })

  test('lo que no es una fuente válida queda apagado', () => {
    expect(readSourceSettings([null, 4, { id: 'treg' }])).toEqual([
      { id: 'treg', key: '', enabled: false },
      { ...off },
    ])
  })
})
