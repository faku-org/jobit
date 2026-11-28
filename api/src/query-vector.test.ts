import { afterEach, describe, expect, it } from 'bun:test'
import { resetCache } from './cache.ts'
import { queryVectorOf } from './search.ts'

const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
  resetCache()
})

describe('queryVectorOf', () => {
  it('le pregunta una sola vez al embedder por la misma consulta', async () => {
    let calls = 0
    globalThis.fetch = (async () => {
      calls += 1
      return Response.json({ data: [{ index: 0, embedding: [0.25, -0.5, 1] }] })
    }) as unknown as typeof fetch

    const first = await queryVectorOf('Diseño  gráfico')
    const second = await queryVectorOf('diseño gráfico')

    expect(calls).toBe(1)
    expect(Array.from(second ?? [])).toEqual(Array.from(first ?? []))
    expect(Array.from(second ?? [])).toEqual([0.25, -0.5, 1])
  })
})
