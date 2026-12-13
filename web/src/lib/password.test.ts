import { describe, expect, test } from 'bun:test'
import {
  containsCi,
  containsDate,
  passwordOk,
  passwordRules,
  passwordStrength,
} from './password.ts'

const context = { companyName: 'Acme S.A.', email: 'rrhh@acme.com.uy' }

describe('política de contraseñas del alta', () => {
  test('rechaza cédula uruguaya con y sin separadores', () => {
    expect(containsCi('clave12345672uy')).toBe(true)
    expect(containsCi('clave-1.234.567-2-uy')).toBe(true)
    expect(passwordOk('Clave12345672Segura', context)).toBe(false)
  })

  test('rechaza fechas de cumpleaños en sus formatos', () => {
    expect(containsDate('festejo-15/08/1990')).toBe(true)
    expect(containsDate('festejo1990-08-15')).toBe(true)
    expect(containsDate('festejo15081990')).toBe(true)
    expect(passwordOk('Clave15/08/1990Segura', context)).toBe(false)
  })

  test('rechaza el nombre de la empresa y la parte local del correo', () => {
    expect(passwordOk('AcmeSegura-2026clave', context)).toBe(false)
    expect(passwordOk('rrhhSegura-2026clave', context)).toBe(false)
  })

  test('rechaza las más usadas, incluso adentro de otra', () => {
    expect(passwordOk('password123', context)).toBe(false)
    expect(passwordOk('password123clave', context)).toBe(false)
  })

  test('sin contexto no se aplican las reglas personales', () => {
    expect(passwordOk('AcmeSegura-2026clave')).toBe(true)
    expect(passwordRules('AcmeSegura-2026clave')).toHaveLength(2)
  })

  test('acepta una contraseña limpia y la marca fuerte', () => {
    expect(passwordOk('Tr0pico!Marea-48sol', context)).toBe(true)
    expect(passwordStrength('Tr0pico!Marea-48sol', context).level).toBe(
      'strong',
    )
  })

  test('lo que no cumple la política nunca pasa de débil', () => {
    expect(passwordStrength('Clave12345672Segura', context).level).toBe('weak')
    expect(passwordStrength('').score).toBe(0)
  })
})
