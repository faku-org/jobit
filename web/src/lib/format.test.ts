import { describe, expect, test } from 'bun:test'
import { formatScrapedAt, withFinalPeriod } from './format.ts'

describe('withFinalPeriod', () => {
  test('agrega el punto cuando la frase no lo trae', () => {
    expect(withFinalPeriod('actualizados el 12 de diciembre')).toBe(
      'actualizados el 12 de diciembre.',
    )
  })

  test('no duplica el punto de una hora Intl ("p. m.")', () => {
    const stamp = formatScrapedAt('2026-12-12T15:30:00')
    expect(stamp.endsWith('p. m.')).toBe(true)

    const footer = `actualizados el ${withFinalPeriod(stamp)} No es una estadística oficial.`
    expect(footer).toContain('p. m. No es una estadística oficial.')
    expect(footer).not.toContain('..')
  })

  test('colapsa puntos repetidos y respeta otros cierres', () => {
    expect(withFinalPeriod('a las 03:30 p. m..')).toBe('a las 03:30 p. m.')
    expect(withFinalPeriod('¿Seguro?')).toBe('¿Seguro?')
    expect(withFinalPeriod('¡Mirá!')).toBe('¡Mirá!')
  })

  test('una cadena vacía queda vacía', () => {
    expect(withFinalPeriod('')).toBe('')
    expect(withFinalPeriod(formatScrapedAt('no-es-una-fecha'))).toBe('')
  })
})
