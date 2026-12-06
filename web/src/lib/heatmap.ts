/**
 * Niveles del mapa de calor de Mercado. Cinco pasos por la raíz cuadrada del
 * máximo (cortes en 0,2 · 0,4 · 0,6 · 0,8): con pasos lineales Montevideo pinta
 * el último y los otros dieciocho quedan iguales. Sin ofertas, nivel 0.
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
  /** Nivel 0 (sin ofertas) a `steps` (el que más tiene), por nombre. */
  levels: ReadonlyMap<string, number>
  /** Rango de conteos que cae en cada nivel usado, para la leyenda. */
  bins: HeatBin[]
  steps: number
}

const STEPS = 5

export function heatScale(rows: readonly HeatRow[]): HeatScale {
  const top = Math.max(0, ...rows.map((row) => row.count))

  const levelOf = (count: number): number => {
    if (count <= 0 || top <= 0) return 0
    const ratio = Math.sqrt(count / top)
    return Math.min(STEPS, Math.max(1, Math.ceil(ratio * STEPS - 1e-9)))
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

  return { levels, bins, steps: STEPS }
}
