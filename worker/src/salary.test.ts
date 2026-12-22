import { describe, expect, test } from 'bun:test'
import { monthlyPayOf } from './salary.ts'

const pay = (min: number | null, max: number | null = min) =>
  monthlyPayOf({ salary: { min, max, currency: 'UYU' } })

describe('monthlyPayOf', () => {
  test('lee el piso del rango y descarta lo que no es creíble', () => {
    expect(pay(30_000, 40_000)).toBe(30_000)
    expect(pay(null, 40_000)).toBe(40_000)
    expect(pay(500)).toBeNull()
    expect(pay(5_000_000)).toBeNull()
  })

  test('el relleno de los formularios no cuenta como sueldo', () => {
    expect(pay(111_111)).toBeNull()
    expect(pay(11_111)).toBeNull()
    expect(pay(111_000)).toBe(111_000)
  })
})
