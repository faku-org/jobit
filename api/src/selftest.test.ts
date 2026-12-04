import { describe, expect, test } from 'bun:test'
import { DURATION_MIN_SAMPLE, summarizeDurations } from './selftest.ts'

const TODAY = new Date('2026-12-04T15:00:00Z')

const done = (day: string, minutes?: number) => ({
  day,
  kind: 'test_done',
  ...(minutes === undefined ? {} : { minutes }),
})

/** Una muestra de `n` filas del mismo día, con los minutos dados en orden. */
const sample = (
  n: number,
  minutes: (i: number) => number,
  day = '2026-12-03',
) => Array.from({ length: n }, (_, i) => done(day, minutes(i)))

describe('summarizeDurations', () => {
  test('sin muestra suficiente devuelve null y cuenta lo que hay', () => {
    const rows = sample(DURATION_MIN_SAMPLE - 1, () => 10)
    expect(summarizeDurations(rows, TODAY)).toEqual({
      medianMinutes: null,
      n: DURATION_MIN_SAMPLE - 1,
    })
  })

  test('con veinte filas o más da la mediana', () => {
    const rows = sample(DURATION_MIN_SAMPLE, (i) => (i < 10 ? 8 : 14))
    expect(summarizeDurations(rows, TODAY)).toEqual({
      medianMinutes: 11,
      n: DURATION_MIN_SAMPLE,
    })
  })

  test('mediana con cantidad par se redondea al entero', () => {
    /* 20 filas: las dos del medio son 8 y 9, así que la mediana es 8,5 -> 9. */
    const rows = [...sample(10, () => 8), ...sample(10, () => 9)]
    expect(summarizeDurations(rows, TODAY).medianMinutes).toBe(9)
  })

  test('ignora filas sin minutos, otros tipos y fechas fuera de la ventana', () => {
    const rows = [
      ...sample(DURATION_MIN_SAMPLE, () => 15),
      done('2026-12-03'), // sin minutos: filas de antes de la función
      { day: '2026-12-03', kind: 'search', role: 'cajero', minutes: 3 },
      done('2026-08-01', 3), // más de 90 días atrás
      done('2026-12-10', 3), // en el futuro
    ]
    expect(summarizeDurations(rows, TODAY)).toEqual({
      medianMinutes: 15,
      n: DURATION_MIN_SAMPLE,
    })
  })

  test('la ventana incluye exactamente 90 días hasta hoy', () => {
    const edge = sample(DURATION_MIN_SAMPLE, () => 20, '2026-09-06')
    const out = sample(DURATION_MIN_SAMPLE, () => 5, '2026-09-05')
    expect(summarizeDurations([...edge], TODAY).n).toBe(DURATION_MIN_SAMPLE)
    expect(summarizeDurations([...out], TODAY).n).toBe(0)
  })

  test('filas con minutos fuera de rango se recortan, no se descartan', () => {
    const rows = sample(DURATION_MIN_SAMPLE, () => 500)
    expect(summarizeDurations(rows, TODAY).medianMinutes).toBe(60)
  })
})
