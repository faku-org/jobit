import { describe, expect, test } from 'bun:test'
import {
  isFeedbackEmail,
  kindBadgeClass,
  safeHttpUrl,
  statusBadgeClass,
  userStatusLabel,
} from './feedbackDisplay.ts'

describe('isFeedbackEmail', () => {
  test('acepta emails y rechaza texto libre', () => {
    expect(isFeedbackEmail('a@b.com')).toBe(true)
    expect(isFeedbackEmail('  a.strict@b.co ')).toBe(true)
    expect(isFeedbackEmail('sin arroba')).toBe(false)
    expect(isFeedbackEmail('a@b')).toBe(false)
    expect(isFeedbackEmail('')).toBe(false)
  })
})

describe('safeHttpUrl', () => {
  test('solo deja pasar http y https', () => {
    expect(safeHttpUrl('https://jobit.uy/?job=1')).toBe(
      'https://jobit.uy/?job=1',
    )
    expect(safeHttpUrl('http://localhost:5173/')).toBe('http://localhost:5173/')
    expect(safeHttpUrl('javascript:alert(1)')).toBeNull()
    expect(safeHttpUrl('no es una url')).toBeNull()
    expect(safeHttpUrl('')).toBeNull()
  })
})

describe('pastillas del panel', () => {
  test('el tipo usa peso medio y tokens, sin rojos ad hoc', () => {
    expect(kindBadgeClass('bug')).toContain('bg-danger/10')
    expect(kindBadgeClass('bug')).toContain('font-medium')
    expect(kindBadgeClass('idea')).toContain('bg-wash text-muted')
    expect(kindBadgeClass('bug')).not.toContain('red-')
  })

  test('cada estado del tablero tiene su pastilla con tokens', () => {
    expect(statusBadgeClass('open')).toContain('bg-brand/10 text-link')
    expect(statusBadgeClass('in_progress')).toContain('bg-sky/30 text-ink')
    expect(statusBadgeClass('resolved')).toContain('bg-mist text-link')
    expect(statusBadgeClass('dismissed')).toContain('bg-danger/10 text-danger')
  })

  test('el estado de la cuenta se muestra legible y señalizado', () => {
    expect(userStatusLabel('active').key).toBe(
      'admin.feedback.userStatus.active',
    )
    expect(userStatusLabel('active').className).toContain('bg-mist text-link')
    expect(userStatusLabel('suspended').className).toContain('text-danger')
    expect(userStatusLabel('otro').key).toBe(
      'admin.feedback.userStatus.unknown',
    )
  })
})
