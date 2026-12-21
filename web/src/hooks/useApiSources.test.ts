import { describe, expect, test } from 'bun:test'
import type { SourceSettings } from '../lib/sources/types.ts'
import { enabledSourcesKey } from './useApiSources.ts'

describe('useApiSources: clave de las fuentes encendidas', () => {
  test('conserva id, clave e interruptor como objeto al releerla', () => {
    const sources: SourceSettings[] = [
      { id: 'treg', key: 'k1', enabled: true },
      { id: 'jsearch', key: 'k2', enabled: false },
    ]
    const parsed = JSON.parse(enabledSourcesKey(sources)) as SourceSettings[]
    expect(parsed).toEqual(sources)
    expect(parsed[0]?.id).toBe('treg')
    expect(parsed[1]?.id).toBe('jsearch')
  })
})
