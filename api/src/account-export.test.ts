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
const { app } = await import('./index.ts')
const applications = await import('./applications.ts')
const conversation = await import('./conversation.ts')
const feedback = await import('./feedback.ts')
const services = await import('./services.ts')
const sync = await import('./sync.ts')
const { TERMS_VERSION } = await import('./legal.ts')
const { pdb } = await import('./postulaciones-db.ts')
const { makeCompany, makeOffer } = await import('./test/postulaciones.ts')

const PASSWORD = 'una-clave-larga'

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
})

const post = (path: string, body: unknown, cookie = ''): Promise<Response> =>
  app.handle(
    new Request(`http://localhost${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify(body),
    }),
  )

async function signUp(handle: string): Promise<{ id: string; cookie: string }> {
  const response = await post('/api/auth/register', {
    handle,
    display_name: handle,
    password: PASSWORD,
    email: `${handle}@correo.uy`,
    accept_terms: true,
  })
  const body = (await response.json()) as { user: { id: string } }
  const cookie = (response.headers.get('set-cookie') ?? '').split(';')[0] ?? ''
  return { id: body.user.id, cookie }
}

describe('aceptar los términos', () => {
  test.each([undefined, false])(
    'sin aceptar (%p) no hay cuenta',
    async (value) => {
      const person = await post('/api/auth/register', {
        handle: 'juana',
        display_name: 'Juana',
        password: PASSWORD,
        accept_terms: value,
      })
      expect(person.status).toBe(422)
      expect(((await person.json()) as { error: string }).error).toContain(
        'Términos',
      )

      const company = await post('/api/empresas/auth/register', {
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: PASSWORD,
        accept_terms: value,
      })
      expect(company.status).toBe(422)

      const count = (table: string) =>
        db()
          .query<{ n: number }, []>(`SELECT COUNT(*) AS n FROM ${table}`)
          .get()?.n
      expect(count('users')).toBe(0)
      expect(count('companies')).toBe(0)
    },
  )

  test('queda qué versión y qué día, en las dos cuentas', async () => {
    await signUp('juana')
    await post('/api/empresas/auth/register', {
      name: 'Acme',
      email: 'rrhh@acme.com',
      password: PASSWORD,
      accept_terms: true,
    })

    const today = new Date().toISOString().slice(0, 10)
    for (const table of ['users', 'company_accounts']) {
      expect(
        db()
          .query<{ terms_version: string; terms_accepted_on: string }, []>(
            `SELECT terms_version, terms_accepted_on FROM ${table}`,
          )
          .get(),
      ).toEqual({ terms_version: TERMS_VERSION, terms_accepted_on: today })
    }
  })
})

describe('descargar los datos de la cuenta', () => {
  test('pide sesión y contraseña', async () => {
    const { cookie } = await signUp('juana')
    expect((await post('/api/me/export', { password: PASSWORD })).status).toBe(
      401,
    )
    expect(
      (await post('/api/me/export', { password: 'otra-clave' }, cookie)).status,
    ).toBe(401)
  })

  test('trae lo propio en claro, sin secretos ni datos de otra cuenta', async () => {
    const juana = await signUp('juana')
    const pedro = await signUp('pedro')
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)

    for (const [who, text] of [
      [juana, 'mensaje de juana'],
      [pedro, 'mensaje de pedro'],
    ] as const) {
      const sent = await applications.submit(offerId, who.id, { message: text })
      if (!sent.ok) throw new Error(sent.error)
      await sync.push(who.id, JSON.stringify({ note: text }))
      feedback.create({ kind: 'idea', message: text, userId: who.id })
      services.create(who.id, { title: `Clases con ${text}` })
    }
    const [mine] = applications.forUser(juana.id)
    await conversation.send(mine!.id, 'company', 'hola juana')

    const response = await post(
      '/api/me/export',
      { password: PASSWORD },
      juana.cookie,
    )
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(response.headers.get('content-disposition')).toContain(
      'jobit-juana.json',
    )

    const text = await response.text()
    const data = JSON.parse(text) as Record<string, any>
    expect(data.account.email_waiting_confirmation).toBe('juana@correo.uy')
    expect(data.account.terms_version).toBe(TERMS_VERSION)
    expect(data.devices).toHaveLength(1)
    expect(data.sync.payload).toEqual({ note: 'mensaje de juana' })
    expect(data.services).toHaveLength(1)
    expect(data.applications[0].message).toBe('mensaje de juana')
    expect(data.applications[0].conversation.messages[0].body).toBe(
      'hola juana',
    )
    expect(data.feedback[0].message).toBe('mensaje de juana')

    expect(text).not.toContain('pedro')
    expect(text).not.toContain(pedro.id)
    expect(text).not.toMatch(/_hash|_enc|secret|argon2/)
  })

  test('toda tabla atada a una cuenta está contemplada', () => {
    pdb()
    const linked = db()
      .query<{ name: string }, []>(
        `SELECT DISTINCT m.name FROM sqlite_master m, pragma_foreign_key_list(m.name) f
          WHERE m.type = 'table' AND f."table" = 'users' ORDER BY m.name`,
      )
      .all()
      .map((row) => row.name)

    /** Si falla: sumá la tabla a `account-export.ts` y después acá.
     * `user_recovery_codes` queda afuera a propósito: son solo hashes. */
    expect(linked).toEqual([
      'application_notices',
      'applications',
      'company_members',
      'feedback',
      'service_reviews',
      'services',
      'treg_usage',
      'user_plans',
      'user_recovery_codes',
      'user_sessions',
      'user_sync',
    ])
  })
})
