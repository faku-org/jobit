import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const FIXTURES = join(import.meta.dir, '../../data/test-embed-sync')
mkdirSync(FIXTURES, { recursive: true })
const JOBS_FILE = join(FIXTURES, 'jobs.json')

process.env.DB_FILE = ':memory:'
process.env.JOBS_FILE = JOBS_FILE

const { closeDb } = await import('./db.ts')
const { scheduleEmbeddingSync, waitForEmbeddingSync } =
  await import('./embed-sync.ts')
const { embeddingCount, embeddingOf } = await import('./embeddings.ts')
const { clearFeedCache } = await import('./feed.ts')
const { clearCache } = await import('./store.ts')
const { startFakeEmbedder } = await import('./test/fake-embedder.ts')

const job = (id: string) => ({
  id,
  source: 'buscojobs',
  source_id: id,
  title: `Oferta ${id}`,
  company: null,
  department: null,
  city: null,
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T00:00:00.000Z',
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

const onDisk = (ids: string[]): void => {
  writeFileSync(
    JOBS_FILE,
    JSON.stringify({
      scraped_at: '2026-09-05T00:00:00.000Z',
      sources: ['buscojobs'],
      count: ids.length,
      jobs: ids.map(job),
    }),
  )
  clearCache()
  clearFeedCache()
}

let embedder: ReturnType<typeof startFakeEmbedder>

beforeEach(() => {
  closeDb()
  delete process.env.EMBEDDER_BATCH
  delete process.env.EMBEDDER_MODEL
  embedder = startFakeEmbedder({ delayMs: 30 })
  process.env.EMBEDDER_URL = embedder.url
  onDisk(['a', 'b'])
})

afterEach(async () => {
  await waitForEmbeddingSync()
  embedder.stop()
})

describe('scheduleEmbeddingSync', () => {
  test('embeber las ofertas del tablero y la segunda vuelta no le pide nada al embedder', async () => {
    const result = await scheduleEmbeddingSync()

    expect(result?.embedded).toBe(2)
    expect(embeddingCount()).toBe(2)
    expect(embeddingOf('a')?.model).toBe('embeddinggemma-2')

    const requests = embedder.requests.length
    const again = await scheduleEmbeddingSync()
    expect(again?.embedded).toBe(0)
    expect(embedder.requests).toHaveLength(requests)
  })

  test('si entra un archivo nuevo mientras sincroniza, al terminar lo mira de nuevo', async () => {
    const first = scheduleEmbeddingSync()
    while (embedder.requests.length === 0) await Bun.sleep(5)

    onDisk(['a', 'b', 'c'])
    const second = scheduleEmbeddingSync()
    expect(second).toBe(first)

    await waitForEmbeddingSync()
    expect(embeddingCount()).toBe(3)
    expect(embeddingOf('c')).not.toBeNull()
  })
})
