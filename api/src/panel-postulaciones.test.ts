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
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const post = (body: unknown, cookie?: string): RequestInit => ({
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    ...(cookie ? { cookie } : {}),
  },
  body: JSON.stringify(body),
})

interface Listed {
  questions: unknown[]
  applications: {
    id: string
    applicant: { handle: string }
    answers: Record<string, string>
    message: string
    unmet: string[]
  }[]
}

/** Tres personas: una cumple todo, una no tiene carnet y una trabaja de noche. */
async function seeded() {
  const company = await makeCompany()
  const offerId = await makeOffer(company.id)
  questions.save(offerId, QUESTIONS_INPUT)

  const send = async (
    handle: string,
    answers: Record<string, string>,
    message = '',
  ) => {
    const user = await makeUser(handle)
    const sent = await applications.submit(offerId, user.id, {
      answers,
      message,
    })
    if (!sent.ok) throw new Error(sent.error)
    return { user, id: sent.value.id }
  }

  const ok = await send('anaperez', { carnet: 'yes', turno: 'tarde' }, 'hola')
  const noCarnet = await send('luisgomez', { carnet: 'no', turno: 'tarde' })
  const noche = await send('marialopez', { carnet: 'yes', turno: 'noche' })
  return { company, offerId, ok, noCarnet, noche }
}

const rows = (offerId: string) =>
  db()
    .query<{ n: number }, [string]>(
      'SELECT COUNT(*) AS n FROM applications WHERE offer_id = ?',
    )
    .get(offerId)?.n

const list = async (
  offerId: string,
  cookie: string,
  filter?: Record<string, string>,
): Promise<{ status: number; body: Listed }> => {
  const query = filter
    ? `?filter=${encodeURIComponent(JSON.stringify(filter))}`
    : ''
  const response = await call(
    `/api/empresas/offers/${offerId}/applications${query}`,
    {
      headers: { cookie },
    },
  )
  return { status: response.status, body: (await response.json()) as Listed }
}

describe('listado del panel', () => {
  test('trae las respuestas descifradas y marca lo que no cumple', async () => {
    const { company, offerId } = await seeded()
    const { status, body } = await list(offerId, company.cookie)

    expect(status).toBe(200)
    expect(body.questions).toHaveLength(3)
    expect(body.applications).toHaveLength(3)

    const byHandle = Object.fromEntries(
      body.applications.map((entry) => [entry.applicant.handle, entry]),
    )
    expect(byHandle.anaperez?.answers).toEqual({
      carnet: 'yes',
      turno: 'tarde',
    })
    expect(byHandle.anaperez?.message).toBe('hola')
    expect(byHandle.anaperez?.unmet).toEqual([])
    expect(byHandle.luisgomez?.unmet).toEqual(['carnet'])
    expect(byHandle.marialopez?.unmet).toEqual(['turno'])
  })

  test('filtra por respuesta exacta, y por varias a la vez', async () => {
    const { company, offerId } = await seeded()

    const tarde = await list(offerId, company.cookie, { turno: 'tarde' })
    expect(tarde.body.applications).toHaveLength(2)

    const both = await list(offerId, company.cookie, {
      turno: 'tarde',
      carnet: 'yes',
    })
    expect(
      both.body.applications.map((entry) => entry.applicant.handle),
    ).toEqual(['anaperez'])

    const none = await list(offerId, company.cookie, { turno: 'madrugada' })
    expect(none.body.applications).toEqual([])
  })

  test('un filtro roto se ignora', async () => {
    const { company, offerId } = await seeded()
    const response = await call(
      `/api/empresas/offers/${offerId}/applications?filter=no-es-json`,
      { headers: { cookie: company.cookie } },
    )
    expect(response.status).toBe(200)
    expect(((await response.json()) as Listed).applications).toHaveLength(3)
  })

  test('otra empresa no ve nada de la oferta', async () => {
    const { offerId } = await seeded()
    const other = await makeCompany('Otra')

    const { status, body } = await list(offerId, other.cookie)
    expect(status).toBe(404)
    expect(JSON.stringify(body)).not.toContain('anaperez')
  })

  test('sin sesión de empresa, 401; con la de una persona, también', async () => {
    const { offerId, ok } = await seeded()

    const anonymous = await call(`/api/empresas/offers/${offerId}/applications`)
    expect(anonymous.status).toBe(401)

    const asUser = await call(`/api/empresas/offers/${offerId}/applications`, {
      headers: { cookie: ok.user.cookie },
    })
    expect(asUser.status).toBe(401)
  })

  test('lo que no se puede descifrar da error, no desaparece', async () => {
    const { company, offerId } = await seeded()
    resetSecretKey()
    process.env.JOBIT_SECRET_KEY = Buffer.from(
      crypto.getRandomValues(new Uint8Array(32)),
    ).toString('base64url')

    const response = await call(
      `/api/empresas/offers/${offerId}/applications`,
      { headers: { cookie: company.cookie } },
    )
    expect(response.status).toBe(503)
    expect(await response.json()).toEqual({
      error: 'no se pudo leer una postulación guardada',
    })
  })
})

describe('descarte en bloque', () => {
  const discard = (offerId: string, body: unknown, cookie?: string) =>
    call(
      `/api/empresas/offers/${offerId}/applications/discard`,
      post(body, cookie),
    )

  test('descarta solo los ids marcados y avisa a cada persona', async () => {
    const { company, offerId, ok, noCarnet, noche } = await seeded()

    const response = await discard(
      offerId,
      { ids: [noCarnet.id, noche.id] },
      company.cookie,
    )
    expect(await response.json()).toEqual({ discarded: 2 })
    expect(rows(offerId)).toBe(1)

    expect(applications.noticesFor(noCarnet.user.id)).toHaveLength(1)
    expect(applications.noticesFor(noche.user.id)).toHaveLength(1)
    expect(applications.noticesFor(ok.user.id)).toEqual([])
  })

  test('"las que no cumplen" descarta todas las marcadas y deja las demás', async () => {
    const { company, offerId, ok } = await seeded()

    const response = await discard(offerId, { unmet: true }, company.cookie)
    expect(await response.json()).toEqual({ discarded: 2 })

    const left = await list(offerId, company.cookie)
    expect(left.body.applications.map((entry) => entry.id)).toEqual([ok.id])
  })

  test('un id de otra oferta se ignora', async () => {
    const { company, offerId } = await seeded()
    const foreignCompany = await makeCompany('Ajena')
    const foreignOffer = await makeOffer(foreignCompany.id)
    const stranger = await makeUser('forastero')
    const foreign = await applications.submit(foreignOffer, stranger.id, {})
    if (!foreign.ok) throw new Error(foreign.error)

    const response = await discard(
      offerId,
      { ids: [foreign.value.id] },
      company.cookie,
    )
    expect(await response.json()).toEqual({ discarded: 0 })
    expect(rows(foreignOffer)).toBe(1)
    expect(applications.noticesFor(stranger.id)).toEqual([])
  })

  test('otra empresa no descarta nada, ni con los ids correctos', async () => {
    const { offerId, noCarnet } = await seeded()
    const other = await makeCompany('Otra')

    const response = await discard(
      offerId,
      { ids: [noCarnet.id], unmet: true },
      other.cookie,
    )
    expect(response.status).toBe(404)
    expect(rows(offerId)).toBe(3)
  })

  test('sin sesión no se descarta', async () => {
    const { offerId, noCarnet } = await seeded()
    const response = await discard(offerId, { ids: [noCarnet.id] })
    expect(response.status).toBe(401)
    expect(rows(offerId)).toBe(3)
  })

  test('sin ids ni "no cumplen" no hace nada', async () => {
    const { company, offerId } = await seeded()
    const response = await discard(offerId, {}, company.cookie)
    expect(await response.json()).toEqual({ discarded: 0 })
    expect(rows(offerId)).toBe(3)
  })
})
