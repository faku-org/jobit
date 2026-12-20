import {
  SemanticSearchError,
  fetchSemanticSearch,
  isAbortError,
} from '../../lib/api.ts'
import type { Job } from '../../lib/types.ts'

export const PALETTE_SEARCH_DEBOUNCE_MS = 300
export const PALETTE_SEARCH_MIN_CHARS = 2
export const PALETTE_SEARCH_LIMIT = 5

export type PaletteSearchStatus =
  | 'idle'
  | 'loading'
  | 'ready'
  | 'empty'
  | 'unavailable'
  | 'error'

export type PaletteSearchOutcome =
  | {
      status: PaletteSearchStatus
      jobs: Job[]
      total: number
    }
  | { status: 'aborted'; jobs: Job[]; total: number }

export const IDLE_SEARCH: {
  status: PaletteSearchStatus
  jobs: Job[]
  total: number
} = {
  status: 'idle',
  jobs: [],
  total: 0,
}

/** Menos de dos letras no gasta un pedido ni un vector de la API. */
export const shouldSearch = (query: string): boolean =>
  query.trim().length >= PALETTE_SEARCH_MIN_CHARS

export type SemanticFetcher = (
  q: string,
  limit?: number,
  signal?: AbortSignal,
) => Promise<{ total: number; jobs: Job[] }>

/**
 * Un pedido de la paleta con su resultado ya clasificado. La cancelación no es
 * un error: quien llama descarta `aborted` sin tocar lo que ya mostraba.
 */
export async function runPaletteSearch(
  rawQuery: string,
  signal: AbortSignal,
  fetcher: SemanticFetcher = fetchSemanticSearch,
): Promise<PaletteSearchOutcome> {
  const query = rawQuery.trim()
  if (!shouldSearch(query)) return { ...IDLE_SEARCH }
  try {
    const response = await fetcher(query, PALETTE_SEARCH_LIMIT, signal)
    if (response.jobs.length === 0) {
      return { status: 'empty', jobs: [], total: 0 }
    }
    return {
      status: 'ready',
      jobs: response.jobs,
      total: response.total,
    }
  } catch (error) {
    if (signal.aborted || isAbortError(error)) {
      return { status: 'aborted', jobs: [], total: 0 }
    }
    if (error instanceof SemanticSearchError && error.status === 503) {
      return { status: 'unavailable', jobs: [], total: 0 }
    }
    return { status: 'error', jobs: [], total: 0 }
  }
}
