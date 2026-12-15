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
  user_id: string | null
  context: Record<string, unknown>
  screenshot_url: string | null
  comments: Array<{
    id: string
    feedback_id: string
    author: string
    body: string
    created_at: string
  }>
  user: {
    id: string
    handle: string
    display_name: string
    status: string
    created_at: string
    email_verified: boolean
    has_email: boolean
    totp_enabled: boolean
    activity: {
      last_seen: string | null
      devices: unknown[]
      services: { total: number; published: number }
      reviews: number
      applications: number
      feedback: number
      synced_at: string | null
    }
  } | null
}

const listFeedback = async (cookie: string): Promise<Row[]> => {
  const listed = (await (
    await call('/api/admin/feedback', { headers: { cookie } })
  ).json()) as { feedback: Row[] }
  return listed.feedback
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
      user_id: null,
      context: {},
      screenshot_url: null,
      comments: [],
      user: null,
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

  test('acepta los estados del kanban y deduplica mientras está en curso', async () => {
    const admin = seedAdmin()
    const payload = { kind: 'idea', message: 'Un estado más', url: 'http://x' }
    const first = await call('/api/feedback', json(payload))
    const firstBody = (await first.json()) as { id: string }
    const path = `/api/admin/feedback/${firstBody.id}`

    for (const status of ['in_progress', 'resolved', 'dismissed', 'open']) {
      const changed = await call(path, json({ status }, 'PATCH', admin.cookie))
      expect(changed.status).toBe(200)
    }

    await call(path, json({ status: 'in_progress' }, 'PATCH', admin.cookie))
    const repeated = await call('/api/feedback', json(payload))
    expect(repeated.status).toBe(200)
    expect(((await repeated.json()) as { duplicate?: boolean }).duplicate).toBe(
      true,
    )

    await call(path, json({ status: 'dismissed' }, 'PATCH', admin.cookie))
    const again = await call('/api/feedback', json(payload))
    expect(again.status).toBe(201)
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

describe('feedback con cuenta, contexto, captura y comentarios', () => {
  test('con sesión guarda la cuenta y el panel ve su actividad, sin el correo', async () => {
    const admin = seedAdmin()
    const { makeUser, makeCompany, makeOffer } =
      await import('./test/postulaciones.ts')
    const { db } = await import('./db.ts')
    const { pdb } = await import('./postulaciones-db.ts')

    const person = await makeUser('faku-user')
    const now = new Date().toISOString()
    const insertService = (slug: string, status: string) =>
      db().run(
        `INSERT INTO services (id, user_id, title, slug, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [crypto.randomUUID(), person.id, slug, slug, status, now, now],
      )
    insertService('borrador', 'draft')
    const published = insertService('publicado', 'published')
    expect(published.changes).toBe(1)
    const serviceId = db()
      .query<{ id: string }, [string]>('SELECT id FROM services WHERE slug = ?')
      .get('publicado')?.id as string
    db().run(
      `INSERT INTO service_reviews (id, service_id, author_user_id, rating, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), serviceId, person.id, 5, now],
    )
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)
    pdb().run(
      `INSERT INTO applications (id, offer_id, user_id, answers, message, created_on)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), offerId, person.id, '[]', '', '2026-01-01'],
    )

    const response = await call(
      '/api/feedback',
      json(
        { kind: 'bug', message: 'con cuenta', url: 'http://localhost:5173/' },
        'POST',
        person.cookie,
      ),
    )
    expect(response.status).toBe(201)

    const listed = await listFeedback(admin.cookie)
    expect(listed).toHaveLength(1)
    const row = listed[0] as Row
    expect(row.user_id).toBe(person.id)
    expect(row.user).toMatchObject({
      id: person.id,
      handle: 'faku-user',
      display_name: 'faku-user',
      status: 'active',
      email_verified: false,
      has_email: false,
      totp_enabled: false,
      activity: {
        services: { total: 2, published: 1 },
        reviews: 1,
        applications: 1,
        feedback: 1,
        synced_at: null,
      },
    })
    expect(row.user?.activity.devices.length).toBeGreaterThan(0)
    expect(row.user?.activity.last_seen).toBeString()
    const userJson = JSON.stringify(row.user)
    expect(userJson).not.toContain('email_enc')
    expect(userJson).not.toContain('password_hash')
    expect(userJson).not.toContain('@')
  })

  test('el dedupe va por cuenta: anónimo, otra cuenta y la misma no se funden', async () => {
    const admin = seedAdmin()
    const { makeUser } = await import('./test/postulaciones.ts')
    const one = await makeUser('persona-uno')
    const two = await makeUser('persona-dos')
    const payload = {
      kind: 'bug',
      message: 'mismo mensaje',
      url: 'http://localhost:5173/?job=9',
    }

    const anon = await call('/api/feedback', json(payload))
    expect(anon.status).toBe(201)
    const anonBody = (await anon.json()) as { id: string }

    const logged = await call(
      '/api/feedback',
      json(payload, 'POST', one.cookie),
    )
    expect(logged.status).toBe(201)
    const loggedBody = (await logged.json()) as { id: string }
    expect(loggedBody.id).not.toBe(anonBody.id)

    const repeated = await call(
      '/api/feedback',
      json(payload, 'POST', one.cookie),
    )
    expect(repeated.status).toBe(200)
    expect(await repeated.json()).toEqual({
      ok: true,
      id: loggedBody.id,
      duplicate: true,
    })

    const other = await call('/api/feedback', json(payload, 'POST', two.cookie))
    expect(other.status).toBe(201)

    const listed = await listFeedback(admin.cookie)
    expect(listed).toHaveLength(3)
    expect(listed.map((row) => row.user_id).sort()).toEqual(
      [null, one.id, two.id].sort(),
    )
  })

  test('el contexto se recorta y lo raro se descarta sin perder el feedback', async () => {
    const admin = seedAdmin()
    const actions = Array.from({ length: 20 }, (_, index) => ({
      at: `t${index}`,
      kind: 'click',
      label: `acción ${index}`,
      path: '/empleo/1',
    }))
    const response = await call(
      '/api/feedback',
      json({
        kind: 'bug',
        message: 'con contexto',
        context: {
          title: `  ${'x'.repeat(300)}  `,
          viewport: { width: 1280.6, height: 720 },
          scroll: { x: 0, y: 500.2 },
          actions: [null, { label: '' }, ...actions],
          extra: 'no pasa',
        },
      }),
    )
    expect(response.status).toBe(201)

    const garbage = await call(
      '/api/feedback',
      json({
        kind: 'idea',
        message: 'contexto basura',
        context: 'no-es-objeto',
      }),
    )
    expect(garbage.status).toBe(201)

    const listed = await listFeedback(admin.cookie)
    const withContext = listed.find(
      (row) => row.message === 'con contexto',
    ) as Row
    expect(withContext.context).toMatchObject({
      viewport: { width: 1281, height: 720 },
      scroll: { x: 0, y: 500 },
    })
    expect((withContext.context.title as string).length).toBe(200)
    const savedActions = withContext.context.actions as Array<
      Record<string, unknown>
    >
    expect(savedActions).toHaveLength(16)
    expect(savedActions[0]).toMatchObject({
      label: 'acción 0',
      path: '/empleo/1',
    })
    expect(JSON.stringify(withContext.context).length).toBeLessThanOrEqual(6000)

    const withGarbage = listed.find(
      (row) => row.message === 'contexto basura',
    ) as Row
    expect(withGarbage.context).toEqual({})
  })

  test('la captura válida se recodifica y se sirve al panel; la inválida no rompe nada', async () => {
    const { mkdtempSync, rmSync } = await import('node:fs')
    const { tmpdir } = await import('node:os')
    const { join } = await import('node:path')
    const dir = mkdtempSync(join(tmpdir(), 'jobit-feedback-test-'))
    process.env.FEEDBACK_DIR = dir
    try {
      const admin = seedAdmin()
      const png =
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='
      const ok = await call(
        '/api/feedback',
        json({ kind: 'bug', message: 'con captura', screenshot: png }),
      )
      expect(ok.status).toBe(201)
      const okBody = (await ok.json()) as { id: string }

      const shot = await call(`/api/admin/feedback/${okBody.id}/screenshot`, {
        headers: { cookie: admin.cookie },
      })
      expect(shot.status).toBe(200)
      expect(shot.headers.get('content-type')).toContain('image/webp')
      expect((await shot.arrayBuffer()).byteLength).toBeGreaterThan(0)
      expect(
        (await call(`/api/admin/feedback/${okBody.id}/screenshot`)).status,
      ).toBe(401)

      const listed = await listFeedback(admin.cookie)
      expect(listed[0]?.screenshot_url).toBe(
        `/api/admin/feedback/${okBody.id}/screenshot`,
      )

      const invalid = await call(
        '/api/feedback',
        json({
          kind: 'bug',
          message: 'captura inválida',
          screenshot: `data:image/png;base64,${Buffer.from('no es una imagen').toString('base64')}`,
        }),
      )
      expect(invalid.status).toBe(201)
      const invalidBody = (await invalid.json()) as { id: string }
      const after = await listFeedback(admin.cookie)
      expect(
        after.find((row) => row.id === invalidBody.id)?.screenshot_url,
      ).toBeNull()
    } finally {
      delete process.env.FEEDBACK_DIR
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test('el panel comenta, y sin sesión o sin feedback contesta como corresponde', async () => {
    const admin = seedAdmin()
    const created = await call(
      '/api/feedback',
      json({ kind: 'idea', message: 'para comentar' }),
    )
    const createdBody = (await created.json()) as { id: string }

    const unauthenticated = await call(
      `/api/admin/feedback/${createdBody.id}/comments`,
      json({ body: 'gracias por el aviso' }),
    )
    expect(unauthenticated.status).toBe(401)

    const missing = await call(
      '/api/admin/feedback/no-existe/comments',
      json({ body: 'gracias por el aviso' }, 'POST', admin.cookie),
    )
    expect(missing.status).toBe(404)

    const commented = await call(
      `/api/admin/feedback/${createdBody.id}/comments`,
      json({ body: '  lo revisamos  ' }, 'POST', admin.cookie),
    )
    expect(commented.status).toBe(201)
    const commentBody = (await commented.json()) as {
      comment: { author: string; body: string; feedback_id: string }
    }
    expect(commentBody.comment).toMatchObject({
      author: admin.username,
      body: 'lo revisamos',
      feedback_id: createdBody.id,
    })

    const listed = await listFeedback(admin.cookie)
    expect(listed[0]?.comments).toHaveLength(1)
    expect(listed[0]?.comments[0]).toMatchObject({
      author: admin.username,
      body: 'lo revisamos',
    })
  })
})
