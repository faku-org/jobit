import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  type FakeServer,
  fakeText,
  startFakeAnthropic,
} from './test/fake-ai.ts'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)

const { closeDb, db } = await import('./db.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const { grantUserPlan, revokeUserPlan } = await import('./user-plan.ts')
const { resetProviders, useProviders } = await import('./ai/providers.ts')
const { ETHER_SYSTEM, MAX_MESSAGE } = await import('./ether.ts')

const ENV = [
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_BASE_URL',
  'AI_MODEL',
  'AI_DAILY_ETHER',
] as const

let server: FakeServer | null = null

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  resetProviders()
  for (const name of ENV) delete process.env[name]
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
})

afterEach(() => {
  server?.stop()
  server = null
  resetProviders()
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const withCookie = (init: RequestInit, cookie: string): RequestInit => ({
  ...init,
  headers: { ...(init.headers as Record<string, string>), cookie },
})

const postAsk = (body: unknown, cookie?: string): Promise<Response> => {
  const init: RequestInit = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
  return call('/api/ether/ask', cookie ? withCookie(init, cookie) : init)
}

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

async function createUser(
  handle: string,
): Promise<{ id: string; cookie: string }> {
  const response = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      handle,
      display_name: handle,
      password: 'una-clave-larga',
      accept_terms: true,
    }),
  })
  const body = (await response.json()) as { user: { id: string } }
  return { id: body.user.id, cookie: cookieNamed(response, 'jobit_session') }
}

function allStoredText(): string {
  const tables = db()
    .query<{ name: string }, []>(
      "SELECT name FROM sqlite_master WHERE type = 'table'",
    )
    .all()
  return tables
    .map(({ name }) =>
      db().query<Record<string, unknown>, []>(`SELECT * FROM "${name}"`).all(),
    )
    .flat()
    .map((row) => JSON.stringify(row))
    .join('\n')
}

describe('estado', () => {
  test('anónimo: sin sesión, sin plan y sin proveedor si no hay clave', async () => {
    const response = await call('/api/ether/status')
    const body = (await response.json()) as Record<string, unknown>
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(body).toEqual({
      signedIn: false,
      premium: false,
      available: false,
      dailyLimit: 20,
      used: 0,
      remaining: 0,
    })
  })

  test('con sesión y plan vigente informa proveedor, cupo y premium', async () => {
    useProviders({ text: fakeText() })
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await call(
      '/api/ether/status',
      withCookie({}, user.cookie),
    )
    const body = (await response.json()) as Record<string, unknown>
    expect(response.status).toBe(200)
    expect(body).toEqual({
      signedIn: true,
      premium: true,
      available: true,
      dailyLimit: 20,
      used: 0,
      remaining: 20,
    })
  })

  test('sin plan el estado lo dice y el proveedor configurado se ve', async () => {
    useProviders({ text: fakeText() })
    const user = await createUser('sinplan')
    const body = (await (
      await call('/api/ether/status', withCookie({}, user.cookie))
    ).json()) as Record<string, unknown>
    expect(body.premium).toBe(false)
    expect(body.available).toBe(true)
  })
})

describe('puerta de /api/ether/ask', () => {
  test('sin proveedor configurado es 503, incluso con sesión y plan', async () => {
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)
    const response = await postAsk({ message: 'Hola' }, user.cookie)
    expect(response.status).toBe(503)
  })

  test('anónimo es 401 con proveedor configurado', async () => {
    const text = fakeText()
    useProviders({ text })
    const response = await postAsk({ message: 'Hola' })
    expect(response.status).toBe(401)
    expect(text.calls).toHaveLength(0)
  })

  test('cuenta sin plan premium es 403 sin_plan_premium', async () => {
    const text = fakeText()
    useProviders({ text })
    const user = await createUser('sinplan')
    const response = await postAsk({ message: 'Hola' }, user.cookie)
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: 'sin_plan_premium' })
    expect(text.calls).toHaveLength(0)
  })

  test('plan vencido o revocado es 403', async () => {
    const text = fakeText()
    useProviders({ text })
    const user = await createUser('vencido')
    const expired = grantUserPlan(user.id, 10, new Date('2020-01-01T00:00:00Z'))
    expect(expired.ok).toBe(true)
    expect((await postAsk({ message: 'Hola' }, user.cookie)).status).toBe(403)

    grantUserPlan(user.id, 10)
    revokeUserPlan(user.id)
    expect((await postAsk({ message: 'Hola' }, user.cookie)).status).toBe(403)
    expect(text.calls).toHaveLength(0)
  })
})

describe('mensaje', () => {
  test('rechaza vacío, solo espacios, demasiado largo y cuerpo sin mensaje con 422', async () => {
    const text = fakeText()
    useProviders({ text })
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    for (const body of [
      { message: '' },
      { message: '   ' },
      { message: 'a'.repeat(MAX_MESSAGE + 1) },
      {},
    ]) {
      const response = await postAsk(body, user.cookie)
      expect(response.status).toBe(422)
    }
    expect(text.calls).toHaveLength(0)

    const status = (await (
      await call('/api/ether/status', withCookie({}, user.cookie))
    ).json()) as { used: number }
    expect(status.used).toBe(0)
  })

  test('recorta espacios y llama al proveedor con el system prompt de Ether', async () => {
    const text = fakeText(() => 'Podés usar los filtros del tablero.')
    useProviders({ text })
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk(
      { message: '  ¿Cómo busco ofertas sin experiencia?  ' },
      user.cookie,
    )
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      answer: 'Podés usar los filtros del tablero.',
      remaining: 19,
    })
    expect(text.calls).toHaveLength(1)
    expect(text.calls[0]?.system).toBe(ETHER_SYSTEM)
    expect(text.calls[0]?.prompt).toBe('¿Cómo busco ofertas sin experiencia?')
    expect(text.calls[0]?.sources).toBeUndefined()
  })
})

describe('tope diario por cuenta', () => {
  test('al agotarlo responde 429, no llama al proveedor y no cuenta el rechazo', async () => {
    process.env.AI_DAILY_ETHER = '1'
    const text = fakeText()
    useProviders({ text })
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const first = await postAsk({ message: 'Primera' }, user.cookie)
    expect(first.status).toBe(200)
    expect(((await first.json()) as { remaining: number }).remaining).toBe(0)

    const second = await postAsk({ message: 'Segunda' }, user.cookie)
    expect(second.status).toBe(429)
    expect(second.headers.get('retry-after')).toBeTruthy()
    expect(text.calls).toHaveLength(1)

    const status = (await (
      await call('/api/ether/status', withCookie({}, user.cookie))
    ).json()) as { dailyLimit: number; used: number; remaining: number }
    expect(status).toMatchObject({ dailyLimit: 1, used: 1, remaining: 0 })
  })

  test('el cupo es por cuenta', async () => {
    process.env.AI_DAILY_ETHER = '1'
    const text = fakeText()
    useProviders({ text })
    const one = await createUser('uno')
    const two = await createUser('dos')
    grantUserPlan(one.id, 30)
    grantUserPlan(two.id, 30)

    expect((await postAsk({ message: 'Hola' }, one.cookie)).status).toBe(200)
    expect((await postAsk({ message: 'Hola' }, one.cookie)).status).toBe(429)
    expect((await postAsk({ message: 'Hola' }, two.cookie)).status).toBe(200)
    expect(text.calls).toHaveLength(2)
  })
})

describe('fallos del proveedor', () => {
  test('un 401 del proveedor es 502 sin filtrar la clave ni la respuesta cruda', async () => {
    server = startFakeAnthropic({ status: 401 })
    process.env.ANTHROPIC_API_KEY = 'sk-secreta-999999'
    process.env.ANTHROPIC_BASE_URL = server.url
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk({ message: 'Hola' }, user.cookie)
    expect(response.status).toBe(502)
    const raw = await response.text()
    expect(raw).not.toContain('sk-secreta-999999')
    expect(JSON.parse(raw)).toEqual({
      error: 'el proveedor de IA rechazó la configuración del servicio',
    })
  })

  test('un 429 del proveedor es 429 con retry-after y mensaje traducido', async () => {
    server = startFakeAnthropic({ status: 429 })
    process.env.ANTHROPIC_API_KEY = 'sk-secreta-999999'
    process.env.ANTHROPIC_BASE_URL = server.url
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk({ message: 'Hola' }, user.cookie)
    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).toBe('60')
    const body = (await response.json()) as { error: string }
    expect(body.error).not.toContain('sk-secreta-999999')
  })

  test('un 500 del proveedor es 502 traducido', async () => {
    server = startFakeAnthropic({ status: 500 })
    process.env.ANTHROPIC_API_KEY = 'sk-secreta-999999'
    process.env.ANTHROPIC_BASE_URL = server.url
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk({ message: 'Hola' }, user.cookie)
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({
      error: 'no se pudo hablar con el proveedor de IA',
    })
  })

  test('con servidor falso de Anthropic responde usando la clave de plataforma', async () => {
    server = startFakeAnthropic({ text: 'Probá la búsqueda semántica.' })
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'
    process.env.ANTHROPIC_BASE_URL = server.url
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk({ message: '¿Cómo busco?' }, user.cookie)
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({
      answer: 'Probá la búsqueda semántica.',
      remaining: 19,
    })
    expect(server.requests[0]?.headers['x-api-key']).toBe(
      'sk-plataforma-123456',
    )
    expect(server.requests).toHaveLength(1)
  })
})

describe('sin persistencia', () => {
  test('el mensaje ni la respuesta quedan guardados en la base', async () => {
    const marker = 'mensaje-unico-para-buscar-en-la-base'
    const text = fakeText(() => 'respuesta-unica-para-buscar-en-la-base')
    useProviders({ text })
    const user = await createUser('faku')
    grantUserPlan(user.id, 30)

    const response = await postAsk({ message: marker }, user.cookie)
    expect(response.status).toBe(200)
    expect(allStoredText()).not.toContain(marker)
    expect(allStoredText()).not.toContain(
      'respuesta-unica-para-buscar-en-la-base',
    )
  })
})
