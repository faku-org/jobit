import { describe, expect, test } from 'bun:test'
import {
  type HistoryDay,
  categoryMoves,
  fitLine,
  nearestIndex,
  pointsOf,
  project,
} from './analyst.ts'

const day = (
  date: string,
  total: number,
  categories: Record<string, number> = {},
): HistoryDay => ({
  day: date,
  total,
  withSalary: 0,
  medianSalary: null,
  categories,
})

const series = (count: number, start = 100, step = 2): HistoryDay[] =>
  Array.from({ length: count }, (_, i) =>
    day(`2026-11-${String(i + 1).padStart(2, '0')}`, start + step * i),
  )

describe('fitLine', () => {
  test('encuentra la recta exacta de una serie lineal', () => {
    const line = fitLine([
      { x: 0, y: 10 },
      { x: 1, y: 12 },
      { x: 2, y: 14 },
    ])
    expect(line?.slope).toBeCloseTo(2)
    expect(line?.intercept).toBeCloseTo(10)
  })

  test('sin dos puntos distintos no hay recta', () => {
    expect(fitLine([])).toBeNull()
    expect(fitLine([{ x: 1, y: 1 }])).toBeNull()
    expect(
      fitLine([
        { x: 1, y: 1 },
        { x: 1, y: 5 },
      ]),
    ).toBeNull()
  })
})

describe('pointsOf', () => {
  test('mide x en días desde el primero y respeta los huecos', () => {
    const days = [day('2026-11-01', 5), day('2026-11-04', 9)]
    expect(pointsOf(days, (entry) => entry.total)).toEqual([
      { x: 0, y: 5 },
      { x: 3, y: 9 },
    ])
  })

  test('salta los días sin valor', () => {
    const days = [day('2026-11-01', 5), day('2026-11-02', 6)]
    expect(
      pointsOf(days, (entry) => (entry.total > 5 ? entry.total : null)),
    ).toEqual([{ x: 1, y: 6 }])
  })
})

describe('project', () => {
  test('con menos de siete días no proyecta', () => {
    expect(
      project(
        pointsOf(series(6), (d) => d.total),
        14,
      ),
    ).toBeNull()
  })

  test('lleva la recta hacia adelante desde el último dato', () => {
    const result = project(
      pointsOf(series(10), (d) => d.total),
      10,
    )
    expect(result?.perDay).toBeCloseTo(2)
    /* El día 9 vale 118; diez días después, 138. */
    expect(result?.at).toBeCloseTo(138)
  })

  test('una serie que cae no baja de cero', () => {
    const result = project(
      pointsOf(series(10, 20, -5), (d) => d.total),
      30,
    )
    expect(result?.at).toBe(0)
  })
})

describe('categoryMoves', () => {
  test('ordena por el cambio absoluto y marca lo que no existía', () => {
    const days = [
      day('2026-11-01', 0, { ventas: 10, tecnologia: 3, oficios: 4 }),
      day('2026-11-20', 0, { ventas: 12, tecnologia: 9, oficios: 4, salud: 2 }),
    ]
    expect(categoryMoves(days)).toEqual([
      { slug: 'tecnologia', from: 3, to: 9, delta: 6, change: 2 },
      { slug: 'ventas', from: 10, to: 12, delta: 2, change: 0.2 },
      { slug: 'salud', from: 0, to: 2, delta: 2, change: null },
    ])
  })

  test('con un solo día no hay con qué comparar', () => {
    expect(categoryMoves([day('2026-11-01', 1, { ventas: 1 })])).toEqual([])
  })
})

describe('nearestIndex', () => {
  test('sin puntos no hay índice', () => {
    expect(nearestIndex([], 3)).toBe(-1)
  })

  test('elige el más cercano, también con huecos en la serie', () => {
    const xs = [0, 1, 5, 6, 20]
    expect(nearestIndex(xs, 0)).toBe(0)
    expect(nearestIndex(xs, 2)).toBe(1)
    expect(nearestIndex(xs, 3.9)).toBe(2)
    expect(nearestIndex(xs, 4.1)).toBe(2)
    expect(nearestIndex(xs, 12)).toBe(3)
    expect(nearestIndex(xs, 19)).toBe(4)
  })

  test('fuera de rango se queda en los extremos', () => {
    expect(nearestIndex([2, 4, 6], -10)).toBe(0)
    expect(nearestIndex([2, 4, 6], 100)).toBe(2)
  })

  test('en empate gana el anterior', () => {
    expect(nearestIndex([0, 2], 1)).toBe(0)
  })
})
