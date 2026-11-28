import { RedisClient } from 'bun'

/**
 * Caché de respuestas caras de recomputar, con dos respaldos: la memoria del
 * proceso (siempre) y Redis (solo si hay `REDIS_URL`).
 *
 * El tablero no pasa por acá: `store.ts` y `feed.ts` ya cachean en memoria por
 * mtime y su camino caliente no toca disco. Esto es para lo que cuesta una ida
 * y vuelta a otro servicio, hoy el vector de una consulta de búsqueda.
 *
 * Falla abierto: si Redis no contesta, se sigue con la memoria y el resultado
 * es el mismo, solo que no se comparte entre procesos ni sobrevive a un
 * reinicio. Nunca guarda nada por persona: las claves son hashes y los
 * valores caducan.
 */
export interface Cache {
  get(key: string): Promise<string | null>
  set(key: string, value: string, ttlSeconds: number): Promise<void>
  clear(): void
}

const MAX_ENTRIES = 500

/** El de memoria: un Map con vencimiento y un tope que suelta lo más viejo. */
export function memoryCache(now: () => number = Date.now): Cache {
  const entries = new Map<string, { value: string; expires: number }>()

  return {
    async get(key) {
      const hit = entries.get(key)
      if (!hit) return null
      if (hit.expires <= now()) {
        entries.delete(key)
        return null
      }
      return hit.value
    },
    async set(key, value, ttlSeconds) {
      entries.delete(key)
      entries.set(key, { value, expires: now() + ttlSeconds * 1000 })
      if (entries.size > MAX_ENTRIES) {
        const oldest = entries.keys().next().value
        if (oldest !== undefined) entries.delete(oldest)
      }
    },
    clear() {
      entries.clear()
    },
  }
}

interface RedisLike {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<unknown>
  expire(key: string, seconds: number): Promise<unknown>
}

/**
 * Redis con memoria detrás. Cada operación que falla se anota una vez y cae a
 * la memoria, así una caída de Redis no se vuelve un error en la búsqueda.
 */
export function layered(redis: RedisLike | null, memory: Cache): Cache {
  let warned = false
  const fallback = (cause: unknown): void => {
    if (warned) return
    warned = true
    console.error(
      `[jobit] Redis no responde, sigo con la caché en memoria: ${String(cause)}`,
    )
  }

  return {
    async get(key) {
      const local = await memory.get(key)
      if (local !== null || !redis) return local
      try {
        return await redis.get(key)
      } catch (cause) {
        fallback(cause)
        return null
      }
    },
    async set(key, value, ttlSeconds) {
      await memory.set(key, value, ttlSeconds)
      if (!redis) return
      try {
        await redis.set(key, value)
        await redis.expire(key, ttlSeconds)
      } catch (cause) {
        fallback(cause)
      }
    },
    clear: () => memory.clear(),
  }
}

const redisUrl = (): string => (process.env.REDIS_URL ?? '').trim()

export const redisEnabled = (): boolean => redisUrl() !== ''

let shared: Cache | null = null

/** La caché del proceso: con Redis si `REDIS_URL` está, solo memoria si no. */
export function cache(): Cache {
  if (shared) return shared

  let redis: RedisLike | null = null
  if (redisEnabled()) {
    try {
      redis = new RedisClient(redisUrl())
    } catch (cause) {
      console.error(`[jobit] REDIS_URL no sirve, uso memoria: ${String(cause)}`)
    }
  }
  shared = layered(redis, memoryCache())
  return shared
}

/** Solo para los tests: la próxima llamada vuelve a leer el entorno. */
export function resetCache(): void {
  shared?.clear()
  shared = null
}
