import { readFile, rename, writeFile } from 'node:fs/promises'
import { db } from './db.ts'
import { eventsFilePath } from './events.ts'
import { statsFilePath } from './stats.ts'
import { clearUsageCache } from './usage.ts'

/**
 * Retención de uso: lo viejo se borra entero, no deja de leerse en silencio.
 *
 * `usage.ts` lee solo la cola de los `.jsonl` (4 MB), así que sin esta poda lo
 * anterior no es que venza: desaparece de los cortes sin que nadie lo haya
 * decidido. Acá el plazo es explícito y el mismo para todo lo que es registro
 * de uso:
 *
 * - 395 días (trece meses) en `events.jsonl` y `stats.jsonl`: quedan las
 *   líneas con día >= corte; las sin día legible se conservan (no se puede
 *   probar que sean viejas y son filas que de todos modos nadie cuenta).
 * - Las mismas filas viejas en `offer_daily` y `service_daily`, que son
 *   contadores agregados por día de esos mismos eventos.
 *
 * Nunca toca `offers`, `services` ni `users`: son el tablero y las cuentas, no
 * el registro. Borrar un contador viejo no borra la oferta que lo originó.
 */

/** Trece meses, en días: el plazo que promete `docs/analytics.md`. */
export const RETENTION_DAYS = 395

const DAY_MS = 86_400_000
const DAY = /^\d{4}-\d{2}-\d{2}$/

/** El primer día que se conserva: `now` menos el plazo, completo. */
export function retentionCutoff(now: Date = new Date()): string {
  return new Date(now.getTime() - RETENTION_DAYS * DAY_MS)
    .toISOString()
    .slice(0, 10)
}

function dayOfLine(line: string): string | null {
  try {
    const row = JSON.parse(line) as Record<string, unknown>
    return typeof row.day === 'string' && DAY.test(row.day) ? row.day : null
  } catch {
    return null
  }
}

/**
 * Reescribe el archivo sin las líneas anteriores al corte y devuelve cuántas
 * sacó. Escritura al archivo temporal del mismo directorio y renombrado, para
 * que un corte de luz a mitad de camino no deje el registro truncado. Un
 * archivo que no existe es el estado normal de un despliegue nuevo: cero.
 */
export async function pruneJsonl(
  path: string,
  cutoff: string,
): Promise<number> {
  let text: string
  try {
    text = await readFile(path, 'utf8')
  } catch {
    return 0
  }

  const kept: string[] = []
  let removed = 0
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue
    const day = dayOfLine(line)
    if (day !== null && day < cutoff) removed += 1
    else kept.push(line)
  }
  if (removed === 0) return 0

  const tmp = `${path}.tmp`
  await writeFile(tmp, kept.length > 0 ? `${kept.join('\n')}\n` : '', 'utf8')
  await rename(tmp, path)
  return removed
}

export interface PruneResult {
  cutoff: string
  events: number
  stats: number
  offer_daily: number
  service_daily: number
}

/** Borra las filas de conteo anteriores al corte. Una tabla que todavía no
 * existe (base recién creada, sin migrar) cuenta cero en vez de romper. */
function pruneDaily(table: string, cutoff: string): number {
  const exists = db()
    .query<{ name: string }, [string]>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    )
    .get(table)
  if (!exists) return 0
  return db().run(`DELETE FROM ${table} WHERE day < ?`, [cutoff]).changes
}

/** La poda completa de una corrida. Idempotente: correrla dos veces el mismo
 * día borra cero la segunda. */
export async function pruneUsage(now: Date = new Date()): Promise<PruneResult> {
  const cutoff = retentionCutoff(now)
  const [events, stats] = await Promise.all([
    pruneJsonl(eventsFilePath(), cutoff),
    pruneJsonl(statsFilePath(), cutoff),
  ])
  clearUsageCache()

  return {
    cutoff,
    events,
    stats,
    offer_daily: pruneDaily('offer_daily', cutoff),
    service_daily: pruneDaily('service_daily', cutoff),
  }
}
