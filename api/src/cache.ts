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
  /** Descarta la conexión: la próxima operación abre una nueva. */
  reset?(): void
}

export interface LayerOptions {
  /** Cuánto se espera a Redis antes de seguir sin él. */
  timeoutMs?: number
  /** Tras una falla, cuánto se lo deja en paz antes de volver a probar. */
  cooldownMs?: number
  now?: () => number
}

const REDIS_TIMEOUT_MS = 250
const REDIS_COOLDOWN_MS = 15_000

const within = <T>(work: Promise<T>, ms: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Redis no contestó en ${ms} ms`)),
      ms,
    )
    work.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (cause: unknown) => {
        clearTimeout(timer)
        reject(cause)
      },
    )
  })

/**
 * Redis con memoria detrás. Una operación que falla o tarda de más se anota
 * (una vez por caída), descarta la conexión y deja a Redis fuera unos
 * segundos: la búsqueda nunca espera a un Redis caído ni lo paga en cada
 * pedido, y cuando vuelve, la próxima prueba abre una conexión nueva.
 */
export function layered(
  redis: RedisLike | null,
  memory: Cache,
  options: LayerOptions = {},
): Cache {
  const timeoutMs = options.timeoutMs ?? REDIS_TIMEOUT_MS
  const cooldownMs = options.cooldownMs ?? REDIS_COOLDOWN_MS
  const now = options.now ?? Date.now
  let downUntil = 0
  let warned = false

  /** Corre una operación contra Redis; `undefined` si no se pudo. */
  const guarded = async <T>(
    operation: (client: RedisLike) => Promise<T>,
  ): Promise<T | undefined> => {
    if (!redis || now() < downUntil) return undefined
    try {
      const value = await within(operation(redis), timeoutMs)
      warned = false
      return value
    } catch (cause) {
      downUntil = now() + cooldownMs
      try {
        redis.reset?.()
      } catch {
        /** Una conexión que no se deja cerrar ya está perdida. */
      }
      if (!warned) {
        warned = true
        console.error(
          `[jobit] Redis no responde, sigo con la caché en memoria: ${String(cause)}`,
        )
      }
      return undefined
    }
  }

  return {
    async get(key) {
      const local = await memory.get(key)
      if (local !== null) return local
      return (await guarded((client) => client.get(key))) ?? null
    },
    async set(key, value, ttlSeconds) {
      await memory.set(key, value, ttlSeconds)
      await guarded(async (client) => {
        await client.set(key, value)
        await client.expire(key, ttlSeconds)
      })
    },
    clear: () => memory.clear(),
  }
}

/**
 * El cliente de Bun, abierto al primer uso. Después de agotar sus
 * reconexiones queda cerrado para siempre, así que `reset` lo suelta y la
 * próxima operación abre otro.
 */
function bunRedis(url: string): RedisLike {
  let client: RedisClient | null = null
  const current = (): RedisClient => (client ??= new RedisClient(url))

  return {
    get: (key) => current().get(key),
    set: (key, value) => current().set(key, value),
    expire: (key, seconds) => current().expire(key, seconds),
    reset() {
      const old = client
      client = null
      old?.close()
    },
  }
}

const redisUrl = (): string => (process.env.REDIS_URL ?? '').trim()

export const redisEnabled = (): boolean => redisUrl() !== ''

let shared: Cache | null = null

/** La caché del proceso: con Redis si `REDIS_URL` está, solo memoria si no. */
export function cache(): Cache {
  if (shared) return shared

  shared = layered(redisEnabled() ? bunRedis(redisUrl()) : null, memoryCache())
  return shared
}

/** Solo para los tests: la próxima llamada vuelve a leer el entorno. */
export function resetCache(): void {
  shared?.clear()
  shared = null
}
