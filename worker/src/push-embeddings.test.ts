import { describe, expect, test } from 'bun:test'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import {
  EMBEDDING_DIM,
  type EmbedderJob,
  MAX_EMBED_CHARS,
  offerText,
  prepareEmbeddings,
} from './push-embeddings.ts'

const FIXTURES = join(import.meta.dir, '../../data/test-push-embeddings')

const cachePathFor = (name: string): string => join(FIXTURES, `${name}.json`)

const job = (
  id: string,
  overrides: Partial<EmbedderJob> = {},
): EmbedderJob => ({
  id,
  title: `Oferta ${id}`,
  description: `Descripción ${id}`,
  requirements: null,
  ...overrides,
})

interface FakeEmbedder {
  url: string
  requests: string[][]
  stop(): void
}

function startFakeEmbedder(options: { status?: number } = {}): FakeEmbedder {
  const requests: string[][] = []
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const body = (await request.json()) as { input?: unknown }
      const input = Array.isArray(body.input)
        ? body.input.map((text) => String(text))
        : []
      requests.push(input)

      if (options.status && options.status !== 200) {
        return new Response('nope', { status: options.status })
      }

      const data = input.map((text, index) => ({
        object: 'embedding',
        index,
        embedding: Array.from({ length: EMBEDDING_DIM }, (_, dimension) =>
          dimension === 0 ? text.length : 0,
        ),
      }))
      return Response.json({
        object: 'list',
        model: 'embeddinggemma-2',
        data: [...data].reverse(),
      })
    },
  })
  return {
    url: `http://127.0.0.1:${server.port}/v1/embeddings`,
    requests,
    stop: () => server.stop(true),
  }
}

const firstFloat = (base64: string): number => {
  const bytes = Buffer.from(base64, 'base64')
  return new DataView(
    bytes.buffer,
    bytes.byteOffset,
    bytes.byteLength,
  ).getFloat32(0, true)
}

describe('offerText', () => {
  test('junta título, descripción y requisitos y recorta a 1000 caracteres', () => {
    expect(
      offerText({
        id: 'a',
        title: ' Diseñador ',
        description: 'Producto',
        requirements: null,
      }),
    ).toBe('Diseñador\nProducto')

    const long = offerText({
      id: 'a',
      title: 'Diseñador',
      description: 'x'.repeat(MAX_EMBED_CHARS * 2),
    })
    expect(long.length).toBe(MAX_EMBED_CHARS)
  })
})

describe('prepareEmbeddings', () => {
  test('embebe con el embedder local, reutiliza la caché y confirma lo subido', async () => {
    const fake = startFakeEmbedder()
    try {
      const cachePath = cachePathFor('first')
      rmSync(cachePath, { force: true })
      const jobs = [job('a'), job('b')]
      const options = {
        cachePath,
        url: fake.url,
        model: 'embeddinggemma-2',
        batch: 8,
      }

      const first = await prepareEmbeddings(jobs, options)
      expect(first).not.toBeNull()
      expect(first?.upload.model).toBe('embeddinggemma-2')
      expect(first?.upload.dim).toBe(EMBEDDING_DIM)
      expect(Object.keys(first?.upload.vectors ?? {}).sort()).toEqual([
        'a',
        'b',
      ])
      expect(fake.requests).toHaveLength(1)
      expect(fake.requests[0]).toEqual([
        offerText(jobs[0]!),
        offerText(jobs[1]!),
      ])
      expect(firstFloat(first?.upload.vectors.a ?? '')).toBe(
        offerText(jobs[0]!).length,
      )

      /** Sin confirmar la subida, el reintento manda lo mismo sin reembeber. */
      const retry = await prepareEmbeddings(jobs, options)
      expect(Object.keys(retry?.upload.vectors ?? {}).sort()).toEqual([
        'a',
        'b',
      ])
      expect(fake.requests).toHaveLength(1)

      await first?.confirmUpload()
      expect(await prepareEmbeddings(jobs, options)).toBeNull()
      expect(fake.requests).toHaveLength(1)
    } finally {
      fake.stop()
    }
  })

  test('si cambia el texto de una oferta, solo reembebe y manda esa', async () => {
    const fake = startFakeEmbedder()
    try {
      const cachePath = cachePathFor('changed')
      rmSync(cachePath, { force: true })
      const options = {
        cachePath,
        url: fake.url,
        model: 'embeddinggemma-2',
      }

      const first = await prepareEmbeddings([job('a'), job('b')], options)
      await first?.confirmUpload()

      const changed = [job('a', { title: 'Otro título' }), job('b')]
      const second = await prepareEmbeddings(changed, options)
      expect(Object.keys(second?.upload.vectors ?? {})).toEqual(['a'])
      expect(fake.requests).toHaveLength(2)
      expect(fake.requests[1]).toEqual([offerText(changed[0]!)])

      await second?.confirmUpload()
      expect(await prepareEmbeddings(changed, options)).toBeNull()
    } finally {
      fake.stop()
    }
  })

  test('si el embedder local falla, tira error para que el push suba solo jobs.json', async () => {
    const fake = startFakeEmbedder({ status: 500 })
    try {
      const cachePath = cachePathFor('down')
      rmSync(cachePath, { force: true })
      const error = await prepareEmbeddings([job('a')], {
        cachePath,
        url: fake.url,
        model: 'embeddinggemma-2',
      }).catch((cause: unknown) => cause)

      expect(error).toBeInstanceOf(Error)
      expect(String(error)).toContain('500')
    } finally {
      fake.stop()
    }
  })
})
