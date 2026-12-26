import { describe, expect, test } from 'bun:test'
import {
  BCU_RATES,
  INDICATORS,
  INDICATOR_CARDS,
  MONOTRIBUTO_PAYMENTS,
  PENDING_INDICATORS,
  type Indicator,
  formatIndicator,
  formatIndicatorDate,
  formatRate,
  needsReview,
} from './business-indicators.ts'

const OFFICIAL =
  /^https:\/\/www\.(gub\.uy|bps\.gub\.uy|impo\.com\.uy|bcu\.gub\.uy)\/|^https:\/\/www5\.ine\.gub\.uy\//
const ENTRIES = Object.entries(INDICATORS) as [string, Indicator][]

describe('indicadores para emprendedores', () => {
  test('cada valor es un número con fuente oficial', () => {
    for (const [id, entry] of ENTRIES) {
      expect(entry.value, id).toBeGreaterThan(0)
      expect(entry.source.url, id).toMatch(OFFICIAL)
      expect(entry.source.name, id).not.toBe('')
    }
    for (const pending of Object.values(PENDING_INDICATORS))
      expect(pending.source.url).toMatch(OFFICIAL)
    expect(MONOTRIBUTO_PAYMENTS.source.url).toMatch(OFFICIAL)
    expect(BCU_RATES.url).toMatch(OFFICIAL)
  })

  test('cada indicador está en una tarjeta y en una sola', () => {
    const shown: string[] = INDICATOR_CARDS.flatMap((card) => card.indicators)
    expect(shown.sort()).toEqual(Object.keys(INDICATORS).sort())
  })

  test('formatea montos, tasas, UI y fechas', () => {
    const plain = (text: string) => text.replace(/\s/g, ' ')
    expect(plain(formatIndicator(INDICATORS.wageMonth, 'es-UY'))).toBe(
      '$ 25.383',
    )
    expect(plain(formatIndicator(INDICATORS.wageDay, 'es-UY'))).toBe(
      '$ 1.015,32',
    )
    expect(plain(formatIndicator(INDICATORS.ipc12, 'es-UY'))).toMatch(
      /^5,04 ?%$/,
    )
    expect(plain(formatIndicator(INDICATORS.literalECap, 'es-UY'))).toBe(
      '305.000 UI',
    )
    expect(plain(formatRate(0.026, 'es-UY'))).toBe('$ 0,026')
    expect(formatIndicatorDate('2026-07-01', 'es-UY')).toBe(
      '1 de julio de 2026',
    )
    expect(formatIndicatorDate('2026-11', 'es-UY')).toBe('noviembre de 2026')
    expect(formatIndicatorDate('2026-T3', 'es-UY')).toBe(
      '3.er trimestre de 2026',
    )
    expect(formatIndicatorDate('2026-T3', 'en')).toBe('Q3 2026')
    expect(formatIndicatorDate('2023', 'es-UY')).toBe('2023')
    expect(formatIndicator(INDICATORS.population, 'es-UY')).toBe('3.499.451')
  })

  test('jornal y hora salen del mensual como dice el decreto', () => {
    expect(INDICATORS.wageDay.value).toBeCloseTo(1_015.32, 2)
    expect(INDICATORS.wageHour.value).toBeCloseTo(126.92, 1)
  })

  test('el aporte de monotributo sube con la antigüedad', () => {
    for (const { amounts } of MONOTRIBUTO_PAYMENTS.rows) {
      expect(amounts[0]).toBeLessThan(amounts[1])
      expect(amounts[1]).toBeLessThan(amounts[2])
    }
  })

  test('avisa desde la medianoche de Uruguay del día de revisión', () => {
    const entry = { reviewBy: '2027-01-01' }
    expect(needsReview(entry, new Date('2027-01-01T02:59:00Z'))).toBe(false)
    expect(needsReview(entry, new Date('2027-01-01T03:00:00Z'))).toBe(true)
    expect(needsReview({ reviewBy: null }, new Date('2040-01-01'))).toBe(false)
  })
})
