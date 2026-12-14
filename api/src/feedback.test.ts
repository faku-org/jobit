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
