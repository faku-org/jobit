import { afterEach, describe, expect, test } from 'bun:test'
import { type FeedbackPayload, sendFeedback } from './feedback.ts'

const original = globalThis.fetch
let captured: { url: string; init?: RequestInit } | null = null

afterEach(() => {
  globalThis.fetch = original
  captured = null
})

const payload: FeedbackPayload = {
  kind: 'bug',
  message: 'El botón no hace nada',
  url: 'http://localhost:5173/?job=1',
  element: { selector: 'div > button', element: 'Publicarme', tag: 'button' },
}

describe('sendFeedback', () => {
  test('manda el JSON por POST a /api/feedback', async () => {
    globalThis.fetch = (async (
      url: string | URL | Request,
      init?: RequestInit,
    ) => {
      captured = { url: String(url), init }
      return new Response(JSON.stringify({ ok: true, id: 'abc' }), {
        status: 201,
      })
    }) as unknown as typeof fetch

    await sendFeedback(payload)
    expect(captured?.url).toBe('/api/feedback')
    expect(captured?.init?.method).toBe('POST')
    expect(JSON.parse(String(captured?.init?.body))).toEqual(payload)
  })

  test('si la API falla tira error con lo que dijo el servidor', async () => {
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({ error: 'el comentario no puede estar vacío' }),
        {
          status: 422,
        },
      )) as unknown as typeof fetch

    await expect(sendFeedback(payload)).rejects.toThrow(
      'el comentario no puede estar vacío',
    )
  })
})
