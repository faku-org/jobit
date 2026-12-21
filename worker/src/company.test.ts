import { describe, expect, test } from 'bun:test'
import { companyDisplayName } from './company.ts'

describe('companyDisplayName', () => {
  test('capitaliza cada palabra cuando no hay mayúsculas', () => {
    expect(companyDisplayName('crapsa uruguay')).toBe('Crapsa Uruguay')
    expect(companyDisplayName('randstad')).toBe('Randstad')
    expect(companyDisplayName('estudio jurídico')).toBe('Estudio Jurídico')
    expect(companyDisplayName('ándice')).toBe('Ándice')
  })

  test('normaliza espacios y respeta los guiones como separadores', () => {
    expect(companyDisplayName('  crapsa   uruguay  ')).toBe('Crapsa Uruguay')
    expect(companyDisplayName('consultora-gestora')).toBe('Consultora-Gestora')
  })

  test('deja intacto lo que ya trae alguna mayúscula', () => {
    expect(companyDisplayName('Acme S.A.')).toBe('Acme S.A.')
    expect(companyDisplayName('UCM')).toBe('UCM')
    expect(companyDisplayName('RE/MAX Unico')).toBe('RE/MAX Unico')
    expect(companyDisplayName('iFood')).toBe('iFood')
  })

  test('null, undefined y vacíos quedan como están', () => {
    expect(companyDisplayName(null)).toBeNull()
    expect(companyDisplayName(undefined)).toBeNull()
    expect(companyDisplayName('')).toBe('')
    expect(companyDisplayName('   ')).toBe('')
  })
})
