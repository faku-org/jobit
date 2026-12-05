import { describe, expect, test } from 'bun:test'
import { heatScale } from './heatmap.ts'

describe('heatScale', () => {
  test('los cortes van por la raíz cuadrada del máximo', () => {
    const scale = heatScale([
      { name: 'max', count: 100 },
      { name: 'a', count: 4 },
      { name: 'b', count: 16 },
      { name: 'c', count: 36 },
      { name: 'd', count: 64 },
    ])
    expect(scale.steps).toBe(5)
    expect(scale.levels.get('a')).toBe(1)
    expect(scale.levels.get('b')).toBe(2)
    expect(scale.levels.get('c')).toBe(3)
    expect(scale.levels.get('d')).toBe(4)
    expect(scale.levels.get('max')).toBe(5)
  })

  test('sin ofertas todo queda en nivel 0 y no hay tramos', () => {
    const scale = heatScale([
      { name: 'Rocha', count: 0 },
      { name: 'Artigas', count: 0 },
    ])
    expect(scale.levels.get('Rocha')).toBe(0)
    expect(scale.bins).toEqual([])
  })

  test('el departamento con más ofertas llega al último nivel', () => {
    const rows = [
      { name: 'Montevideo', count: 900 },
      { name: 'Rocha', count: 4 },
      { name: 'Artigas', count: 200 },
      { name: 'Salto', count: 0 },
    ]
    const scale = heatScale(rows)
    expect(scale.levels.get('Montevideo')).toBe(scale.steps)
    expect(scale.levels.get('Salto')).toBe(0)
    expect(scale.levels.get('Rocha')).toBeLessThan(
      scale.levels.get('Artigas') ?? 0,
    )
  })

  test('el nivel nunca baja cuando sube el conteo', () => {
    const rows = [1, 3, 3, 8, 15, 40, 40, 90, 300, 310].map((count, index) => ({
      name: `d${index}`,
      count,
    }))
    const scale = heatScale(rows)
    const sorted = [...rows].sort((a, b) => a.count - b.count)
    for (let i = 1; i < sorted.length; i++) {
      const prev = scale.levels.get(sorted[i - 1]?.name ?? '') ?? 0
      const current = scale.levels.get(sorted[i]?.name ?? '') ?? 0
      expect(current).toBeGreaterThanOrEqual(prev)
    }
  })

  test('la leyenda cubre cada nivel usado con su rango', () => {
    const rows = [2, 5, 9, 20, 50, 120].map((count, index) => ({
      name: `d${index}`,
      count,
    }))
    const scale = heatScale(rows)
    for (const row of rows) {
      const level = scale.levels.get(row.name) ?? 0
      const bin = scale.bins.find((entry) => entry.level === level)
      expect(bin).toBeDefined()
      expect(row.count).toBeGreaterThanOrEqual(bin?.min ?? Infinity)
      expect(row.count).toBeLessThanOrEqual(bin?.max ?? -Infinity)
    }
  })
})
