import { describe, expect, test } from 'bun:test'
import {
  ONBOARDING_SNOOZE_DAYS,
  SESSION_VISIT_KEY,
  clearSessionVisit,
  isOnboardingSnoozed,
  markVisitThisSession,
  shouldOpenOnboarding,
  shouldShowOnboardingReminder,
  snoozeOnboardingUntil,
} from './onboardingGate.ts'

const NOW = Date.parse('2026-12-21T12:00:00.000Z')
const gate = (
  overrides: Partial<Parameters<typeof shouldOpenOnboarding>[0]> = {},
) => ({
  onboarded: false,
  visits: 1,
  snoozedUntil: '',
  ...overrides,
})

describe('onboarding diferido', () => {
  test('en la primera visita se recuerda, sin abrir el recorrido', () => {
    expect(shouldOpenOnboarding(gate({ visits: 1 }), NOW)).toBe(false)
    expect(shouldShowOnboardingReminder(gate({ visits: 1 }), NOW)).toBe(true)
  })

  test('en la segunda visita aparece el recordatorio de Ether, no el recorrido', () => {
    expect(shouldShowOnboardingReminder(gate({ visits: 2 }), NOW)).toBe(true)
    expect(shouldOpenOnboarding(gate({ visits: 2 }), NOW)).toBe(false)
  })

  test('en la tercera visita el recorrido se abre solo', () => {
    expect(shouldOpenOnboarding(gate({ visits: 3 }), NOW)).toBe(true)
  })

  test('quien ya lo hizo no vuelve a ver recordatorios ni aperturas', () => {
    const done = gate({ onboarded: true, visits: 3 })
    expect(shouldShowOnboardingReminder(done, NOW)).toBe(false)
    expect(shouldOpenOnboarding(done, NOW)).toBe(false)
  })

  test('un "Ahora no" silencia las dos cosas hasta que vence', () => {
    const snoozedUntil = snoozeOnboardingUntil(NOW)
    expect(new Date(snoozedUntil).getTime() - NOW).toBe(
      ONBOARDING_SNOOZE_DAYS * 86_400_000,
    )
    const snoozed = gate({ visits: 3, snoozedUntil })
    expect(shouldShowOnboardingReminder(snoozed, NOW)).toBe(false)
    expect(shouldOpenOnboarding(snoozed, NOW)).toBe(false)
    const later = NOW + ONBOARDING_SNOOZE_DAYS * 86_400_000 + 1000
    expect(shouldOpenOnboarding(snoozed, later)).toBe(true)
  })

  test('una fecha inválida no silencia el recordatorio', () => {
    expect(isOnboardingSnoozed('no-es-fecha', NOW)).toBe(false)
  })

  test('la visita se marca una sola vez por sesión', () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    }
    expect(markVisitThisSession(storage)).toBe(true)
    expect(markVisitThisSession(storage)).toBe(false)
    expect(values.get(SESSION_VISIT_KEY)).toBe('1')
    clearSessionVisit({
      ...storage,
      removeItem: (key: string) => values.delete(key),
    })
    expect(values.has(SESSION_VISIT_KEY)).toBe(false)
  })

  test('si el navegador bloquea sessionStorage, cuenta la visita igual', () => {
    const blocked = {
      getItem: () => {
        throw new Error('bloqueado')
      },
      setItem: () => {
        throw new Error('bloqueado')
      },
    }
    expect(markVisitThisSession(blocked)).toBe(true)
  })
})
