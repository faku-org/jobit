import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { fakeText, fakeVoice } from '../test/fake-ai.ts'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)

const { closeDb } = await import('../db.ts')
const { resetSecretKey } = await import('../crypto.ts')
const { resetLimits } = await import('../limit.ts')
const { totp } = await import('../totp.ts')
const { app } = await import('../index.ts')
const { grantPlan } = await import('./plan.ts')
const { resetCache } = await import('./cache.ts')
const { resetProviders, useProviders } = await import('./providers.ts')

const ADMIN_HASH = await Bun.password.hash('abrite sesamo')

const ENV = [
  'ANTHROPIC_API_KEY',
  'ELEVENLABS_API_KEY',
  'AI_DAILY_DRAFTS',
] as const

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  resetCache()
  resetProviders()
  for (const name of ENV) delete process.env[name]
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
  process.env.ADMIN_PASSWORD_HASH = ADMIN_HASH
  delete process.env.ADMIN_PASSWORD_HASH_FILE
})

afterEach(() => resetProviders())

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

/** Alta de empresa con el segundo paso resuelto: devuelve su id y su cookie. */
async function companySession(
  name = 'Acme',
  email = 'rrhh@acme.com',
): Promise<{ id: string; cookie: string }> {
  const response = await call(
    '/api/empresas/auth/register',
    json({ name, email, password: 'una-clave-larga' }),
  )
  const body = (await response.json()) as { company: { id: string } }
  const challenge = cookieNamed(response, 'jobit_company_2fa')
  const start = await call(
    '/api/empresas/auth/totp/setup',
    withCookie(json({}), challenge),
  )
  const setup = (await start.json()) as { secret: string }
  const done = await call(
    '/api/empresas/auth/totp/setup',
    withCookie(json({ code: await totp(setup.secret) }), challenge),
  )
  return { id: body.company.id, cookie: cookieNamed(done, 'jobit_company') }
}

const adminCookie = async (): Promise<string> =>
  cookieNamed(
    await call('/api/admin/login', json({ password: 'abrite sesamo' })),
    'jobit_admin',
  )

const DRAFT = { title: 'Atención al cliente', city: 'Rosario' }

describe('sesión', () => {
  test('sin sesión de empresa todo es 401', async () => {
    expect((await call('/api/empresas/ai/status')).status).toBe(401)
    expect(
      (await call('/api/empresas/ai/description', json(DRAFT))).status,
    ).toBe(401)
    expect(
      (
        await call(
          '/api/empresas/ai/key/text',
          json({ key: 'sk-x-123456' }, 'PUT'),
        )
      ).status,
    ).toBe(401)
  })
})

describe('sin proveedor configurado', () => {
  test('el estado dice que no hay herramientas', async () => {
    const { cookie } = await companySession()
    const response = await call(
      '/api/empresas/ai/status',
      withCookie({}, cookie),
    )
    const body = (await response.json()) as {
      text: { available: boolean }
      voice: { available: boolean }
      plan: { active: boolean }
    }
    expect(response.status).toBe(200)
    expect(body.text.available).toBe(false)
    expect(body.voice.available).toBe(false)
    expect(body.plan.active).toBe(false)
  })

  test('descripción y requisitos contestan 503 aunque haya plan', async () => {
    const { id, cookie } = await companySession()
    grantPlan(id, 30)

    const description = await call(
      '/api/empresas/ai/description',
      withCookie(json(DRAFT), cookie),
    )
    expect(description.status).toBe(503)
    expect(((await description.json()) as { error: string }).error).toContain(
      'no están configuradas',
    )

    const requirements = await call(
      '/api/empresas/ai/requirements',
      withCookie(json(DRAFT), cookie),
    )
    expect(requirements.status).toBe(503)
  })
})

describe('con proveedor', () => {
  test('sin plan vigente es 403 y el proveedor no se llama', async () => {
    const text = fakeText()
    useProviders({ text })
    const { cookie } = await companySession()

    const response = await call(
      '/api/empresas/ai/description',
      withCookie(json(DRAFT), cookie),
    )
    expect(response.status).toBe(403)
    expect(text.calls).toHaveLength(0)
  })

  test('con plan devuelve el borrador y el modelo; lo repetido sale de la caché', async () => {
    const text = fakeText(() => 'Buscamos una persona para atención.')
    useProviders({ text })
    const { id, cookie } = await companySession()
    grantPlan(id, 30)

    const run = async () =>
      (await (
        await call(
          '/api/empresas/ai/description',
          withCookie(json(DRAFT), cookie),
        )
      ).json()) as {
        text: string
        model: string
        provider: string
        cached: boolean
      }

    const first = await run()
    expect(first.text).toBe('Buscamos una persona para atención.')
    expect(first.model).toBe('fake-text-1')
    expect(first.cached).toBe(false)

    const second = await run()
    expect(second.cached).toBe(true)
    expect(text.calls).toHaveLength(1)
  })

  test('el tope diario corta con 429', async () => {
    process.env.AI_DAILY_DRAFTS = '1'
    useProviders({ text: fakeText() })
    const { id, cookie } = await companySession()
    grantPlan(id, 30)

    const ask = (title: string) =>
      call('/api/empresas/ai/description', withCookie(json({ title }), cookie))
    expect((await ask('Cocinero')).status).toBe(200)
    expect((await ask('Mozo')).status).toBe(429)
  })

  test('requisitos sin avisos parecidos: vacío y sin gastar el proveedor', async () => {
    const text = fakeText()
    useProviders({ text })
    const { id, cookie } = await companySession()
    grantPlan(id, 30)

    const response = await call(
      '/api/empresas/ai/requirements',
      withCookie(json(DRAFT), cookie),
    )
    const body = (await response.json()) as {
      empty: boolean
      sources: unknown[]
    }
    expect(response.status).toBe(200)
    expect(body.empty).toBe(true)
    expect(body.sources).toEqual([])
    expect(text.calls).toHaveLength(0)
  })

  test('el estado informa proveedor y modelo, no claves', async () => {
    useProviders({ text: fakeText(), voice: fakeVoice() })
    const { id, cookie } = await companySession()
    grantPlan(id, 30)

    const response = await call(
      '/api/empresas/ai/status',
      withCookie({}, cookie),
    )
    const body = (await response.json()) as {
      plan: { active: boolean; until: string }
      text: { available: boolean; provider: string; model: string }
      voice: { available: boolean }
    }
    expect(body.plan.active).toBe(true)
    expect(body.text).toMatchObject({
      available: true,
      provider: 'FakeText',
      model: 'fake-text-1',
    })
    expect(body.voice.available).toBe(true)
  })
})

describe('clave propia', () => {
  test('se guarda sin devolverla y el estado solo dice que hay una', async () => {
    const { id, cookie } = await companySession()
    const secret = 'sk-ant-secreta-123456'

    const saved = await call(
      '/api/empresas/ai/key/text',
      withCookie(json({ key: secret }, 'PUT'), cookie),
    )
    expect(saved.status).toBe(200)
    expect(await saved.text()).not.toContain(secret)

    const status = await call('/api/empresas/ai/status', withCookie({}, cookie))
    const raw = await status.text()
    expect(raw).not.toContain(secret)
    expect(JSON.parse(raw).keys).toEqual({ text: true, voice: false })

    const removed = await call(
      '/api/empresas/ai/key/text',
      withCookie({ method: 'DELETE' }, cookie),
    )
    expect(removed.status).toBe(200)
    const after = await call('/api/empresas/ai/status', withCookie({}, cookie))
    expect(((await after.json()) as { keys: unknown }).keys).toEqual({
      text: false,
      voice: false,
    })
    expect(id).not.toBe('')
  })

  test('una clave con formato inválido se rechaza', async () => {
    const { cookie } = await companySession()
    const response = await call(
      '/api/empresas/ai/key/text',
      withCookie(json({ key: 'con espacios adentro' }, 'PUT'), cookie),
    )
    expect(response.status).toBe(422)
  })

  test('la clave de una empresa no aparece en otra', async () => {
    const one = await companySession('Acme', 'rrhh@acme.com')
    const two = await companySession('Beta', 'rrhh@beta.com')
    await call(
      '/api/empresas/ai/key/text',
      withCookie(json({ key: 'sk-ant-secreta-123456' }, 'PUT'), one.cookie),
    )
    const status = await call(
      '/api/empresas/ai/status',
      withCookie({}, two.cookie),
    )
    expect(((await status.json()) as { keys: unknown }).keys).toEqual({
      text: false,
      voice: false,
    })
  })
})

describe('plan desde el admin', () => {
  test('sin sesión de admin es 401', async () => {
    expect((await call('/api/admin/ai/plans')).status).toBe(401)
  })

  test('sin credencial de admin en el entorno no existe', async () => {
    delete process.env.ADMIN_PASSWORD_HASH
    expect((await call('/api/admin/ai/plans')).status).toBe(404)
  })

  test('otorga, lista, extiende y revoca', async () => {
    const { id, cookie: company } = await companySession()
    const admin = await adminCookie()

    const grant = await call(
      `/api/admin/ai/companies/${id}/plan`,
      withCookie(json({ days: 30 }), admin),
    )
    expect(grant.status).toBe(200)
    const { until } = (await grant.json()) as { until: string }

    const listed = await call('/api/admin/ai/plans', withCookie({}, admin))
    const plans = (
      (await listed.json()) as {
        plans: { company_id: string; active: boolean; until: string }[]
      }
    ).plans
    expect(plans).toHaveLength(1)
    expect(plans[0]).toMatchObject({ company_id: id, active: true, until })

    const mine = await call('/api/empresas/ai/status', withCookie({}, company))
    expect(
      ((await mine.json()) as { plan: { active: boolean } }).plan.active,
    ).toBe(true)

    const revoked = await call(
      `/api/admin/ai/companies/${id}/plan`,
      withCookie({ method: 'DELETE' }, admin),
    )
    expect(revoked.status).toBe(200)
    const after = await call('/api/empresas/ai/status', withCookie({}, company))
    expect(
      ((await after.json()) as { plan: { active: boolean } }).plan.active,
    ).toBe(false)
  })

  test('empresa inexistente es 404 y los días fuera de rango se rechazan', async () => {
    const admin = await adminCookie()
    expect(
      (
        await call(
          '/api/admin/ai/companies/no-existe/plan',
          withCookie(json({ days: 30 }), admin),
        )
      ).status,
    ).toBe(404)

    const { id } = await companySession()
    expect(
      (
        await call(
          `/api/admin/ai/companies/${id}/plan`,
          withCookie(json({ days: 0 }), admin),
        )
      ).status,
    ).toBe(422)
  })
})
