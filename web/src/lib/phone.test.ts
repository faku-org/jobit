import { describe, expect, test } from 'bun:test'
import {
  caretAfterDigits,
  formatNationalPhone,
  phoneDigits,
} from './countries.ts'

describe('teléfono con separación para leer', () => {
  test('móvil uruguayo 3-3-3', () => {
    expect(formatNationalPhone('098232233', 'UY')).toBe('098 232 233')
    expect(formatNationalPhone('99123456', 'UY')).toBe('99 123 456')
  })

  test('fijo uruguayo: capitales 4-4, interior 3-4', () => {
    expect(formatNationalPhone('24001234', 'UY')).toBe('2400 1234')
    expect(formatNationalPhone('47221234', 'UY')).toBe('472 21234')
  })

  test('mientras se escribe, separa lo que hay', () => {
    expect(formatNationalPhone('0982', 'UY')).toBe('098 2')
    expect(formatNationalPhone('', 'UY')).toBe('')
  })

  test('otros países por su formato habitual', () => {
    expect(formatNationalPhone('2025550123', 'US')).toBe('202 555 0123')
    expect(formatNationalPhone('612345678', 'ES')).toBe('612 345 678')
  })

  test('los dígitos son lo que se guarda', () => {
    expect(phoneDigits('098 232 233')).toBe('098232233')
    expect(phoneDigits('+598 99 123 456')).toBe('59899123456')
  })
})

describe('cursor al reformatear mientras se escribe', () => {
  const shown = '098 232 233'

  test('queda después del mismo dígito, no al final', () => {
    expect(caretAfterDigits(shown, 1)).toBe(1)
    expect(caretAfterDigits(shown, 3)).toBe(3)
    expect(caretAfterDigits(shown, 4)).toBe(5)
    expect(caretAfterDigits(shown, 6)).toBe(7)
    expect(caretAfterDigits(shown, 9)).toBe(11)
  })

  test('borrar en el medio lo deja donde estaba el dedo', () => {
    // Escribiendo "098|2" el cursor va tras el 2, justo antes del próximo grupo.
    expect(shown.slice(0, caretAfterDigits(shown, 4))).toBe('098 2')
    // Borrando el espacio de separación no salta de grupo.
    expect(caretAfterDigits(shown, 3)).toBe(3)
  })

  test('bordes: cero dígitos al principio, de más al final', () => {
    expect(caretAfterDigits(shown, 0)).toBe(0)
    expect(caretAfterDigits(shown, 99)).toBe(shown.length)
    expect(caretAfterDigits('', 3)).toBe(0)
  })
})
