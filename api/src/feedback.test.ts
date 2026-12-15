import { beforeEach, describe, expect, test } from 'bun:test'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.JOBIT_SECRET_KEY = KEY

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { app } = await import('./index.ts')
const { seedAdmin } = await import('./test/admin.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const json = (body: unknown, method = 'POST', cookie = ''): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(cookie ? { cookie } : {}),
  },
  body: JSON.stringify(body),
})

interface Row {
  id: string
  kind: string
  message: string
  contact: string
  url: string
  selector: string
  element: string
  status: string
}

describe('POST /api/feedback', () => {
  test('guarda el comentario con el elemento marcado y contesta 201', async () => {
    const admin = seedAdmin()
    const response = await call(
      '/api/feedback',
      json({
        kind: 'bug',
        message: '  El botón no hace nada  ',
        contact: 'faku@example.com',
        url: 'http://localhost:5173/?job=1',
        element: {
          selector: 'div > main > button',
          element: 'Publicarme',
          role: 'button',
          tag: 'button',
          text: 'Publicarme',
          rect: '{"x":1,"y":2,"width":3,"height":4}',
        },
      }),
    )
    expect(response.status).toBe(201)
    const created = (await response.json()) as { ok: boolean; id: string }
    expect(created.ok).toBe(true)

    const listed = (await (
      await call('/api/admin/feedback', { headers: { cookie: admin.cookie } })
    ).json()) as { feedback: Row[] }
    expect(listed.feedback).toHaveLength(1)
    expect(listed.feedback[0]).toMatchObject({
      id: created.id,
      kind: 'bug',
      message: 'El botón no hace nada',
      contact: 'faku@example.com',
      url: 'http://localhost:5173/?job=1',
      selector: 'div > main > button',
      element: 'Publicarme',
      status: 'open',
    })
  })

  test('un comentario vacío o un tipo inválido no se guarda', async () => {
    const blank = await call(
      '/api/feedback',
      json({ kind: 'idea', message: '   ' }),
    )
    expect(blank.status).toBe(422)

    const unknown = await call(
      '/api/feedback',
      json({ kind: 'otro-cosa', message: 'hola' }),
    )
    expect(unknown.status).toBe(422)
  })

  test('tiene su propio límite: cinco por hora y por cliente', async () => {
    for (let i = 0; i < 5; i++) {
      const response = await call(
        '/api/feedback',
        json({ kind: 'idea', message: `idea ${i}` }),
      )
      expect(response.status).toBe(201)
    }

    const blocked = await call(
      '/api/feedback',
      json({ kind: 'idea', message: 'idea 6' }),
    )
    expect(blocked.status).toBe(429)
    expect(blocked.headers.get('retry-after')).toBeString()

    const other = await call('/api/feedback', {
      ...json({ kind: 'idea', message: 'idea 7' }),
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '203.0.113.7',
      },
    })
    expect(other.status).toBe(201)
  })

  test('deduplica un reporte abierto con el mismo mensaje y la misma página', async () => {
    const admin = seedAdmin()
    const payload = {
      kind: 'bug',
      message: 'El botón no hace nada',
      url: 'http://localhost:5173/?job=1',
    }
    const first = await call('/api/feedback', json(payload))
    expect(first.status).toBe(201)
    const firstBody = (await first.json()) as { id: string }

    const repeated = await call('/api/feedback', json(payload))
    expect(repeated.status).toBe(200)
    expect(await repeated.json()).toEqual({
      ok: true,
      id: firstBody.id,
      duplicate: true,
    })

    const listed = (await (
      await call('/api/admin/feedback', { headers: { cookie: admin.cookie } })
    ).json()) as { feedback: Row[] }
    expect(listed.feedback).toHaveLength(1)

    const otherPage = await call(
      '/api/feedback',
      json({ ...payload, url: 'http://localhost:5173/?job=2' }),
    )
    expect(otherPage.status).toBe(201)
    const otherBody = (await otherPage.json()) as { id: string }
    expect(otherBody.id).not.toBe(firstBody.id)

    await call(
      `/api/admin/feedback/${firstBody.id}`,
      json({ status: 'resolved' }, 'PATCH', admin.cookie),
    )
    const afterResolved = await call('/api/feedback', json(payload))
    expect(afterResolved.status).toBe(201)
    const afterBody = (await afterResolved.json()) as { id: string }
    expect(afterBody.id).not.toBe(firstBody.id)
  })
})

describe('el panel de admin lee y resuelve el feedback', () => {
  test('sin sesión no devuelve nada', async () => {
    expect((await call('/api/admin/feedback')).status).toBe(401)
  })

  test('marca una entrada como resuelta y avisa si no existe', async () => {
    const admin = seedAdmin()
    await call('/api/feedback', json({ kind: 'idea', message: 'una idea' }))

    const listed = (await (
      await call('/api/admin/feedback', { headers: { cookie: admin.cookie } })
    ).json()) as { feedback: Row[] }
    const id = listed.feedback[0]?.id
    expect(id).toBeString()

    const resolved = await call(
      `/api/admin/feedback/${id}`,
      json({ status: 'resolved' }, 'PATCH', admin.cookie),
    )
    expect(resolved.status).toBe(200)

    const after = (await (
      await call('/api/admin/feedback', { headers: { cookie: admin.cookie } })
    ).json()) as { feedback: Row[] }
    expect(after.feedback[0]?.status).toBe('resolved')

    const missing = await call(
      '/api/admin/feedback/no-existe',
      json({ status: 'resolved' }, 'PATCH', admin.cookie),
    )
    expect(missing.status).toBe(404)
  })
})
