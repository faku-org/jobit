import { describe, expect, test } from 'bun:test'
import { analyzeMailReply } from './mailReply.ts'

describe('analyzeMailReply', () => {
  test('rechazo en español', () => {
    const result = analyzeMailReply(
      'Asunto: Tu postulación\n\nLamentamos informar que no seguirá en el proceso. Hemos decidido seguir con otro candidato. Gracias por postularte.',
    )
    expect(result.kind).toBe('rejection')
    expect(result.subject).toBe('Tu postulación')
    expect(result.summary).toContain('Lamentamos informar')
    expect(result.suggestedDate).toBeNull()
  })

  test('rechazo en inglés', () => {
    const result = analyzeMailReply(
      'We regret to inform you that we will not be moving forward with your application. Thank you for applying.',
    )
    expect(result.kind).toBe('rejection')
  })

  test('rechazo en portugués', () => {
    const result = analyzeMailReply(
      'Lamentamos informar-lhe que a vaga foi preenchida. Obrigado por se candidatar.',
    )
    expect(result.kind).toBe('rejection')
  })

  test('invitación a entrevista con fecha y hora escritas', () => {
    const result = analyzeMailReply(
      'Subject: Entrevista\n\nHola, queremos invitarte a una entrevista el 12 de diciembre de 2026 a las 15:30. Te esperamos en la oficina.',
    )
    expect(result.kind).toBe('interview')
    expect(result.suggestedDate).toBe('2026-12-12')
    expect(result.suggestedTime).toBe('15:30')
  })

  test('invitación en inglés con fecha día/mes/año y hora con meridiem', () => {
    const result = analyzeMailReply(
      'We would like to invite you to an interview on 03/04/2026 at 2:00 PM. Please confirm.',
    )
    expect(result.kind).toBe('interview')
    expect(result.suggestedDate).toBe('2026-04-03')
    expect(result.suggestedTime).toBe('14:00')
  })

  test('fecha ISO y hora 24h', () => {
    const result = analyzeMailReply(
      'Queremos invitarte: entrevista el 2026-11-20 a las 09:00.',
    )
    expect(result.kind).toBe('interview')
    expect(result.suggestedDate).toBe('2026-11-20')
    expect(result.suggestedTime).toBe('09:00')
  })

  test('un texto genérico queda other, con resumen de las primeras líneas', () => {
    const result = analyzeMailReply(
      'Recibimos tu consulta sobre las condiciones del puesto. Te respondemos a la brevedad.',
    )
    expect(result.kind).toBe('other')
    expect(result.summary).toContain('Recibimos tu consulta')
    expect(result.suggestedDate).toBeNull()
  })

  test('vacío o basura: other con campos nulos, nunca lanza', () => {
    for (const input of [
      '',
      '   ',
      null,
      undefined,
      42,
      {},
      [],
      '??? ###',
    ] as const) {
      const result = analyzeMailReply(input)
      expect(result.kind).toBe('other')
      expect(result.suggestedDate).toBeNull()
      expect(result.suggestedTime).toBeNull()
    }
    expect(analyzeMailReply('').summary).toBe('')
    expect(analyzeMailReply(null).subject).toBeNull()
  })

  test('una fecha imposible no se sugiere', () => {
    const result = analyzeMailReply(
      'Queremos invitarte el 31/02/2026 a una entrevista.',
    )
    expect(result.suggestedDate).toBeNull()
  })

  test('el resumen ignora encabezados y se recorta', () => {
    const long = 'x'.repeat(1000)
    const result = analyzeMailReply(
      `From: alguien@example.com\nTo: yo@example.com\n\n${long}`,
    )
    expect(result.summary.length).toBeLessThanOrEqual(400)
    expect(result.summary).not.toContain('From:')
  })
})
