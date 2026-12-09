import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.JOBIT_SECRET_KEY = KEY

const { closeDb } = await import('./db.ts')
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

interface ThreadBody {
  messages: { side: string; body: string }[]
  proposed_by: string
  kept: boolean
  blocked_by: string
}

async function seeded() {
  const company = await makeCompany()
  const offerId = await makeOffer(company.id)
  questions.save(offerId, QUESTIONS_INPUT)
  const user = await makeUser('anaperez')
  const sent = await applications.submit(offerId, user.id, {
    answers: { carnet: 'yes', turno: 'tarde' },
    message: '',
  })
  if (!sent.ok) throw new Error(sent.error)
  return { company, offerId, user, applicationId: sent.value.id }
}

const getThread = async (
  path: string,
  cookie: string,
): Promise<{ status: number; body: ThreadBody }> => {
  const response = await call(path, { headers: { cookie } })
  return {
    status: response.status,
    body: (await response.json()) as ThreadBody,
  }
}

const post = (path: string, body: unknown, cookie: string) =>
  call(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  })

describe('conversación de una postulación', () => {
  test('cada punta manda y lee; la otra persona y la otra empresa, 404', async () => {
    const { company, user, applicationId } = await seeded()
    const other = await makeUser('otrapersona')
    const otherCompany = await makeCompany('Otra empresa')

    const sentByUser = await post(
      `/api/me/applications/${applicationId}/conversation/messages`,
      { body: 'hola, gracias por postularme' },
      user.cookie,
    )
    expect(sentByUser.status).toBe(201)

    const sentByCompany = await post(
      `/api/empresas/applications/${applicationId}/conversation/messages`,
      { body: 'gracias a vos, contame de tu disponibilidad' },
      company.cookie,
    )
    expect(sentByCompany.status).toBe(201)

    const mine = await getThread(
      `/api/me/applications/${applicationId}/conversation`,
      user.cookie,
    )
    expect(mine.status).toBe(200)
    expect(mine.body.messages.map((m) => m.side)).toEqual([
      'applicant',
      'company',
    ])
    expect(mine.body.messages[0]?.body).toBe('hola, gracias por postularme')

    expect(
      (
        await getThread(
          `/api/me/applications/${applicationId}/conversation`,
          other.cookie,
        )
      ).status,
    ).toBe(404)
    expect(
      (
        await getThread(
          `/api/empresas/applications/${applicationId}/conversation`,
          otherCompany.cookie,
        )
      ).status,
    ).toBe(404)
    expect(
      (
        await getThread(
          `/api/me/applications/${applicationId}/conversation`,
          '',
        )
      ).status,
    ).toBe(401)
  })

  test('conservarla pide propuesta de una punta y aceptación de la otra', async () => {
    const { company, user, applicationId } = await seeded()

    // Sin propuesta, aceptar no vale.
    const early = await post(
      `/api/empresas/applications/${applicationId}/conversation/accept`,
      {},
      company.cookie,
    )
    expect(early.status).toBe(422)

    const proposed = await post(
      `/api/me/applications/${applicationId}/conversation/propose`,
      {},
      user.cookie,
    )
    expect(proposed.status).toBe(200)
    expect(((await proposed.json()) as ThreadBody).kept).toBe(false)

    const accepted = await post(
      `/api/empresas/applications/${applicationId}/conversation/accept`,
      {},
      company.cookie,
    )
    expect(accepted.status).toBe(200)
    const body = (await accepted.json()) as ThreadBody
    expect(body.kept).toBe(true)
    expect(body.proposed_by).toBe('applicant')
  })

  test('cortarla borra los mensajes del servidor', async () => {
    const { company, user, applicationId } = await seeded()
    await post(
      `/api/me/applications/${applicationId}/conversation/messages`,
      { body: 'un mensaje que se va' },
      user.cookie,
    )

    const cut = await post(
      `/api/empresas/applications/${applicationId}/conversation/cut`,
      {},
      company.cookie,
    )
    expect(cut.status).toBe(200)
    const body = (await cut.json()) as ThreadBody
    expect(body.messages).toEqual([])
    expect(body.kept).toBe(false)
  })

  test('el detalle propio trae preguntas y respuestas; el ajeno, 404', async () => {
    const { user, applicationId } = await seeded()
    const other = await makeUser('otrapersona')

    const response = await call(`/api/me/applications/${applicationId}`, {
      headers: { cookie: user.cookie },
    })
    expect(response.status).toBe(200)
    const body = (await response.json()) as {
      answers: Record<string, string>
      questions: { id: string }[]
      offer_title: string
    }
    expect(body.answers).toEqual({ carnet: 'yes', turno: 'tarde' })
    expect(body.questions.map((q) => q.id)).toContain('carnet')
    expect(body.offer_title).toBe('Cajero')

    const ajeno = await call(`/api/me/applications/${applicationId}`, {
      headers: { cookie: other.cookie },
    })
    expect(ajeno.status).toBe(404)
  })
})
