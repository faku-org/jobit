import { describe, expect, test } from 'bun:test'
import type { JobsQueryOptions } from '../lib/api.ts'
import { EMPTY_FILTERS } from '../lib/types.ts'
import { type BoardState, resync } from './useJobs.ts'

const options: JobsQueryOptions = { filters: EMPTY_FILTERS }
/** Una clave que ningún otro test usa, para no depender del caché compartido. */
const KEY = 'limit=50&offset=0&q=resync-499'

const loading = (): BoardState => ({
  key: KEY,
  options,
  version: '',
  jobs: [],
  total: 0,
  pending: { offset: 0, limit: 50, append: false },
  status: 'loading',
  moreFailed: false,
})

describe('resync de useJobs', () => {
  test('estrenar la versión con el primer pedido en vuelo no lo reemplaza ni lo aborta', () => {
    const state = loading()

    const next = resync(state, KEY, options, '2026-12-21T05:00:00.000Z')

    expect(next).not.toBeNull()
    expect(next?.version).toBe('2026-12-21T05:00:00.000Z')
    expect(next?.status).toBe('loading')
    /** El mismo objeto: el efecto no cambia de dependencias y no aborta el
     * fetch que ya estaba en camino. */
    expect(next?.pending).toBe(state.pending)
  })

  test('la misma versión no mueve nada', () => {
    const state: BoardState = {
      ...loading(),
      version: '2026-12-21T05:00:00.000Z',
    }
    expect(resync(state, KEY, options, state.version)).toBeNull()
  })

  test('una consulta nueva arranca su propio pedido aunque la tanda sea la misma', () => {
    const state: BoardState = {
      ...loading(),
      version: '2026-12-21T05:00:00.000Z',
    }

    const next = resync(
      state,
      'limit=50&offset=0&q=resync-499&category=gastronomia',
      options,
      state.version,
    )

    expect(next?.key).toBe(
      'limit=50&offset=0&q=resync-499&category=gastronomia',
    )
    expect(next?.pending).toEqual({ offset: 0, limit: 50, append: false })
    expect(next?.status).toBe('loading')
  })

  test('una tanda nueva con la lista ya cargada resuelve el estado con la versión nueva', () => {
    const state: BoardState = {
      ...loading(),
      version: '2026-12-21T05:00:00.000Z',
      status: 'ready',
      pending: null,
    }

    const next = resync(state, KEY, options, '2026-12-22T05:00:00.000Z')

    expect(next?.version).toBe('2026-12-22T05:00:00.000Z')
    expect(next?.pending).toEqual({ offset: 0, limit: 50, append: false })
  })
})
