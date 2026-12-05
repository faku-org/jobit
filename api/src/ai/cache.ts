import { createHash } from 'node:crypto'
import { cacheTtlMs } from './config.ts'

/**
 * Caché de respuestas de IA, en memoria. Repetir el mismo pedido no vuelve a
 * pagar al proveedor: el mismo borrador para el mismo puesto, la misma pregunta
 * sobre la misma oferta.
 *
 * - La clave es un hash de las partes del pedido: ni la pregunta de quien
 *   consulta ni el texto de la empresa quedan guardados como clave. Lo único que
 *   se guarda es la respuesta, que ya es pública (cita ofertas publicadas) o es
 *   de la propia empresa.
 * - Es de este proceso y se pierde al reiniciar. No toca disco ni base: no es
 *   `store.ts`, que es la caché de jobs.json.
 * - Vence por tiempo (`AI_CACHE_TTL_MS`, 1 hora por defecto) y tiene tope de
 *   entradas, como `limit.ts`, para que no sea la forma de llenar la memoria.
 */
const MAX_ENTRIES = 2_000

interface Entry {
  value: unknown
  expiresAt: number
}

const entries = new Map<string, Entry>()

/** Hash estable de las partes; el separador evita que `['ab','c']` y `['a','bc']`
 * den la misma clave. */
export function cacheKey(...parts: string[]): string {
  const hash = createHash('sha256')
  for (const part of parts) {
    hash.update(part)
    hash.update('\u0000')
  }
  return hash.digest('hex')
}

export function cacheGet<T>(key: string, now: number = Date.now()): T | null {
  const entry = entries.get(key)
  if (!entry) return null
  if (entry.expiresAt <= now) {
    entries.delete(key)
    return null
  }
  return entry.value as T
}

export function cacheSet(
  key: string,
  value: unknown,
  now: number = Date.now(),
): void {
  if (entries.size >= MAX_ENTRIES && !entries.has(key)) {
    for (const [stale, entry] of entries) {
      if (entry.expiresAt <= now) entries.delete(stale)
    }
    // Si no alcanzó, cae la más vieja: el orden de inserción la delata.
    if (entries.size >= MAX_ENTRIES) {
      const oldest = entries.keys().next()
      if (!oldest.done) entries.delete(oldest.value)
    }
  }
  entries.set(key, { value, expiresAt: now + cacheTtlMs() })
}

/** Solo los tests: las entradas vencen solas. */
export function resetCache(): void {
  entries.clear()
}

export const cacheSize = (): number => entries.size
