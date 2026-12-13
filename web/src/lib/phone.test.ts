import { describe, expect, test } from 'bun:test'
import { formatNationalPhone, phoneDigits } from './countries.ts'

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
