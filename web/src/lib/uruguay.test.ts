import { describe, expect, test } from 'bun:test'
import { DEPARTMENTS } from '@jobit/worker/departments'
import { DEPARTMENT_SHAPES, URUGUAY_VIEWBOX } from './uruguay.ts'

describe('mapa esquemático de Uruguay', () => {
  test('tiene un polígono por cada departamento, con el mismo nombre', () => {
    const names = DEPARTMENT_SHAPES.map((shape) => shape.name).sort()
    expect(names).toEqual([...DEPARTMENTS].sort())
  })

  test('cada forma es un path cerrado dentro del viewBox', () => {
    const [, , width, height] = URUGUAY_VIEWBOX.split(' ').map(Number)
    for (const shape of DEPARTMENT_SHAPES) {
      expect(shape.d.startsWith('M')).toBe(true)
      expect(shape.d.endsWith('Z')).toBe(true)
      const pairs = shape.d
        .slice(1, -1)
        .split('L')
        .map((pair) => pair.trim().split(' ').map(Number))
      for (const [x, y] of pairs) {
        expect(x).toBeGreaterThanOrEqual(0)
        expect(x).toBeLessThanOrEqual(width ?? 0)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(y).toBeLessThanOrEqual(height ?? 0)
      }
    }
  })
})
