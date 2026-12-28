import { describe, expect, test } from 'bun:test'
import { offerOpenForBoost } from './offerBoost.ts'

describe('oferta abierta para destacar', () => {
  const today = '2026-12-26'

  test('publicada y sin cierre se puede destacar', () => {
    expect(
      offerOpenForBoost({ status: 'published', closes_at: '' }, today),
    ).toBe(true)
  })

  test('el día de cierre todavía cuenta como abierta', () => {
    expect(
      offerOpenForBoost({ status: 'published', closes_at: today }, today),
    ).toBe(true)
  })

  test('una oferta cerrada no dispara el checkout', () => {
    expect(
      offerOpenForBoost(
        { status: 'published', closes_at: '2026-12-25' },
        today,
      ),
    ).toBe(false)
  })

  test('un borrador o un archivo no se destacan', () => {
    expect(offerOpenForBoost({ status: 'draft', closes_at: '' }, today)).toBe(
      false,
    )
    expect(
      offerOpenForBoost({ status: 'archived', closes_at: '' }, today),
    ).toBe(false)
  })
})
