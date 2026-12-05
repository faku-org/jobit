/**
 * La cuenta detrás de la vista del analista. La API manda la serie diaria
 * (agregados del tablero); acá se mira qué se movió y hacia dónde apunta si
 * nada cambia. No es un pronóstico: es una recta ajustada a lo que ya pasó, y
 * la pantalla lo dice así.
 */
export interface HistoryDay {
  day: string
  total: number
  withSalary: number
  medianSalary: number | null
  categories: Record<string, number>
}

export interface MarketHistory {
  days: HistoryDay[]
}

export interface Point {
  /** Días desde el primero de la serie: la serie tiene huecos y eso cuenta. */
  x: number
  y: number
}

/** Menos que esto no es una tendencia: es ruido con dos puntos. */
export const MIN_DAYS_FOR_TREND = 7

const DAY_MS = 86_400_000

export const dayIndex = (from: string, day: string): number =>
  Math.round((Date.parse(day) - Date.parse(from)) / DAY_MS)

export function pointsOf(
  days: HistoryDay[],
  value: (day: HistoryDay) => number | null,
): Point[] {
  const first = days[0]
  if (!first) return []
  return days.flatMap((day) => {
    const y = value(day)
    return y === null ? [] : [{ x: dayIndex(first.day, day.day), y }]
  })
}

export interface Line {
  slope: number
  intercept: number
}

/** Mínimos cuadrados. Con menos de dos puntos, o todos en el mismo x, no hay recta. */
export function fitLine(points: Point[]): Line | null {
  const n = points.length
  if (n < 2) return null

  const meanX = points.reduce((sum, p) => sum + p.x, 0) / n
  const meanY = points.reduce((sum, p) => sum + p.y, 0) / n
  const spread = points.reduce((sum, p) => sum + (p.x - meanX) ** 2, 0)
  if (spread === 0) return null

  const slope =
    points.reduce((sum, p) => sum + (p.x - meanX) * (p.y - meanY), 0) / spread
  return { slope, intercept: meanY - slope * meanX }
}

export interface Projection {
  /** Cambio por día, en las unidades de la serie. */
  perDay: number
  /** Dónde cae la recta `horizon` días después del último dato. */
  at: number
  line: Line
}

/**
 * La recta de los últimos `window` días, llevada `horizon` días más allá del
 * último dato. Nunca baja de cero: una cantidad de ofertas no es negativa.
 */
export function project(
  points: Point[],
  horizon: number,
  window = 30,
): Projection | null {
  if (points.length < MIN_DAYS_FOR_TREND) return null
  const lastX = points.at(-1)?.x ?? 0
  const recent = points.filter((p) => p.x > lastX - window)
  const line = fitLine(recent)
  if (!line) return null

  return {
    perDay: line.slope,
    at: Math.max(line.intercept + line.slope * (lastX + horizon), 0),
    line,
  }
}

export interface CategoryMove {
  slug: string
  from: number
  to: number
  delta: number
  /** Cambio relativo; null si antes no había ninguna. */
  change: number | null
}

/**
 * Cuánto cambió cada rubro entre el primer y el último día de la ventana. Ordena
 * por el cambio absoluto, porque un rubro de tres ofertas que pasa a seis es
 * +100% y casi no dice nada.
 */
export function categoryMoves(days: HistoryDay[], window = 30): CategoryMove[] {
  const last = days.at(-1)
  if (!last || days.length < 2) return []

  const lastX = dayIndex(days[0]?.day ?? last.day, last.day)
  const base =
    days.find(
      (day) => dayIndex(days[0]?.day ?? last.day, day.day) >= lastX - window,
    ) ?? days[0]
  if (!base || base.day === last.day) return []

  const slugs = new Set([
    ...Object.keys(base.categories),
    ...Object.keys(last.categories),
  ])
  return [...slugs]
    .map((slug): CategoryMove => {
      const from = base.categories[slug] ?? 0
      const to = last.categories[slug] ?? 0
      return {
        slug,
        from,
        to,
        delta: to - from,
        change: from === 0 ? null : (to - from) / from,
      }
    })
    .filter((move) => move.delta !== 0)
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
}

/**
 * Índice del valor más cercano a `target` en una lista ordenada de menor a
 * mayor (las x de la serie lo están). Empate: el anterior. Vacía: -1.
 */
export function nearestIndex(
  sorted: readonly number[],
  target: number,
): number {
  if (sorted.length === 0) return -1

  let lo = 0
  let hi = sorted.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if ((sorted[mid] ?? 0) < target) lo = mid + 1
    else hi = mid
  }

  if (lo === 0) return 0
  const before = Math.abs((sorted[lo - 1] ?? 0) - target)
  const after = Math.abs((sorted[lo] ?? 0) - target)
  return before <= after ? lo - 1 : lo
}
