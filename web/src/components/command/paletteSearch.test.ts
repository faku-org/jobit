import { afterEach, describe, expect, test } from 'bun:test'
import {
  fetchSemanticSearch,
  SemanticSearchError,
  isAbortError,
} from '../../lib/api.ts'
import type { Job } from '../../lib/types.ts'
import {
  PALETTE_SEARCH_DEBOUNCE_MS,
  PALETTE_SEARCH_LIMIT,
  PALETTE_SEARCH_MIN_CHARS,
  runPaletteSearch,
  shouldSearch,
} from './paletteSearch.ts'

const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

const job = (id: string, title = 'Desarrollador') =>
  ({ id, title, company: 'UruData' }) as Job

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

describe('shouldSearch', () => {
  test('pide al menos dos letras y nunca con vacío', () => {
    expect(PALETTE_SEARCH_MIN_CHARS).toBe(2)
    expect(PALETTE_SEARCH_DEBOUNCE_MS).toBe(300)
    expect(PALETTE_SEARCH_LIMIT).toBe(5)
    expect(shouldSearch('')).toBe(false)
    expect(shouldSearch('   ')).toBe(false)
    expect(shouldSearch('s')).toBe(false)
    expect(shouldSearch(' s ')).toBe(false)
    expect(shouldSearch('so')).toBe(true)
    expect(shouldSearch('  software  ')).toBe(true)
  })
})

describe('runPaletteSearch', () => {
  test('no llama a fetch con vacío ni con una sola letra', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return json({ total: 0, offset: 0, limit: 5, jobs: [] })
    }) as unknown as typeof fetch
    const controller = new AbortController()
    const empty = await runPaletteSearch('', controller.signal)
    const one = await runPaletteSearch('s', controller.signal)
    expect(calls).toBe(0)
    expect(empty).toEqual({ status: 'idle', jobs: [], total: 0 })
    expect(one).toEqual({ status: 'idle', jobs: [], total: 0 })
  })

  test('pide /api/search con la query y el límite de la paleta', async () => {
    let seen = ''
    let init: RequestInit | undefined
    globalThis.fetch = (async (
      input: string | URL | Request,
      options?: RequestInit,
    ) => {
      seen = String(input)
      init = options
      return json({ total: 7, offset: 0, limit: 5, jobs: [job('a')] })
    }) as unknown as typeof fetch

    const controller = new AbortController()
    const outcome = await runPaletteSearch(
      '  software montevideo  ',
      controller.signal,
    )
    const url = new URL(seen, 'https://jobit.example')
    expect(url.pathname).toBe('/api/search')
    expect(url.searchParams.get('q')).toBe('software montevideo')
    expect(url.searchParams.get('limit')).toBe('5')
    expect(init?.signal).toBe(controller.signal)
    expect(outcome.status).toBe('ready')
    expect(outcome.total).toBe(7)
    expect(outcome.jobs.map((item) => item.id)).toEqual(['a'])
  })

  test('sin ofertas devuelve vacío, no error', async () => {
    globalThis.fetch = (async () =>
      json({
        total: 0,
        offset: 0,
        limit: 5,
        jobs: [],
      })) as unknown as typeof fetch
    const outcome = await runPaletteSearch('algo', new AbortController().signal)
    expect(outcome).toEqual({ status: 'empty', jobs: [], total: 0 })
  })

  test('503 del embedder se marca como no disponible', async () => {
    globalThis.fetch = (async () =>
      json({ error: 'sin embedder' }, 503)) as unknown as typeof fetch
    const outcome = await runPaletteSearch('algo', new AbortController().signal)
    expect(outcome).toEqual({ status: 'unavailable', jobs: [], total: 0 })
  })

  test('otros errores de la API se marcan como error', async () => {
    globalThis.fetch = (async () =>
      json({ error: 'boom' }, 500)) as unknown as typeof fetch
    const outcome = await runPaletteSearch('algo', new AbortController().signal)
    expect(outcome).toEqual({ status: 'error', jobs: [], total: 0 })
  })

  test('cancelar a mitad del pedido devuelve aborted sin ruido', async () => {
    let started = false
    globalThis.fetch = ((
      _input: string | URL | Request,
      init?: RequestInit,
    ) => {
      started = true
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'))
        })
      })
    }) as unknown as typeof fetch

    const controller = new AbortController()
    const promise = runPaletteSearch('software', controller.signal)
    expect(started).toBe(true)
    controller.abort()
    const outcome = await promise
    expect(outcome).toEqual({ status: 'aborted', jobs: [], total: 0 })
  })
})

describe('fetchSemanticSearch', () => {
  test('propaga el estado HTTP con SemanticSearchError', async () => {
    globalThis.fetch = (async () =>
      json({ error: 'no' }, 503)) as unknown as typeof fetch
    const failure = fetchSemanticSearch('dev', 5)
    await expect(failure).rejects.toBeInstanceOf(SemanticSearchError)
    await failure.catch((error: unknown) => {
      expect(error instanceof SemanticSearchError && error.status).toBe(503)
    })
  })

  test('reconoce AbortError para no tratarlo como fallo', () => {
    expect(isAbortError(new DOMException('x', 'AbortError'))).toBe(true)
    expect(isAbortError(new Error('x'))).toBe(false)
  })
})
