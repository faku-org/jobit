/**
 * Niveles del mapa de calor de Mercado. La escala es por cuantiles de los
 * departamentos que tienen ofertas: con lineal, Montevideo se come casi todo el
 * tablero y el resto quedaría pintado del mismo color. Sin ofertas, nivel 0.
 */

export interface HeatRow {
  name: string
  count: number
}

export interface HeatBin {
  level: number
  min: number
  max: number
}

export interface HeatScale {
  /** Nivel 0 (sin ofertas) a `steps` (los más cargados), por nombre. */
  levels: ReadonlyMap<string, number>
  /** Rango de conteos que cae en cada nivel usado, para la leyenda. */
  bins: HeatBin[]
  steps: number
}

export function heatScale(rows: readonly HeatRow[], steps = 5): HeatScale {
  const positive = rows
    .map((row) => row.count)
    .filter((count) => count > 0)
    .sort((a, b) => a - b)

  /** Cortes en los cuantiles i/steps de los valores positivos. */
  const cuts = Array.from({ length: steps - 1 }, (_, index) => {
    const at = Math.floor(((index + 1) * positive.length) / steps)
    return positive[Math.min(at, positive.length - 1)] ?? 0
  })

  const levelOf = (count: number): number => {
    if (count <= 0) return 0
    let level = 1
    for (const cut of cuts) if (count >= cut) level++
    return Math.min(level, steps)
  }

  const levels = new Map<string, number>()
  const ranges = new Map<number, { min: number; max: number }>()
  for (const row of rows) {
    const level = levelOf(row.count)
    levels.set(row.name, level)
    if (level === 0) continue
    const range = ranges.get(level)
    if (!range) ranges.set(level, { min: row.count, max: row.count })
    else {
      range.min = Math.min(range.min, row.count)
      range.max = Math.max(range.max, row.count)
    }
  }

  const bins = [...ranges.entries()]
    .map(([level, range]) => ({ level, ...range }))
    .sort((a, b) => a.level - b.level)

  return { levels, bins, steps }
}
