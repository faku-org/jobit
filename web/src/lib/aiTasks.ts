/**
 * Pedidos de IA del navegador, agrupados por tipo de trabajo.
 *
 * - Cada tipo (`TaskKind`) tiene su propia cola de pedidos en vuelo y su caché
 *   de resultados públicos: dos vistas que piden lo mismo comparten una sola
 *   request, y repetir el mismo pedido dentro del TTL no sale de nuevo.
 * - Solo se cachea lo que no lleva datos personales (los datos públicos de una
 *   oferta para el asistente). Preguntas y respuestas del asistente nunca se
 *   guardan en el navegador: viven en la caché de la API, que descarta las que
 *   parecen personales y no guarda la pregunta.
 */
export type AiTaskKind = 'faq-info'

const CACHE_TTL_MS = 60_000

interface CacheEntry {
  value: unknown
  expiresAt: number
}

const caches = new Map<AiTaskKind, Map<string, CacheEntry>>()
const inflight = new Map<AiTaskKind, Map<string, Promise<unknown>>>()

const bucket = <T>(
  store: Map<AiTaskKind, Map<string, T>>,
  kind: AiTaskKind,
): Map<string, T> => {
  let found = store.get(kind)
  if (!found) {
    found = new Map<string, T>()
    store.set(kind, found)
  }
  return found
}

export interface AiTaskOptions<T> {
  /** 0 = sin caché; default 60 s. */
  cacheMs?: number
  /** Si devuelve false, el resultado no se guarda (por ejemplo, un error). */
  cacheIf?: (value: T) => boolean
}

export function runAiTask<T>(
  kind: AiTaskKind,
  key: string,
  work: () => Promise<T>,
  options: AiTaskOptions<T> = {},
): Promise<T> {
  const cacheMs = options.cacheMs ?? CACHE_TTL_MS
  const byKindCache = bucket(caches, kind)

  if (cacheMs > 0) {
    const hit = byKindCache.get(key)
    if (hit) {
      if (hit.expiresAt > Date.now()) return Promise.resolve(hit.value as T)
      byKindCache.delete(key)
    }
  }

  const byKindInflight = bucket(inflight, kind)
  const running = byKindInflight.get(key)
  if (running) return running as Promise<T>

  const task = Promise.resolve()
    .then(work)
    .then((value) => {
      if (cacheMs > 0 && (options.cacheIf ? options.cacheIf(value) : true)) {
        byKindCache.set(key, {
          value,
          expiresAt: Date.now() + cacheMs,
        })
      }
      return value
    })
    .finally(() => {
      if (byKindInflight.get(key) === task) byKindInflight.delete(key)
    })

  byKindInflight.set(key, task)
  return task
}

/** Solo los tests: vacía colas y cachés. */
export function resetAiTasks(): void {
  caches.clear()
  inflight.clear()
}
