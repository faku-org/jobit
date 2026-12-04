import { describe, expect, test } from 'bun:test'
import { durationMonths, durationOf } from './duration.ts'

describe('durationMonths', () => {
  test('lee la duración que declara la oferta', () => {
    expect(durationMonths('12 meses en carácter Provisorio.')).toBe(12)
    expect(durationMonths('Contrato por 6 meses renovable')).toBe(6)
    expect(durationMonths('Duración: 2 años')).toBe(24)
    expect(durationMonths('Pasantía por un plazo de 9 meses')).toBe(9)
  })

  test('no confunde un requisito de experiencia con la duración', () => {
    expect(
      durationMonths('Contrato por 6 meses de experiencia previa'),
    ).toBeNull()
    expect(durationMonths('Se pide 2 años de experiencia')).toBeNull()
    expect(durationMonths('Atender al público')).toBeNull()
  })
})

describe('durationOf', () => {
  const now = new Date('2026-12-04T12:00:00Z')

  test('termina en un rango si la convocatoria cierra más adelante', () => {
    const end = durationOf(
      {
        description: '12 meses en carácter Provisorio.',
        requirements: null,
        closes_at: '2026-12-10',
      },
      now,
    )
    expect(end?.months).toBe(12)
    expect(end?.earliest.getFullYear()).toBe(2027)
    expect(end?.earliest.getMonth()).toBe(11)
    expect(end?.latest?.getTime()).toBeGreaterThan(end!.earliest.getTime())
  })

  test('sin cierre futuro solo hay el "si empezás hoy"', () => {
    const end = durationOf(
      { description: 'Duración: 6 meses', requirements: null, closes_at: null },
      now,
    )
    expect(end?.latest).toBeNull()
  })

  test('sin duración declarada, nada', () => {
    expect(
      durationOf(
        { description: 'Vendedor', requirements: null, closes_at: null },
        now,
      ),
    ).toBeNull()
  })
})
