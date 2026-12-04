import { cache } from './cache.ts'
import { eventsFilePath, testMinutesOf } from './events.ts'
import { readRows } from './usage.ts'

/**
 * Cuánto tarda la gente en el test de autoconocimiento, según lo que mandaron
 * quienes lo completaron con la casilla de estadísticas prendida. Sale de las
 * filas `test_done` de events.jsonl: cada una lleva el día y los minutos (1 a
 * 60), nunca quién ni cuándo exacto. Con menos de `MIN_SAMPLE` filas no hay
 * promedio que valga la pena mostrar, así que se devuelve `null` y la web usa
 * la estimación fija.
 */

export const DURATION_WINDOW_DAYS = 90
export const DURATION_MIN_SAMPLE = 20
const CACHE_KEY = 'selftest:duration'
/** Una hora: la ventana se corre de a un día, y para una mediana no hace falta
 * más frescura. */
const CACHE_SECONDS = 60 * 60
const DAY_MS = 24 * 60 * 60 * 1000

export interface TestDuration {
  /** Mediana en minutos enteros, o null si no hay muestra suficiente. */
  medianMinutes: number | null
  /** Cuántas filas con minutos entraron en la ventana. */
  n: number
}

const EMPTY: TestDuration = { medianMinutes: null, n: 0 }

const dayOf = (time: number): string =>
  new Date(time).toISOString().slice(0, 10)

/** Pura: dado lo que hay en el archivo, arma el resumen de la ventana. */
export function summarizeDurations(
  rows: unknown[],
  today: Date = new Date(),
): TestDuration {
  const to = dayOf(today.getTime())
  const from = dayOf(today.getTime() - (DURATION_WINDOW_DAYS - 1) * DAY_MS)

  const minutes: number[] = []
  for (const row of rows) {
    if (typeof row !== 'object' || row === null) continue
    const entry = row as Record<string, unknown>
    if (entry.kind !== 'test_done' || typeof entry.day !== 'string') continue
    if (entry.day < from || entry.day > to) continue
    const bucket = testMinutesOf(entry.minutes)
    if (bucket !== null) minutes.push(bucket)
  }

  const n = minutes.length
  if (n < DURATION_MIN_SAMPLE) return { medianMinutes: null, n }

  minutes.sort((a, b) => a - b)
  const mid = Math.floor(n / 2)
  const median =
    n % 2 === 1
      ? (minutes[mid] ?? 0)
      : ((minutes[mid - 1] ?? 0) + (minutes[mid] ?? 0)) / 2
  return { medianMinutes: Math.round(median), n }
}

/** Lo que expone `GET /api/selftest/duration`. Cacheado como los demás agregados
 * públicos; si el archivo no se puede leer, responde vacío y no cachea. */
export async function testDuration(
  today: Date = new Date(),
): Promise<TestDuration> {
  const hit = await cache().get(CACHE_KEY)
  if (hit) return JSON.parse(hit) as TestDuration

  try {
    const rows = await readRows(eventsFilePath())
    const value = summarizeDurations(rows, today)
    await cache().set(CACHE_KEY, JSON.stringify(value), CACHE_SECONDS)
    return value
  } catch (cause) {
    console.error(
      `[jobit] no se pudo leer la duración del test: ${String(cause)}`,
    )
    return EMPTY
  }
}
