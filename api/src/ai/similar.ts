import {
  embedderModel,
  embeddingsFor,
  embedTexts,
} from '../embeddings.ts'
import { cosineScores, semanticOrder } from '../search.ts'
import type { Job } from '../types.ts'

/**
 * Las ofertas del tablero que se parecen a la que la empresa está armando, para
 * sugerirle requisitos a partir de lo que ya piden otras. Se busca por
 * significado con el embedder (el mismo de la búsqueda); si el embedder no
 * contesta o ninguna oferta tiene vector, se cae a comparar palabras del título.
 * Las sugerencias nunca dependen de que el embedder esté arriba.
 */
export type SimilarMode = 'semantic' | 'lexical'

export interface SimilarInput {
  title: string
  category?: string
  description?: string
  /** Una oferta propia que se está editando: no se sugiere contra sí misma. */
  excludeId?: string
}

export interface SimilarResult {
  jobs: Job[]
  mode: SimilarMode
}

const MIN_REQUIREMENTS = 20
const DEFAULT_LIMIT = 6
const MAX_QUERY = 800

/** Minúsculas y sin tildes, para que "Atención" y "atencion" sean la misma. */
const fold = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

const STOP = new Set([
  'de',
  'del',
  'la',
  'el',
  'los',
  'las',
  'en',
  'con',
  'para',
  'por',
  'una',
  'uno',
  'and',
  'the',
])

const tokens = (text: string): string[] =>
  fold(text)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3 && !STOP.has(token))

/** Solo sirven como ejemplo las que traen requisitos de verdad. */
const usable = (job: Job, excludeId: string | undefined): boolean =>
  job.id !== excludeId &&
  (job.requirements ?? '').trim().length >= MIN_REQUIREMENTS

export function lexicalSimilar(
  jobs: Job[],
  input: SimilarInput,
  limit: number = DEFAULT_LIMIT,
): Job[] {
  const wanted = new Set(tokens(input.title))
  if (wanted.size === 0) return []

  return jobs
    .filter((job) => usable(job, input.excludeId))
    .map((job) => {
      const own = new Set(tokens(job.title))
      let overlap = 0
      for (const token of wanted) if (own.has(token)) overlap += 1
      const sameCategory =
        input.category && job.category === input.category ? 1 : 0
      return { job, score: overlap * 2 + (overlap > 0 ? sameCategory : 0) }
    })
    .filter((hit) => hit.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.job.date_posted.localeCompare(a.job.date_posted) ||
        a.job.id.localeCompare(b.job.id),
    )
    .slice(0, limit)
    .map((hit) => hit.job)
}

export async function similarJobs(
  jobs: Job[],
  input: SimilarInput,
  limit: number = DEFAULT_LIMIT,
): Promise<SimilarResult> {
  const candidates = jobs.filter((job) => usable(job, input.excludeId))

  const query = [input.title, input.description ?? '']
    .join('\n')
    .trim()
    .slice(0, MAX_QUERY)

  try {
    const vector = (await embedTexts([query]))[0]
    if (vector) {
      const vectors = embeddingsFor(
        candidates.map((job) => job.id),
        embedderModel(),
      )
      const ordered = semanticOrder(
        cosineScores(candidates, vectors, vector),
        undefined,
      )
      if (ordered.length > 0) {
        return {
          jobs: ordered.slice(0, limit).map((hit) => hit.job),
          mode: 'semantic',
        }
      }
    }
  } catch {
    // El embedder no contestó: se sigue con las palabras del título.
  }

  return { jobs: lexicalSimilar(jobs, input, limit), mode: 'lexical' }
}
