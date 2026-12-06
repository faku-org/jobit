import { describe, expect, test } from 'bun:test'
import {
  hiddenDistance,
  projectScroll,
  settleTarget,
} from './useScrollFollow.ts'

describe('settleTarget', () => {
  test('sin velocidad se asienta del lado más cercano', () => {
    expect(settleTarget(10, 0, 80)).toBe(0)
    expect(settleTarget(60, 0, 80)).toBe(80)
  })

  test('un tirón corto hacia arriba la muestra aunque se movió poco', () => {
    expect(settleTarget(60, -400, 80)).toBe(0)
  })

  test('un tirón hacia abajo la oculta aunque se movió poco', () => {
    expect(settleTarget(10, 400, 80)).toBe(80)
  })

  test('la proyección sigue el signo de la velocidad', () => {
    expect(projectScroll(100)).toBeGreaterThan(0)
    expect(projectScroll(-100)).toBeLessThan(0)
  })
})

describe('hiddenDistance', () => {
  test('oculta la barra entera, incluido el margen del safe area del iPhone', () => {
    // 64px de barra, 12px de borde más 34px de safe area abajo.
    const distance = hiddenDistance(64, 46)
    expect(distance).toBeGreaterThanOrEqual(64 + 46)
  })

  test('sin borde inferior calculado no vale menos que la barra', () => {
    expect(hiddenDistance(64, Number.NaN)).toBeGreaterThanOrEqual(64)
  })
})
