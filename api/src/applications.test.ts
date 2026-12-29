import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.JOBIT_SECRET_KEY = KEY

const { closeDb, db } = await import('./db.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { resetLimits } = await import('./limit.ts')
const questions = await import('./offer-questions.ts')
const applications = await import('./applications.ts')
const { app } = await import('./index.ts')
const { makeCompany, makeOffer, makeUser, QUESTIONS_INPUT } =
  await import('./test/postulaciones.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const json = (method: string, body: unknown, cookie?: string): RequestInit => ({
  method,
  headers: {
    'content-type': 'application/json',
    ...(cookie ? { cookie } : {}),
  },
  body: JSON.stringify(body),
})

const GOOD = { carnet: 'yes', turno: 'tarde', porque: 'Me gusta atender' }

async function setup() {
  const company = await makeCompany()
  const offerId = await makeOffer(company.id)
  questions.save(offerId, QUESTIONS_INPUT)
  const user = await makeUser(`ana${crypto.randomUUID().slice(0, 6)}`)
  return { company, offerId, user }
}

const rowsOf = (offerId: string) =>
  db()
    .query<{ answers: string; message: string }, [string]>(
      'SELECT answers, message FROM applications WHERE offer_id = ?',
    )
    .all(offerId)

describe('cifrado de lo que escribe la persona', () => {
  test('las respuestas y el mensaje no quedan en claro en la base', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, {
      answers: GOOD,
      message: 'Hola, tengo experiencia en caja',
    })
    expect(sent.ok).toBe(true)

    const [row] = rowsOf(offerId)
    expect(row?.answers).not.toContain('tarde')
    expect(row?.answers).not.toContain('carnet')
    expect(row?.message).not.toContain('caja')
  })

  test('se descifran al leerlas', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, {
      answers: GOOD,
      message: 'Hola, tengo experiencia en caja',
    })
    if (!sent.ok) throw new Error(sent.error)

    const read = await applications.byId(sent.value.id)
    expect(read?.answers).toEqual(GOOD)
    expect(read?.message).toBe('Hola, tengo experiencia en caja')
    expect(read?.created_on).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  test('sin clave de cifrado no guarda nada', async () => {
    const { offerId, user } = await setup()
    resetSecretKey()
    delete process.env.JOBIT_SECRET_KEY

    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    expect(sent.ok).toBe(false)
    expect(rowsOf(offerId)).toHaveLength(0)
  })

  test('con otra clave no se puede leer', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)

    resetSecretKey()
    process.env.JOBIT_SECRET_KEY = Buffer.from(
      crypto.getRandomValues(new Uint8Array(32)),
    ).toString('base64url')
    await expect(applications.byId(sent.value.id)).rejects.toThrow(
      'no se pudo leer',
    )
  })
})

describe('postular', () => {
  test('una sola vez por persona y oferta', async () => {
    const { offerId, user } = await setup()
    expect(
      (await applications.submit(offerId, user.id, { answers: GOOD })).ok,
    ).toBe(true)
    const again = await applications.submit(offerId, user.id, { answers: GOOD })
    expect(again.ok).toBe(false)
  })

  test('falta una obligatoria: no se guarda', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, {
      answers: { turno: 'tarde' },
    })
    expect(sent.ok).toBe(false)
    expect(rowsOf(offerId)).toHaveLength(0)
  })

  test('una respuesta que descarta se guarda y se marca', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, {
      answers: { carnet: 'no', turno: 'noche' },
    })
    if (!sent.ok) throw new Error(sent.error)
    expect(sent.value.unmet).toEqual(['carnet', 'turno'])
    expect(rowsOf(offerId)).toHaveLength(1)
  })

  test('el mensaje largo se rechaza', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, {
      answers: GOOD,
      message: 'x'.repeat(applications.MAX_MESSAGE + 1),
    })
    expect(sent.ok).toBe(false)
  })

  test('una oferta cerrada, en borrador o ajena no recibe', async () => {
    const company = await makeCompany()
    const user = await makeUser('luis')
    const closed = await makeOffer(company.id, { closes_at: '2020-01-01' })
    const draft = await makeOffer(company.id, { status: 'draft' })

    expect((await applications.submit(closed, user.id, {})).ok).toBe(false)
    expect((await applications.submit(draft, user.id, {})).ok).toBe(false)
    expect((await applications.submit('no-existe', user.id, {})).ok).toBe(false)
  })
})

describe('rutas de quien se postula', () => {
  test('sin cuenta no se postula', async () => {
    const { offerId } = await setup()
    const response = await call(
      `/api/offers/${offerId}/apply`,
      json('POST', { answers: GOOD }),
    )
    expect(response.status).toBe(401)
    expect(rowsOf(offerId)).toHaveLength(0)
  })

  test('con cuenta: 201, después 409 y el listado propio', async () => {
    const { offerId, user } = await setup()
    const first = await call(
      `/api/offers/${offerId}/apply`,
      json('POST', { answers: GOOD, message: 'hola' }, user.cookie),
    )
    expect(first.status).toBe(201)

    const second = await call(
      `/api/offers/${offerId}/apply`,
      json('POST', { answers: GOOD }, user.cookie),
    )
    expect(second.status).toBe(409)

    const mine = await call('/api/me/applications', {
      headers: { cookie: user.cookie },
    })
    const body = (await mine.json()) as {
      applications: { offer_id: string; retained_until: string | null }[]
    }
    expect(body.applications).toHaveLength(1)
    expect(body.applications[0]?.offer_id).toBe(offerId)
    expect(JSON.stringify(body)).not.toContain('tarde')
  })

  test('retirar la postulación la borra', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)

    const other = await makeUser('otra')
    const denied = await call(`/api/me/applications/${sent.value.id}`, {
      method: 'DELETE',
      headers: { cookie: other.cookie },
    })
    expect(denied.status).toBe(404)
    expect(rowsOf(offerId)).toHaveLength(1)

    const removed = await call(`/api/me/applications/${sent.value.id}`, {
      method: 'DELETE',
      headers: { cookie: user.cookie },
    })
    expect(removed.status).toBe(200)
    expect(rowsOf(offerId)).toHaveLength(0)
  })
})

describe('retención', () => {
  const offer = (extra: Partial<Record<string, string>>) => ({
    status: 'published',
    closes_at: '',
    updated_at: '2025-03-01T10:00:00.000Z',
    ...extra,
  })

  test('abierta sin fecha: no vence', () => {
    expect(applications.retentionDeadline(offer({}))).toBeNull()
  })

  test('con fecha de cierre: cierre + 30 días', () => {
    expect(
      applications.retentionDeadline(offer({ closes_at: '2025-01-10' })),
    ).toBe('2025-02-09')
  })

  test('archivada: el día en que se archivó + 30', () => {
    expect(applications.retentionDeadline(offer({ status: 'archived' }))).toBe(
      '2025-03-31',
    )
  })

  test('gana el cierre que ocurre primero', () => {
    expect(
      applications.retentionDeadline(
        offer({ status: 'archived', closes_at: '2025-02-01' }),
      ),
    ).toBe('2025-03-03')
  })

  test('cruza el fin de mes y de año', () => {
    expect(
      applications.retentionDeadline(offer({ closes_at: '2024-12-15' })),
    ).toBe('2025-01-14')
  })
})

describe('borrado programado', () => {
  async function applied(closesAt: string, today = '2019-12-01') {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id, { closes_at: closesAt })
    questions.save(offerId, QUESTIONS_INPUT)
    const user = await makeUser(`u${crypto.randomUUID().slice(0, 6)}`)
    const sent = await applications.submit(
      offerId,
      user.id,
      { answers: GOOD },
      today,
    )
    if (!sent.ok) throw new Error(sent.error)
    return { offerId, userId: user.id, id: sent.value.id }
  }

  test('borra las de una oferta cerrada hace más de 30 días', async () => {
    const { offerId } = await applied('2020-01-01')
    expect(applications.purgeExpired('2020-02-01')).toBe(1)
    expect(rowsOf(offerId)).toHaveLength(0)
  })

  test('el último día de retención todavía se conservan', async () => {
    const { offerId } = await applied('2020-01-01')
    expect(applications.purgeExpired('2020-01-31')).toBe(0)
    expect(rowsOf(offerId)).toHaveLength(1)
  })

  test('una oferta abierta no se toca', async () => {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)
    const user = await makeUser('abierta')
    await applications.submit(offerId, user.id, {})
    expect(applications.purgeExpired('2099-01-01')).toBe(0)
    expect(rowsOf(offerId)).toHaveLength(1)
  })

  test('la conversación que se acordó conservar sobrevive', async () => {
    const { offerId, id } = await applied('2020-01-01')
    db().run('UPDATE applications SET kept = 1 WHERE id = ?', [id])
    expect(applications.purgeExpired('2020-06-01')).toBe(0)
    expect(rowsOf(offerId)).toHaveLength(1)
  })

  test('borra también los mensajes de la postulación', async () => {
    const { id } = await applied('2020-01-01')
    db().run(
      `INSERT INTO application_messages (application_id, side, body, sent_on)
       VALUES (?, 'company', 'x', '2019-12-02')`,
      [id],
    )
    applications.purgeExpired('2020-02-01')
    const left = db()
      .query<{ n: number }, []>(
        'SELECT COUNT(*) AS n FROM application_messages',
      )
      .get()
    expect(left?.n).toBe(0)
  })

  test('es idempotente', async () => {
    await applied('2020-01-01')
    expect(applications.purgeExpired('2020-02-01')).toBe(1)
    expect(applications.purgeExpired('2020-02-01')).toBe(0)
  })

  test('los avisos viejos también se borran', async () => {
    const { id, userId } = await applied('2030-01-01')
    applications.discard(id, '2020-01-01')
    expect(applications.noticesFor(userId)).toHaveLength(1)

    applications.purgeExpired('2020-01-20')
    expect(applications.noticesFor(userId)).toHaveLength(1)

    applications.purgeExpired('2020-03-01')
    expect(applications.noticesFor(userId)).toEqual([])
  })
})

describe('descartar', () => {
  test('la empresa borra la postulación y la persona recibe un aviso', async () => {
    const { company, offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)

    const response = await call(`/api/empresas/applications/${sent.value.id}`, {
      method: 'DELETE',
      headers: { cookie: company.cookie },
    })
    expect(response.status).toBe(200)
    expect(rowsOf(offerId)).toHaveLength(0)

    const mine = await call('/api/me/applications', {
      headers: { cookie: user.cookie },
    })
    const body = (await mine.json()) as {
      applications: unknown[]
      notices: { offer_id: string; kind: string }[]
    }
    expect(body.applications).toEqual([])
    expect(body.notices).toHaveLength(1)
    expect(body.notices[0]?.kind).toBe('discarded')
    expect(body.notices[0]?.offer_id).toBe(offerId)
  })

  test('otra empresa no puede descartar ni ver que existe', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)
    const other = await makeCompany('Otra')

    const response = await call(`/api/empresas/applications/${sent.value.id}`, {
      method: 'DELETE',
      headers: { cookie: other.cookie },
    })
    expect(response.status).toBe(404)
    expect(rowsOf(offerId)).toHaveLength(1)
  })

  test('sin sesión de empresa, 401', async () => {
    const { offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)

    const response = await call(`/api/empresas/applications/${sent.value.id}`, {
      method: 'DELETE',
    })
    expect(response.status).toBe(401)
  })

  test('la persona descarta el aviso', async () => {
    const { company, offerId, user } = await setup()
    const sent = await applications.submit(offerId, user.id, { answers: GOOD })
    if (!sent.ok) throw new Error(sent.error)
    await call(`/api/empresas/applications/${sent.value.id}`, {
      method: 'DELETE',
      headers: { cookie: company.cookie },
    })

    const [notice] = applications.noticesFor(user.id)
    const response = await call(`/api/me/application-notices/${notice?.id}`, {
      method: 'DELETE',
      headers: { cookie: user.cookie },
    })
    expect(response.status).toBe(200)
    expect(applications.noticesFor(user.id)).toEqual([])
  })
})

describe('borrar la cuenta o la oferta', () => {
  test('borrar la oferta borra sus postulaciones', async () => {
    const offers = await import('./offers.ts')
    const { offerId, user } = await setup()
    await applications.submit(offerId, user.id, { answers: GOOD })
    offers.remove(offerId)
    expect(rowsOf(offerId)).toHaveLength(0)
  })

  test('borrar a la persona borra sus postulaciones', async () => {
    const users = await import('./users.ts')
    const { offerId, user } = await setup()
    await applications.submit(offerId, user.id, { answers: GOOD })
    users.remove(user.id)
    expect(rowsOf(offerId)).toHaveLength(0)
  })
})
