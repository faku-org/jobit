import { ITEM_COUNT } from './selfTest.ts'
import type { MessageKey } from './i18n.ts'

/**
 * Cuánto tarda el test de autoconocimiento. Lo que se muestra sale de dos
 * fuentes: el promedio real de quienes lo completaron (`/api/selftest/duration`,
 * solo con muestra suficiente en el servidor) o, si no hay, una estimación fija.
 * Acá vive la estimación, el cronómetro de la sesión y el texto; sin React.
 */

/** Lo que devuelve `GET /api/selftest/duration`. */
export interface TestDuration {
  /** Mediana en minutos enteros, o null si no hay muestra suficiente. */
  medianMinutes: number | null
  n: number
}

/**
 * Tiempo por frase para la estimación de respaldo. Es una suposición de sentido
 * común (leer la frase y elegir una de cinco opciones), no una medición: por eso
 * el texto dice "aproximado" y en cuanto hay datos reales se usan esos.
 * 50 frases × 12 s = 600 s = 10 min.
 */
export const ESTIMATE_SECONDS_PER_ITEM = 12

export const estimatedMinutes = (items: number = ITEM_COUNT): number =>
  Math.round((items * ESTIMATE_SECONDS_PER_ITEM) / 60)

/** El número que va en los títulos: el promedio si existe, si no la estimación. */
export const testMinutes = (duration: TestDuration | null): number =>
  duration?.medianMinutes ?? estimatedMinutes()

type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

/** La frase de tiempo para la pantalla: "Unos 10 min, aproximado" o, con
 * datos, "Unos 12 min (promedio de 41 personas)". */
export function testTimeText(
  duration: TestDuration | null,
  t: Translate,
): string {
  if (duration && duration.medianMinutes !== null) {
    return t('selftest.time.measured', {
      min: duration.medianMinutes,
      n: duration.n,
    })
  }
  return t('selftest.time.estimated', { min: estimatedMinutes() })
}

/** Pausa entre dos respuestas que no cuenta como tiempo de test: alguien que se
 * fue a almorzar no tardó una hora en completarlo. */
export const IDLE_GAP_MS = 5 * 60_000
const MAX_MINUTES = 60

/**
 * El cronómetro de una sesión de respuestas. Suma el tiempo entre respuestas
 * consecutivas, sin los silencios de más de `IDLE_GAP_MS`. Si el test ya tenía
 * respuestas guardadas de otra sesión (`restored`), el tramo medido es incompleto
 * y no se informa: `paceMinutes` devuelve null.
 */
export interface Pace {
  last: number | null
  activeMs: number
  restored: boolean
}

export const startPace = (restored: boolean): Pace => ({
  last: null,
  activeMs: 0,
  restored,
})

export function tickPace(pace: Pace, now: number): Pace {
  if (pace.last === null) return { ...pace, last: now }
  const gap = now - pace.last
  return {
    ...pace,
    last: now,
    activeMs: pace.activeMs + (gap <= IDLE_GAP_MS ? gap : 0),
  }
}

/** Minutos enteros entre 1 y 60 para el evento, o null si no se puede medir. */
export function paceMinutes(pace: Pace): number | null {
  if (pace.restored || pace.last === null) return null
  const minutes = Math.round(pace.activeMs / 60_000)
  return Math.min(Math.max(minutes, 1), MAX_MINUTES)
}
