import { mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

/**
 * Embeddings locales de las ofertas, para subirlos junto con `jobs.json`.
 *
 * La PC que scrapea tiene la GPU y su EmbeddingGemma 2 en `127.0.0.1:8891`;
 * calcular acá los vectores antes de subir evita que el VPS (CPU) tenga que
 * hacer el backfill. El recorte y el modelo son los mismos que los de la API
 * (`api/src/vectors.ts`): los vectores de la PC y los del VPS tienen que vivir
 * en el mismo espacio, y la API exige 768 dimensiones.
 */

export const EMBEDDING_DIM = 768
export const DEFAULT_EMBEDDER_URL = 'http://127.0.0.1:8891/v1/embeddings'
export const DEFAULT_EMBEDDER_MODEL = 'embeddinggemma-2'
export const DEFAULT_CACHE_PATH = resolve(
  import.meta.dir,
  '../output/embeddings-cache.json',
)

const DEFAULT_BATCH = 32
const DEFAULT_TIMEOUT_MS = 30_000
const MAX_TIMEOUT_MS = 120_000

/** Igual que `MAX_EMBED_CHARS` en `api/src/vectors.ts`: el VPS recorta a 1000
 * caracteres por el lote físico de 512 tokens de su embedder; si la PC no
 * recortara igual, los dos modelos verían textos distintos. */
export const MAX_EMBED_CHARS = 1000

export interface EmbedderJob {
  id: string
  title?: string | null
  description?: string | null
  requirements?: string | null
}

/** Mismo texto que `offerText` de la API: título, descripción y requisitos. */
export function offerText(parts: EmbedderJob): string {
  const joined = [parts.title, parts.description, parts.requirements]
    .map((part) => (part ?? '').trim())
    .filter((part) => part.length > 0)
    .join('\n')
  return joined.length > MAX_EMBED_CHARS
    ? joined.slice(0, MAX_EMBED_CHARS)
    : joined
}

const envString = (name: string): string | undefined => {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

export const embedderUrl = (): string =>
  envString('EMBEDDER_URL') ?? DEFAULT_EMBEDDER_URL
export const embedderModel = (): string =>
  envString('EMBEDDER_MODEL') ?? DEFAULT_EMBEDDER_MODEL

export const embedderBatch = (): number => {
  const configured = Number(envString('EMBEDDER_BATCH'))
  return Number.isInteger(configured) && configured > 0
    ? configured
    : DEFAULT_BATCH
}

const embedderTimeout = (): number => {
  const configured = Number(envString('EMBEDDER_TIMEOUT_MS'))
  return Number.isFinite(configured) && configured > 0
    ? Math.min(configured, MAX_TIMEOUT_MS)
    : DEFAULT_TIMEOUT_MS
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Float32 little-endian a base64: el mismo formato que `encodeVector` de la API. */
function encodeVectorBase64(vector: Float32Array): string {
  const bytes = new Uint8Array(vector.length * 4)
  const view = new DataView(bytes.buffer)
  for (let i = 0; i < vector.length; i++) {
    view.setFloat32(i * 4, vector[i] ?? 0, true)
  }
  return Buffer.from(bytes).toString('base64')
}

function parseVectors(payload: unknown, expected: number): Float32Array[] {
  const data = isRecord(payload) ? payload.data : undefined
  if (!Array.isArray(data) || data.length !== expected) {
    throw new Error(
      'el embedder local devolvió una cantidad de vectores inesperada',
    )
  }

  const ordered = new Array<Float32Array | undefined>(expected)
  for (const [position, entry] of data.entries()) {
    const embedding = isRecord(entry) ? entry.embedding : undefined
    const index =
      isRecord(entry) && typeof entry.index === 'number'
        ? entry.index
        : position

    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= expected ||
      ordered[index]
    ) {
      throw new Error('el embedder local devolvió índices de vector inválidos')
    }
    if (
      !Array.isArray(embedding) ||
      embedding.length === 0 ||
      !embedding.every(
        (value) => typeof value === 'number' && Number.isFinite(value),
      )
    ) {
      throw new Error('el embedder local devolvió un vector inválido')
    }
    ordered[index] = Float32Array.from(embedding as number[])
  }

  const vectors = ordered.filter(
    (vector): vector is Float32Array => vector !== undefined,
  )
  if (vectors.length !== expected) {
    throw new Error('el embedder local devolvió vectores repetidos')
  }

  const dim = vectors[0]?.length ?? 0
  if (vectors.some((vector) => vector.length !== dim)) {
    throw new Error('el embedder local devolvió dimensiones mezcladas')
  }
  if (dim !== EMBEDDING_DIM) {
    throw new Error(
      `el embedder local devolvió ${dim} dimensiones (se esperaban ${EMBEDDING_DIM})`,
    )
  }

  return vectors
}

async function embedBatch(
  texts: string[],
  url: string,
  model: string,
): Promise<Float32Array[]> {
  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: texts, model }),
      signal: AbortSignal.timeout(embedderTimeout()),
    })
  } catch (cause) {
    throw new Error(`el embedder local no respondió: ${String(cause)}`)
  }

  if (!response.ok) {
    throw new Error(`el embedder local respondió ${response.status}`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch (cause) {
    throw new Error(
      `la respuesta del embedder local no es JSON: ${String(cause)}`,
    )
  }

  return parseVectors(payload, texts.length)
}

export interface EmbedOptions {
  url?: string
  model?: string
  batch?: number
}

export async function embedTexts(
  texts: string[],
  options: EmbedOptions = {},
): Promise<Float32Array[]> {
  if (texts.length === 0) return []

  const url = options.url ?? embedderUrl()
  const model = options.model ?? embedderModel()
  const size = options.batch ?? embedderBatch()
  const vectors: Float32Array[] = []
  for (let start = 0; start < texts.length; start += size) {
    vectors.push(
      ...(await embedBatch(texts.slice(start, start + size), url, model)),
    )
  }
  return vectors
}

interface CacheEntry {
  hash: string
  vector: string
  sent: boolean
}

interface EmbeddingCache {
  model: string
  dim: number
  entries: Record<string, CacheEntry>
}

export interface EmbeddingUpload {
  model: string
  dim: number
  /** id de oferta -> Float32 little-endian en base64. */
  vectors: Record<string, string>
}

export interface PreparedEmbeddings {
  upload: EmbeddingUpload
  /** Hay que llamarlo solo después de que la API aceptó la subida. */
  confirmUpload(): Promise<void>
}

export interface PrepareOptions extends EmbedOptions {
  cachePath?: string
}

const emptyCache = (model: string): EmbeddingCache => ({
  model,
  dim: EMBEDDING_DIM,
  entries: {},
})

async function loadCache(path: string, model: string): Promise<EmbeddingCache> {
  try {
    const raw: unknown = await Bun.file(path).json()
    if (
      !isRecord(raw) ||
      raw.model !== model ||
      raw.dim !== EMBEDDING_DIM ||
      !isRecord(raw.entries)
    ) {
      return emptyCache(model)
    }
    const entries: Record<string, CacheEntry> = {}
    for (const [id, value] of Object.entries(raw.entries)) {
      if (
        !isRecord(value) ||
        typeof value.hash !== 'string' ||
        typeof value.vector !== 'string' ||
        !value.vector ||
        typeof value.sent !== 'boolean'
      ) {
        continue
      }
      entries[id] = {
        hash: value.hash,
        vector: value.vector,
        sent: value.sent,
      }
    }
    return { model, dim: EMBEDDING_DIM, entries }
  } catch {
    return emptyCache(model)
  }
}

async function saveCache(path: string, cache: EmbeddingCache): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  await Bun.write(path, `${JSON.stringify(cache)}\n`)
}

/**
 * Junta los vectores al día para subirlos con `jobs.json`: reutiliza los de la
 * caché cuyo texto no cambió, embebe los nuevos o modificados con el embedder
 * local y devuelve solo los que la API todavía no confirmó. Si no hay nada
 * nuevo para mandar, devuelve `null`.
 */
export async function prepareEmbeddings(
  jobs: EmbedderJob[],
  options: PrepareOptions = {},
): Promise<PreparedEmbeddings | null> {
  const model = options.model ?? embedderModel()
  const cachePath = options.cachePath ?? DEFAULT_CACHE_PATH
  const previous = await loadCache(cachePath, model)
  const currentIds = new Set(jobs.map((job) => job.id))
  const stale = Object.keys(previous.entries).some((id) => !currentIds.has(id))

  const entries: Record<string, CacheEntry> = {}
  const pending: { id: string; hash: string; text: string }[] = []

  for (const job of jobs) {
    const text = offerText(job)
    const hash = Bun.hash(text).toString(36)
    const cached = previous.entries[job.id]
    if (cached && cached.hash === hash) {
      entries[job.id] = cached
    } else {
      pending.push({ id: job.id, hash, text })
    }
  }

  if (pending.length > 0) {
    const vectors = await embedTexts(
      pending.map((item) => item.text),
      options,
    )
    if (vectors.length !== pending.length) {
      throw new Error('el embedder local devolvió un lote incompleto')
    }
    pending.forEach((item, index) => {
      const vector = vectors[index]
      if (!vector) throw new Error('el embedder local no devolvió vector')
      entries[item.id] = {
        hash: item.hash,
        vector: encodeVectorBase64(vector),
        sent: false,
      }
    })
  }

  if (pending.length > 0 || stale) {
    await saveCache(cachePath, { model, dim: EMBEDDING_DIM, entries })
  }

  const vectors: Record<string, string> = {}
  for (const [id, entry] of Object.entries(entries)) {
    if (!entry.sent) vectors[id] = entry.vector
  }
  if (Object.keys(vectors).length === 0) return null

  return {
    upload: { model, dim: EMBEDDING_DIM, vectors },
    async confirmUpload() {
      for (const id of Object.keys(vectors)) {
        const entry = entries[id]
        if (entry) entry.sent = true
      }
      await saveCache(cachePath, { model, dim: EMBEDDING_DIM, entries })
    },
  }
}
