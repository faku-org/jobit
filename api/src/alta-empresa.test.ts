import { beforeEach, describe, expect, test } from 'bun:test'
import { resetTotpReplay, totp as codeAt } from './totp.ts'

const totpCodeFor = (secret: string) => {
  resetTotpReplay()
  return codeAt(secret)
}

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.PUBLIC_ORIGIN = 'https://jobs.test'
const KEY = Buffer.from(new Uint8Array(32).fill(7)).toString('base64')

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { resetSecretKey } = await import('./crypto.ts')
const companies = await import('./companies.ts')
const { app } = await import('./index.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const json = (body: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const withCookie = (init: RequestInit, cookie: string): RequestInit => ({
  ...init,
  headers: { ...(init.headers as Record<string, string>), cookie },
})

function cookieNamed(response: Response, name: string): string {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[]
  }
  const many = headers.getSetCookie?.() ?? []
  const raw =
    many.length > 0 ? many : [response.headers.get('set-cookie') ?? '']
  return (
    raw
      .map((entry) => entry.split(';')[0] ?? '')
      .find((pair) => pair.startsWith(`${name}=`)) ?? ''
  )
}

const password = 'Tr0pico!Marea-48sol'

async function register(input: Record<string, unknown>) {
  const response = await call(
    '/api/empresas/auth/register',
    json({ accept_terms: true, ...input }),
  )
  const body = (await response.json().catch(() => null)) as Record<
    string,
    unknown
  > | null
  return { response, body }
}

describe('duplicados en el alta', () => {
  test('el chequeo en vivo responde solo sí/no, por correo y por dominio pelado', async () => {
    await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'https://www.acme.com.uy/',
      password,
    })
    const hit = await call(
      '/api/empresas/auth/check?email=RRHH@acme.com&website=acme.com.uy/contacto',
      { method: 'GET' },
    )
    expect(hit.status).toBe(200)
    expect(await hit.json()).toEqual({ email_taken: true, website_taken: true })

    const miss = await call(
      '/api/empresas/auth/check?email=nueva@otra.com&website=www.otra.com.uy',
      { method: 'GET' },
    )
    expect(await miss.json()).toEqual({
      email_taken: false,
      website_taken: false,
    })
  })

  test('el alta rechaza el correo repetido con código', async () => {
    await register({ name: 'Acme', email: 'rrhh@acme.com', password })
    const second = await register({
      name: 'Beta',
      email: 'rrhh@acme.com',
      password,
    })
    expect(second.response.status).toBe(422)
    expect(second.body?.code).toBe('duplicate_email')
  })

  test('el alta rechaza el dominio repetido aunque venga pelado', async () => {
    await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'www.acme.com.uy/carreras',
      password,
    })
    const second = await register({
      name: 'Beta',
      email: 'hola@beta.com',
      website: 'ACME.com.uy',
      password,
    })
    expect(second.response.status).toBe(422)
    expect(second.body?.code).toBe('duplicate_website')
  })

  test('el mismo envío reintentado con idempotencia no duplica', async () => {
    const input = {
      name: 'Acme',
      email: 'rrhh@acme.com',
      password,
      idempotency_key: 'alta-clave-1',
    }
    const first = await register(input)
    expect(first.response.status).toBe(201)
    const retry = await register(input)
    expect(retry.response.status).toBe(201)
    expect(companies.list()).toHaveLength(1)
  })
})

describe('sitio sin esquema', () => {
  test('empresa.com.uy se guarda como https y www./http/barra también', async () => {
    const bare = await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'acme.com.uy',
      password,
    })
    expect(bare.response.status).toBe(201)
    const company = bare.body?.company as { website: string }
    expect(company.website).toBe('https://acme.com.uy/')

    const http = await register({
      name: 'Beta',
      email: 'hola@beta.com',
      website: 'http://www.beta.com.uy/',
      password,
    })
    expect(http.response.status).toBe(201)
    expect((http.body?.company as { website: string }).website).toBe(
      'http://www.beta.com.uy/',
    )
  })

  test('un esquema raro no pasa', async () => {
    const bad = await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'javascript:alert(1)',
      password,
    })
    expect(bad.response.status).toBe(422)
  })
})

describe('contraseña en el alta', () => {
  test('rechaza cédula, fecha, nombre de la empresa y parte local del correo', async () => {
    const cases = [
      'Clave12345672Segura',
      'Clave15/08/1990Segura',
      'AcmeSegura-2026clave',
      'rrhhSegura-2026clave',
      'password123clave',
    ]
    for (const bad of cases) {
      const attempt = await register({
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: bad,
      })
      expect(attempt.response.status).toBe(422)
    }
    expect(companies.list()).toHaveLength(0)
  })
})

describe('sin clave de cifrado en el servidor', () => {
  test('el alta crea la cuenta sin publicar y el ingreso también abre al panel', async () => {
    resetSecretKey()
    delete process.env.JOBIT_SECRET_KEY
    const created = await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'acme.com.uy',
      password,
    })
    expect(created.response.status).toBe(201)
    expect(created.body?.status).toBe('totp_unavailable')
    const company = created.body?.company as {
      id: string
      public_visible: boolean
      totp_available: boolean
    }
    expect(company.public_visible).toBe(false)
    expect(company.totp_available).toBe(false)
    expect(companies.byId(company.id)?.website_verified).toBe(false)

    const login = await call(
      '/api/empresas/auth/login',
      json({ identifier: 'rrhh@acme.com', password }),
    )
    expect(login.status).toBe(200)
    expect(((await login.json()) as { status: string }).status).toBe(
      'totp_unavailable',
    )
    expect(cookieNamed(login, 'jobit_company')).toContain('jobit_company=')
  })
})

describe('publicar pide dominio verificado y segundo paso', () => {
  test('aprobada y con 2FA pero sin verificar el TXT no publica; al verificar, sí', async () => {
    const created = await register({
      name: 'Acme',
      email: 'rrhh@acme.com',
      website: 'acme.com.uy',
      password,
    })
    expect(created.response.status).toBe(201)
    const challenge = cookieNamed(created.response, 'jobit_company_2fa')
    const setupStart = await call(
      '/api/empresas/auth/totp/setup',
      withCookie(json({}), challenge),
    )
    const setup = (await setupStart.json()) as { secret: string }
    const totpCodeValue = await totpCodeFor(setup.secret)
    const done = await call(
      '/api/empresas/auth/totp/setup',
      withCookie(json({ code: totpCodeValue }), challenge),
    )
    expect(done.status).toBe(201)
    const doneBody = (await done.json()) as { company: { id: string } }
    const session = cookieNamed(done, 'jobit_company')
    expect(
      companies.update(doneBody.company.id, { status: 'approved' }).ok,
    ).toBe(true)

    const offer = (title: string) =>
      call(
        '/api/empresas/offers',
        withCookie(json({ title, status: 'published' }), session),
      )
    expect((await offer('Vendedor')).status).toBe(422)

    expect(companies.setWebsiteVerification(doneBody.company.id, true).ok).toBe(
      true,
    )
    expect((await offer('Vendedor')).status).toBe(201)
  })
})
