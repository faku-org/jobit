import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const FIXTURES = join(import.meta.dir, '../../data/test-ingest')
mkdirSync(FIXTURES, { recursive: true })

const JOBS_FILE = join(FIXTURES, 'jobs.json')
const HISTORY_FILE = join(FIXTURES, 'market-history.jsonl')

process.env.DB_FILE = ':memory:'
process.env.JOBS_FILE = JOBS_FILE
process.env.MARKET_HISTORY_FILE = HISTORY_FILE

const { closeDb } = await import('./db.ts')
const { waitForEmbeddingSync } = await import('./embed-sync.ts')
const { embeddingOf } = await import('./embeddings.ts')
const { resetLimits } = await import('./limit.ts')
const { clearCache, loadJobs } = await import('./store.ts')
const { clearFeedCache } = await import('./feed.ts')
const { app } = await import('./index.ts')
const { startFakeEmbedder } = await import('./test/fake-embedder.ts')
const { EMBEDDING_DIM, encodeVector } = await import('./vectors.ts')

const TOKEN = 'un-token-largo-y-aleatorio-de-verdad'

const job = (id: string, date: string) => ({
  id,
  source: 'buscojobs',
  source_id: id,
  title: `Oferta ${id}`,
  company: 'Ajena',
  department: null,
  city: null,
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: date,
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description: '',
  requirements: null,
  apply_url: `https://ejemplo.com/${id}`,
  duplicates: [],
})

const payload = (scrapedAt: string, ids: string[]) => ({
  scraped_at: scrapedAt,
  sources: ['buscojobs'],
  count: ids.length,
  jobs: ids.map((id, index) => job(id, `2026-09-0${index + 1}T00:00:00.000Z`)),
})

/** Lo que deja el worker en producción: el mismo JSON, comprimido. */
const gzipped = (value: unknown): Uint8Array =>
  Bun.gzipSync(new TextEncoder().encode(JSON.stringify(value)))

function onDisk(scrapedAt: string, ids: string[]): void {
  writeFileSync(JOBS_FILE, JSON.stringify(payload(scrapedAt, ids)), 'utf8')
  clearCache()
  clearFeedCache()
}

const post = (
  body: Uint8Array | string,
  token: string | null = TOKEN,
): Promise<Response> =>
  app.handle(
    new Request('http://localhost/api/ingest/jobs', {
      method: 'POST',
      headers: {
        'content-type': 'application/octet-stream',
        ...(token === null ? {} : { authorization: `Bearer ${token}` }),
      },
      body,
    }),
  )

let embedder: ReturnType<typeof startFakeEmbedder>

beforeEach(() => {
  rmSync(HISTORY_FILE, { recursive: true, force: true })
  closeDb()
  resetLimits()
  clearCache()
  clearFeedCache()
  process.env.INGEST_TOKEN = TOKEN
  delete process.env.INGEST_TOKEN_FILE
  delete process.env.EMBEDDER_BATCH
  delete process.env.EMBEDDER_MODEL
  embedder = startFakeEmbedder({ vectorFor: (text) => [text.length, 0, 1] })
  process.env.EMBEDDER_URL = embedder.url
  onDisk('2026-09-01T00:00:00.000Z', ['viejo'])
})

afterEach(async () => {
  await waitForEmbeddingSync()
  embedder.stop()
})

describe('con la ingesta apagada', () => {
  beforeEach(() => {
    delete process.env.INGEST_TOKEN
  })

  test('la ruta ni existe, aunque venga con token', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
    )
    expect(response.status).toBe(404)
  })
})

describe('token', () => {
  test('sin authorization no entra', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
      null,
    )
    expect(response.status).toBe(401)
  })

  test('con otro token tampoco', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
      'un-token-largo-y-aleatorio-de-mentira',
    )
    expect(response.status).toBe(401)
  })

  test('un token que es prefijo del bueno no alcanza', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
      'un-token',
    )
    expect(response.status).toBe(401)
  })

  test('el archivo del entorno gana sobre la variable', async () => {
    const path = join(FIXTURES, 'token')
    writeFileSync(path, `  ${TOKEN}\n`, 'utf8')
    process.env.INGEST_TOKEN_FILE = path
    process.env.INGEST_TOKEN = 'otro'

    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
    )
    expect(response.status).toBe(200)
  })
})

describe('cuerpo', () => {
  test('escribe el archivo y lo deja servido sin reiniciar', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a', 'b'])),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      count: 2,
      scraped_at: '2026-09-05T00:00:00.000Z',
      previous_count: 1,
      history_days: 1,
    })

    const file = await loadJobs()
    expect(file.ok && file.value.jobs.map((entry) => entry.id)).toEqual([
      'b',
      'a',
    ])
  })

  test('también acepta el JSON sin comprimir', async () => {
    const response = await post(
      JSON.stringify(payload('2026-09-05T00:00:00.000Z', ['a'])),
    )
    expect(response.status).toBe(200)

    const file = await loadJobs()
    expect(file.ok && file.value.count).toBe(1)
  })

  test('un cuerpo que no es JSON no toca nada', async () => {
    const response = await post('no soy json')
    expect(response.status).toBe(422)

    const file = await loadJobs()
    expect(file.ok && file.value.jobs.map((entry) => entry.id)).toEqual([
      'viejo',
    ])
  })

  test('un archivo sin ofertas no borra el tablero', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', [])),
    )
    expect(response.status).toBe(422)

    const file = await loadJobs()
    expect(file.ok && file.value.count).toBe(1)
  })

  test('un objeto sin la lista de ofertas se rechaza', async () => {
    const response = await post(
      gzipped({ scraped_at: '2026-09-05T00:00:00.000Z' }),
    )
    expect(response.status).toBe(422)
  })

  test('un archivo más viejo que el que está no lo pisa', async () => {
    onDisk('2026-09-05T00:00:00.000Z', ['nuevo'])

    const response = await post(
      gzipped(payload('2026-09-01T00:00:00.000Z', ['a', 'b'])),
    )
    expect(response.status).toBe(409)

    const file = await loadJobs()
    expect(file.ok && file.value.jobs.map((entry) => entry.id)).toEqual([
      'nuevo',
    ])
  })

  test('volver a subir el mismo archivo es idempotente', async () => {
    const body = payload('2026-09-05T00:00:00.000Z', ['a'])
    expect((await post(gzipped(body))).status).toBe(200)
    expect((await post(gzipped(body))).status).toBe(200)

    const file = await loadJobs()
    expect(file.ok && file.value.count).toBe(1)
  })

  test('genera y guarda los embeddings de las ofertas subidas', async () => {
    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a', 'b'])),
    )
    expect(response.status).toBe(200)

    await waitForEmbeddingSync()
    expect(embeddingOf('a')?.model).toBe('embeddinggemma-2')
    expect(embeddingOf('a')?.dim).toBe(3)
    expect(embeddingOf('b')).not.toBeNull()
  })

  test('si el embedder no está, el archivo se guarda igual', async () => {
    const down = startFakeEmbedder({})
    const url = down.url
    down.stop()
    process.env.EMBEDDER_URL = url

    const response = await post(
      gzipped(payload('2026-09-05T00:00:00.000Z', ['a'])),
    )
    expect(response.status).toBe(200)
    await waitForEmbeddingSync()

    const file = await loadJobs()
    expect(file.ok && file.value.jobs.map((entry) => entry.id)).toEqual(['a'])
  })

  test('guarda los embeddings que vienen con el scrapeo sin ir al embedder', async () => {
    const vector = new Float32Array(EMBEDDING_DIM)
    vector[0] = 1
    const encoded = Buffer.from(encodeVector(vector)).toString('base64')
    const body = {
      ...payload('2026-09-05T00:00:00.000Z', ['a', 'b']),
      embeddings: {
        model: 'embeddinggemma-2',
        dim: EMBEDDING_DIM,
        vectors: { a: encoded, b: encoded },
      },
    }

    const response = await post(gzipped(body))
    expect(response.status).toBe(200)
    await waitForEmbeddingSync()

    expect(embeddingOf('a')?.model).toBe('embeddinggemma-2')
    expect(embeddingOf('a')?.dim).toBe(EMBEDDING_DIM)
    expect(embeddingOf('a')?.vec[0]).toBeCloseTo(1, 5)
    expect(embeddingOf('b')).not.toBeNull()
    expect(embedder.requests).toHaveLength(0)
  })

  test('un embedding con dimensión inválida rechaza la subida sin tocar el archivo', async () => {
    const body = {
      ...payload('2026-09-05T00:00:00.000Z', ['a']),
      embeddings: {
        model: 'embeddinggemma-2',
        dim: EMBEDDING_DIM,
        vectors: { a: 'AAAA' },
      },
    }

    const response = await post(gzipped(body))
    expect(response.status).toBe(422)

    const file = await loadJobs()
    expect(file.ok && file.value.jobs.map((entry) => entry.id)).toEqual([
      'viejo',
    ])
  })

  test('un embedding de modelo ajeno rechaza la subida', async () => {
    const vector = new Float32Array(EMBEDDING_DIM)
    const body = {
      ...payload('2026-09-05T00:00:00.000Z', ['a']),
      embeddings: {
        model: 'otro-modelo',
        dim: EMBEDDING_DIM,
        vectors: {
          a: Buffer.from(encodeVector(vector)).toString('base64'),
        },
      },
    }

    expect((await post(gzipped(body))).status).toBe(422)
  })
})

describe('histórico de mercado', () => {
  const row = (scrapedAt: string, total: number) => ({
    day: scrapedAt.slice(0, 10),
    scraped_at: scrapedAt,
    total,
    withSalary: 0,
    salary: null,
    roles: {},
    categories: { ventas: { count: total, salary: null } },
    departments: {},
  })

  const saved = (): [string, number][] =>
    readFileSync(HISTORY_FILE, 'utf8')
      .trimEnd()
      .split('\n')
      .map((line) => JSON.parse(line) as { day: string; total: number })
      .map((entry) => [entry.day, entry.total])

  test('la subida anota el día y la API lo sirve', async () => {
    await post(gzipped(payload('2026-09-05T10:00:00.000Z', ['a', 'b'])))

    const response = await app.handle(
      new Request('http://localhost/api/market/history'),
    )
    expect(await response.json()).toEqual({
      days: [
        {
          day: '2026-09-05',
          total: 2,
          withSalary: 0,
          medianSalary: null,
          categories: { ventas: 2 },
        },
      ],
    })
  })

  test('la serie del worker completa los días que faltan sin borrar ni atrasar los que están', async () => {
    writeFileSync(
      HISTORY_FILE,
      `${JSON.stringify(row('2026-09-01T10:00:00.000Z', 100))}\n` +
        `${JSON.stringify(row('2026-09-03T22:00:00.000Z', 300))}\n`,
      'utf8',
    )

    const response = await post(
      gzipped({
        ...payload('2026-09-05T10:00:00.000Z', ['a']),
        market_history: [
          row('2026-09-02T10:00:00.000Z', 200),
          row('2026-09-03T04:00:00.000Z', 3),
          { day: '2026-09-04', total: 'roto' },
        ],
      }),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ history_days: 2 })
    expect(saved()).toEqual([
      ['2026-09-01', 100],
      ['2026-09-02', 200],
      ['2026-09-03', 300],
      ['2026-09-05', 1],
    ])
  })

  test('una subida rechazada por vieja no toca la serie', async () => {
    onDisk('2026-09-05T00:00:00.000Z', ['nuevo'])
    const response = await post(
      gzipped({
        ...payload('2026-09-01T00:00:00.000Z', ['a']),
        market_history: [row('2026-09-01T00:00:00.000Z', 1)],
      }),
    )
    expect(response.status).toBe(409)
    expect(() => readFileSync(HISTORY_FILE, 'utf8')).toThrow()
  })

  test('si no se puede escribir la serie, las ofertas suben igual', async () => {
    mkdirSync(HISTORY_FILE)
    const response = await post(
      gzipped(payload('2026-09-05T10:00:00.000Z', ['a'])),
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ count: 1, history_days: 0 })
  })
})
