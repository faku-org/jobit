import { db } from './db.ts'
import { embedderModel, upsertEmbedding } from './embeddings.ts'
import { EMBEDDING_DIM, decodeVector } from './vectors.ts'

/**
 * Los vectores que el worker puede mandar junto con el `jobs.json` en el campo
 * opcional `embeddings`:
 *
 *   { model, dim, vectors: { [offer_id]: base64(float32 little-endian) } }
 *
 * Si vienen, se validan contra las ofertas del archivo y se guardan en
 * `offer_embeddings` sin llamar al embedder del VPS. Si no vienen, el backfill
 * en segundo plano los completa después como antes.
 */
export interface UploadedEmbeddings {
  model: string
  vectors: Map<string, Float32Array>
}

export type ParsedEmbeddings =
  | { ok: true; value: UploadedEmbeddings | null }
  | { ok: false; error: string }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function parseUploadedEmbeddings(
  raw: unknown,
  jobs: { id: string }[],
): ParsedEmbeddings {
  if (!isRecord(raw) || raw.embeddings === undefined) {
    return { ok: true, value: null }
  }

  const field = raw.embeddings
  if (!isRecord(field)) {
    return { ok: false, error: 'embeddings debe ser un objeto' }
  }

  const model = typeof field.model === 'string' ? field.model.trim() : ''
  if (!model) {
    return { ok: false, error: 'embeddings.model es obligatorio' }
  }
  const expected = embedderModel()
  if (model !== expected) {
    return {
      ok: false,
      error: `embeddings.model (${model}) no coincide con el modelo de la API (${expected})`,
    }
  }

  if (field.dim !== EMBEDDING_DIM) {
    return { ok: false, error: `embeddings.dim debe ser ${EMBEDDING_DIM}` }
  }
  if (!isRecord(field.vectors)) {
    return { ok: false, error: 'embeddings.vectors debe ser un objeto' }
  }

  const ids = new Set(jobs.map((job) => job.id))
  const vectors = new Map<string, Float32Array>()

  for (const [id, encoded] of Object.entries(field.vectors)) {
    if (!ids.has(id)) {
      return {
        ok: false,
        error: `embeddings incluye una oferta desconocida: ${id}`,
      }
    }
    if (typeof encoded !== 'string' || encoded.length === 0) {
      return { ok: false, error: `vector inválido para la oferta ${id}` }
    }
    const bytes = Buffer.from(encoded, 'base64')
    if (bytes.byteLength !== EMBEDDING_DIM * 4) {
      return { ok: false, error: `dimensión inválida para la oferta ${id}` }
    }
    const vector = decodeVector(new Uint8Array(bytes))
    if (!vector.every((value) => Number.isFinite(value))) {
      return { ok: false, error: `vector inválido para la oferta ${id}` }
    }
    vectors.set(id, vector)
  }

  return { ok: true, value: { model, vectors } }
}

export function storeUploadedEmbeddings(uploaded: UploadedEmbeddings): void {
  if (uploaded.vectors.size === 0) return
  db().transaction(() => {
    for (const [id, vector] of uploaded.vectors) {
      upsertEmbedding(id, vector, { model: uploaded.model })
    }
  })()
}
