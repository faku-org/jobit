import { afterEach, describe, expect, test } from 'bun:test'
import { handle, LECTOR_LIMIT } from './lector.ts'
import { resetLimits } from './limit.ts'
import { readImage, readPage } from './link-reader.ts'
import { hasRecord } from './website.ts'

const post = (path: string, body: unknown) =>
  new Request(`http://lector${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })

afterEach(() => {
  delete process.env.LECTOR_URL
  resetLimits()
})

describe('lector', () => {
  test.each([
    'http://127.0.0.1/',
    'http://10.0.0.5/',
    'http://169.254.169.254/latest/meta-data/',
    'http://[::1]/',
  ])('no lee %s', async (url) => {
    const response = await handle(post('/page', { url }))
    expect(await response.json()).toEqual({ ok: false, reason: 'private' })
  })

  test('el DNS es solo para el TXT de verificación', async () => {
    const txt = async () => [['jobit-verify=abc']]
    const ok = await handle(post('/txt', { name: '_jobit.acme.uy' }), txt)
    expect(await ok.json()).toEqual({ records: [['jobit-verify=abc']] })
    const other = await handle(post('/txt', { name: 'acme.uy' }), txt)
    expect(other.status).toBe(404)
  })

  test('tiene un tope de pedidos', async () => {
    for (let i = 0; i < LECTOR_LIMIT.max; i++) {
      await handle(post('/page', {}))
    }
    expect((await handle(post('/page', {}))).status).toBe(429)
  })

  // Con LECTOR_URL, la API pide por HTTP y entiende lo que contesta.
  test('la API usa el lector si LECTOR_URL está', async () => {
    const server = Bun.serve({
      port: 0,
      fetch: async (request) => {
        const path = new URL(request.url).pathname
        if (path === '/txt') {
          return Response.json({ records: [['jobit-verify=', 'abc']] })
        }
        if (path === '/image') {
          return Response.json({ ok: true, url: 'u', base64: 'AQID' })
        }
        // Fijo: handle() en este proceso volvería a pedirse a sí mismo.
        return Response.json({ ok: false, reason: 'private' })
      },
    })
    process.env.LECTOR_URL = `http://localhost:${server.port}`
    try {
      expect(await readPage('http://10.0.0.1/')).toEqual({
        ok: false,
        reason: 'private',
      })
      expect(await readImage('https://acme.uy/logo.png')).toEqual({
        ok: true,
        url: 'u',
        bytes: new Uint8Array([1, 2, 3]),
      })
      expect(await hasRecord('acme.uy', 'abc')).toBe(true)
    } finally {
      server.stop(true)
    }
    expect(await readPage('https://acme.uy/')).toEqual({
      ok: false,
      reason: 'network',
    })
  })
})
