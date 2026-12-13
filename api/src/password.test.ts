import { describe, expect, test } from 'bun:test'
import {
  checkPassword,
  containsCi,
  containsDate,
  isUruguayanCi,
} from './password.ts'

/** Cédula de ejemplo: cuerpo 1234567, verificador 2 (la suma da 148). */
const CI_FULL = '12345672'

describe('cédula uruguaya', () => {
  test('el verificador se calcula como el registro', () => {
    expect(isUruguayanCi(CI_FULL)).toBe(true)
    expect(isUruguayanCi('12345670')).toBe(false)
    /** Siete dígitos: el cuerpo se completa con un cero a la izquierda. */
    expect(isUruguayanCi('2345674')).toBe(true)
    /** Segundo vector, calculado a mano: 4·2+6·9+3·8+0·7+2·6+5·3+7·4 = 141,
     * verificador 9. (4630257 es el cuerpo; la secuencia completa es 4.630.257-9.) */
    expect(isUruguayanCi('46302579')).toBe(true)
    expect(isUruguayanCi('46302575')).toBe(false)
    expect(containsCi('clave-4.630.257-9-uy')).toBe(true)
  })

  test('se encuentra adentro de una contraseña, con o sin separadores', () => {
    expect(containsCi(`clave-${CI_FULL}-uy`)).toBe(true)
    expect(containsCi('clave12345672uy')).toBe(true)
    expect(containsCi('la-clave-1.234.567-2-suena')).toBe(true)
    expect(containsCi('una-clave-larga-sin-cedula')).toBe(false)
  })
})

describe('fechas tipo cumpleaños', () => {
  test('formatos separados', () => {
    expect(containsDate('festejo-15/08/1990')).toBe(true)
    expect(containsDate('festejo 1990-08-15')).toBe(true)
    expect(containsDate('festejo15081990')).toBe(true)
    expect(containsDate('festejo150890')).toBe(true)
  })

  test('no toda corrida de números es una fecha', () => {
    expect(containsDate('sin-numeros')).toBe(false)
    expect(containsDate('dia-32/13/1990')).toBe(false)
  })
})

describe('la política completa', () => {
  const context = { companyName: 'Acme S.A.', email: 'rrhh@acme.com.uy' }

  test('rechaza la cédula, la fecha, el nombre, el correo y las comunes', () => {
    expect(checkPassword(`MiClave${CI_FULL}Segura`, context).ok).toBe(false)
    expect(checkPassword('MiClave15/08/1990Segura', context).ok).toBe(false)
    expect(checkPassword('AcmeSA-segura-2026', context).ok).toBe(false)
    expect(checkPassword('rrhh-segura-2026!', context).ok).toBe(false)
    expect(checkPassword('password123', context).ok).toBe(false)
    expect(checkPassword('1234567890', context).ok).toBe(false)
  })

  test('acepta una contraseña que no lleva nada de eso', () => {
    expect(checkPassword('Tr0pico!Marea-48sol', context).ok).toBe(true)
  })

  test('sin contexto no conoce el nombre ni el correo', () => {
    expect(checkPassword('AcmeSA-segura-2026').ok).toBe(true)
  })

  test('sigue exigiendo largo y variedad', () => {
    expect(checkPassword('corta').ok).toBe(false)
    expect(checkPassword('solominusculasss').ok).toBe(false)
  })
})
