import { describe, expect, test } from 'bun:test'
import type { SourceId } from '../types.ts'
import { selectSources } from './registry.ts'

const ids = (env: Record<string, string | undefined>): SourceId[] =>
  selectSources(env).sources.map((source) => source.id)

const UY_SOURCES: SourceId[] = [
  'buscojobs',
  'uruguayconcursa',
  'empleo',
  'computrabajo',
  'gallito',
  'randstad',
]

describe('selectSources', () => {
  test('sin variables mantiene las fuentes uruguayas de siempre y deja apagadas las opcionales', () => {
    expect(ids({})).toEqual(UY_SOURCES)
    const selection = selectSources({})
    expect(selection.country).toBe('UY')
    expect(selection.skipped).toEqual([])
  })

  test('las fuentes con clave o bandera siguen entrando al final cuando se prenden', () => {
    expect(
      ids({
        JOBIT_TREG_BOARDS: 'greenhouse:acme',
        JOBIT_RAPID_TOKEN: 'tok',
        JOBIT_CAREERS: '1',
      }),
    ).toEqual([...UY_SOURCES, 'treg', 'jsearch', 'sitio_propio'])
  })

  test('con otro país las fuentes de Uruguay se omiten limpiamente', () => {
    const selection = selectSources({ JOBIT_COUNTRY: 'AR' })
    expect(selection.country).toBe('AR')
    expect(selection.sources).toEqual([])
    expect(selection.skipped).toEqual(UY_SOURCES)
  })

  test('con otro país quedan las fuentes por país si están encendidas', () => {
    const env = {
      JOBIT_COUNTRY: 'AR',
      JOBIT_TREG_SEARCH: '1',
      JOBIT_TREG_TOKEN: 't',
      JOBIT_RAPID_TOKEN: 'tok',
      JOBIT_CAREERS: '1',
    }
    const selection = selectSources(env)
    expect(selection.sources.map((source) => source.id)).toEqual([
      'treg',
      'jsearch',
    ])
    expect(selection.skipped).toEqual([...UY_SOURCES, 'sitio_propio'])
  })
})
