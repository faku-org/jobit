import { describe, expect, test } from 'bun:test'
import { arcOffset } from './motion.ts'

describe('arcOffset', () => {
  test('parte del desfase y llega a 0', () => {
    expect(arcOffset(200, 40, 0)).toEqual({ x: 200, y: 40 })
    const end = arcOffset(200, 40, 1)
    expect(Math.abs(end.x)).toBeLessThan(1e-9)
    expect(Math.abs(end.y)).toBeLessThan(1e-9)
  })

  test('a mitad de camino se abomba hacia arriba: no es una recta', () => {
    const straight = { x: 100, y: 0 }
    const mid = arcOffset(200, 0, 0.5)
    expect(mid.x).toBeCloseTo(straight.x, 5)
    expect(mid.y).toBeLessThan(-10)
    /* Con el desfase al revés también se abomba hacia arriba. */
    expect(arcOffset(-200, 0, 0.5).y).toBeLessThan(-10)
  })

  test('el abombado tiene tope y sin distancia no hay movimiento', () => {
    expect(arcOffset(2000, 0, 0.5).y).toBeGreaterThanOrEqual(-96.0001)
    expect(arcOffset(0, 0, 0.5)).toEqual({ x: 0, y: 0 })
  })
})
