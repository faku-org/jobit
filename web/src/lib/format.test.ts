import { describe, expect, test } from 'bun:test'
import {
  formatScrapedAt,
  isNotYetOpen,
  opensOn,
  withFinalPeriod,
} from './format.ts'

const NOW = Date.parse('2026-12-12T12:00:00Z')

describe('apertura futura', () => {
  test('la apertura es a medianoche de Uruguay, no de UTC', () => {
    // 25 de enero a las 22 h de Uruguay: todavía no abrió.
    const evening = Date.parse('2027-01-25T22:00:00-03:00')
    expect(isNotYetOpen('2027-01-26T00:00:00.000Z', evening)).toBe(true)
    // 26 de enero a la 00:01 de Uruguay: ya abrió.
    const justAfter = Date.parse('2027-01-26T00:01:00-03:00')
    expect(isNotYetOpen('2027-01-26T00:00:00.000Z', justAfter)).toBe(false)
  })

  test('isNotYetOpen solo cuando la apertura es posterior a ahora', () => {
    expect(isNotYetOpen('2027-01-26T00:00:00.000Z', NOW)).toBe(true)
    expect(isNotYetOpen('2026-12-01T00:00:00.000Z', NOW)).toBe(false)
    expect(isNotYetOpen('2026-12-12T12:00:00Z', NOW)).toBe(false)
    expect(isNotYetOpen(null, NOW)).toBe(false)
    expect(isNotYetOpen(undefined, NOW)).toBe(false)
    expect(isNotYetOpen('sin fecha', NOW)).toBe(false)
  })

  test('en español: sin año si abre este año, con año si abre el que viene', () => {
    expect(opensOn('2026-12-20T00:00:00.000Z', 'es', NOW)).toBe(
      'Abre el 20 de diciembre',
    )
    expect(opensOn('2027-01-26T00:00:00.000Z', 'es', NOW)).toBe(
      'Abre el 26 de enero de 2027',
    )
  })

  test('en inglés y portugués el día se nombra en ese idioma', () => {
    expect(opensOn('2027-01-26T00:00:00.000Z', 'en', NOW)).toBe(
      'Opens on January 26, 2027',
    )
    expect(opensOn('2026-12-20T00:00:00.000Z', 'en', NOW)).toBe(
      'Opens on December 20',
    )
    expect(opensOn('2027-01-26T00:00:00.000Z', 'pt', NOW)).toBe(
      'Abre em 26 de janeiro de 2027',
    )
  })

  test('el día es el del calendario publicado, no el de la zona horaria', () => {
    // Medianoche UTC del 26 ya es la noche del 25 en Uruguay: abre el 26.
    expect(opensOn('2027-01-26', 'es', NOW)).toBe('Abre el 26 de enero de 2027')
  })

  test('sin apertura futura no hay aviso', () => {
    expect(opensOn('2026-12-01T00:00:00.000Z', 'es', NOW)).toBeNull()
    expect(opensOn(null, 'es', NOW)).toBeNull()
    expect(opensOn(undefined, 'es', NOW)).toBeNull()
    expect(opensOn('sin fecha', 'es', NOW)).toBeNull()
  })
})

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
