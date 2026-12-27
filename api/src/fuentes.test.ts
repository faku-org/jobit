import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
const SECRET = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.JOBIT_SECRET_KEY = SECRET

const { app } = await import('./index.ts')
const { isKey, readQuery } = await import('./fuentes.ts')
const { resetLimits } = await import('./limit.ts')
const { closeDb } = await import('./db.ts')
const { resetSecretKey } = await import('./crypto.ts')
const userPlans = await import('./user-plan.ts')
const quota = await import('./treg-quota.ts')

const KEY = 'treg_test_key_1234'
const realFetch = globalThis.fetch

interface Seen {
  url: string
  init: RequestInit
}

let seen: Seen[] = []

/** El gateway no se llama de verdad: cada caso decide qué contesta. */
function stubGateway(answer: () => Promise<Response> | Response): void {
  globalThis.fetch = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ) => {
    seen.push({ url: String(input), init: init ?? {} })
    return answer()
  }) as typeof fetch
}

const ask = (
  body: string,
  token: string | null = KEY,
  cookie?: string,
): Promise<Response> =>
  app.handle(
    new Request('http://localhost/api/fuentes/treg', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token === null ? {} : { 'x-treg-token': token }),
        ...(cookie ? { cookie } : {}),
      },
      body,
    }),
  )

const statusOf = (cookie?: string): Promise<Response> =>
  app.handle(
    new Request('http://localhost/api/fuentes/treg/status', {
      headers: cookie ? { cookie } : {},
    }),
  )

function cookiesOf(response: Response): string[] {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[]
  }
  const many = headers.getSetCookie?.()
  if (many && many.length > 0) return many
  const single = response.headers.get('set-cookie')
  return single ? [single] : []
}

async function register(
  handle = 'faku',
): Promise<{ id: string; cookie: string }> {
  const response = await app.handle(
    new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        handle,
        display_name: 'Facu',
        password: 'una-clave-larga',
        accept_terms: true,
      }),
    }),
  )
  const body = (await response.json()) as { user: { id: string } }
  const cookie =
    cookiesOf(response)
      .map((raw) => raw.split(';')[0] ?? '')
      .find((pair) => pair.startsWith('jobit_session=')) ?? ''
  return { id: body.user.id, cookie }
}

const SHARED = 'treg_shared_default_key'

beforeEach(() => {
  seen = []
  resetLimits()
  closeDb()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = SECRET
  delete process.env.JOBIT_SECRET_KEY_FILE
  delete process.env.TREG_DEFAULT_TOKEN
  delete process.env.JOBIT_TREG_TOKEN
  delete process.env.TREG_DEFAULT_DAILY_LIMIT
  delete process.env.TREG_PREMIUM_DAILY_LIMIT
})

afterEach(() => {
  globalThis.fetch = realFetch
})

describe('readQuery', () => {
  test('por defecto el país es UY y otro país fuera de la lista se rechaza', () => {
    expect(readQuery('{"limit":5}')).toEqual({ country: 'UY', limit: 5 })
    expect(readQuery('{"country":"UY","limit":5}')).toEqual({
      country: 'UY',
      limit: 5,
    })
    expect(readQuery('{"country":"AR","limit":5}')).toBeNull()
  })

  test('acepta el país configurado y los de la lista permitida', () => {
    const config = { country: 'UY', countries: ['UY', 'AR'] }
    expect(readQuery('{"country":"AR","limit":5}', config)).toEqual({
      country: 'AR',
      limit: 5,
    })
    expect(
      readQuery('{"country":"AR"}', { country: 'AR', countries: ['AR'] }),
    ).toEqual({ country: 'AR', limit: 50 })
    expect(readQuery('{"country":"CL"}', config)).toBeNull()
    expect(readQuery('{"country":"uruguay"}', config)).toBeNull()
  })

  test('el límite se recorta a lo que el gateway cobra de una vez', () => {
    expect(readQuery('{"limit":5000}')?.limit).toBe(50)
    expect(readQuery('{"limit":0}')?.limit).toBe(1)
    expect(readQuery('{"limit":"diez"}')?.limit).toBe(50)
  })

  test('el cursor es opcional y se recorta', () => {
    expect(readQuery('{}')?.cursor).toBeUndefined()
    expect(readQuery('{"cursor":"abc"}')?.cursor).toBe('abc')
    expect(readQuery(`{"cursor":"${'x'.repeat(400)}"}`)?.cursor).toHaveLength(
      256,
    )
  })

  test('lo que no es un objeto JSON no es una consulta', () => {
    expect(readQuery('no es json')).toBeNull()
    expect(readQuery('[1,2]')).toBeNull()
    expect(readQuery('null')).toBeNull()
  })
})

describe('isKey', () => {
  test('una clave es un texto opaco sin espacios', () => {
    expect(isKey(KEY)).toBe(true)
    expect(isKey(undefined)).toBe(false)
    expect(isKey('')).toBe(false)
    expect(isKey('corta')).toBe(false)
    expect(isKey('con espacios aqui')).toBe(false)
  })
})

describe('POST /api/fuentes/treg', () => {
  test('sin clave contesta 400 y no llama al gateway', async () => {
    stubGateway(() => new Response('{}'))
    const response = await ask('{}', null)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'sin_clave' })
    expect(seen).toHaveLength(0)
  })

  test('reenvía la consulta con la clave y el tope de costo, y devuelve el JSON tal cual', async () => {
    const payload = { output: { jobs: [{ title: 'Dev' }], next_cursor: null } }
    stubGateway(
      () =>
        new Response(JSON.stringify(payload), {
          headers: { 'content-type': 'application/json' },
        }),
    )

    const response = await ask('{"limit":10}')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual(payload)
    expect(response.headers.get('cache-control')).toBe('no-store')
    /** El gateway ya vio el tope de costo, no el de la persona. */
    expect(response.headers.get('x-treg-token')).toBeNull()

    expect(seen).toHaveLength(1)
    const [call] = seen
    expect(call?.url).toBe('https://treg.to/call/treg.companies.jobs.search')
    const headers = new Headers(call?.init.headers)
    expect(headers.get('x-treg-token')).toBe(KEY)
    expect(headers.get('x-treg-route-max-cost')).toBe('0.02')
    expect(headers.get('x-treg-route-strict-filters')).toBe('1')
    expect(JSON.parse(String(call?.init.body))).toEqual({
      title: '*',
      country: 'UY',
      limit: 10,
    })
  })

  test('una clave rechazada por el gateway se dice como tal, sin el detalle', async () => {
    stubGateway(
      () => new Response('{"detail":"invalid token"}', { status: 401 }),
    )
    const response = await ask('{}')
    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'clave_invalida' })
  })

  test('sin saldo en el gateway responde sin_cupo', async () => {
    stubGateway(() => new Response('{}', { status: 402 }))
    expect((await ask('{}')).status).toBe(402)
  })

  test('una caída del gateway es 502, no un 500 con el stack', async () => {
    stubGateway(() => new Response('boom', { status: 500 }))
    const response = await ask('{}')
    expect(response.status).toBe(502)
    expect(await response.json()).toEqual({ error: 'sin_respuesta' })

    stubGateway(() => {
      throw new Error('sin red')
    })
    expect((await ask('{}')).status).toBe(502)
  })

  test('una respuesta enorme se corta', async () => {
    stubGateway(() => new Response('x'.repeat(1_600_000)))
    const response = await ask('{}')
    expect(response.status).toBe(502)
  })

  test('una consulta inválida no llega al gateway', async () => {
    stubGateway(() => new Response('{}'))
    expect((await ask('no es json')).status).toBe(422)
    expect(seen).toHaveLength(0)
  })

  test('un país fuera de la lista permitida contesta 422 y no llega al gateway', async () => {
    stubGateway(() => new Response('{}'))
    const response = await ask('{"country":"AR"}')
    expect(response.status).toBe(422)
    expect(seen).toHaveLength(0)
  })

  test('la instancia configurada usa su país y acepta los de JOBIT_COUNTRIES', async () => {
    const before = {
      country: process.env.JOBIT_COUNTRY,
      countries: process.env.JOBIT_COUNTRIES,
    }
    process.env.JOBIT_COUNTRY = 'UY'
    process.env.JOBIT_COUNTRIES = 'UY,AR'
    try {
      stubGateway(() => new Response('{"output":{"jobs":[]}}'))
      expect((await ask('{"country":"AR","limit":5}')).status).toBe(200)
      const body = JSON.parse(String(seen[0]?.init.body))
      expect(body.country).toBe('AR')
      expect((await ask('{"country":"CL"}')).status).toBe(422)
    } finally {
      if (before.country === undefined) delete process.env.JOBIT_COUNTRY
      else process.env.JOBIT_COUNTRY = before.country
      if (before.countries === undefined) delete process.env.JOBIT_COUNTRIES
      else process.env.JOBIT_COUNTRIES = before.countries
    }
  })

  test('tiene su propio presupuesto: la séptima en un minuto pide esperar', async () => {
    stubGateway(() => new Response('{}'))
    for (let i = 0; i < 6; i++) expect((await ask('{}')).status).toBe(200)
    const response = await ask('{}')
    expect(response.status).toBe(429)
    expect(response.headers.get('retry-after')).not.toBeNull()
  })

  test('un preflight con la clave en el encabezado se permite', async () => {
    const response = await app.handle(
      new Request('http://localhost/api/fuentes/treg', {
        method: 'OPTIONS',
        headers: {
          origin: 'http://localhost:5173',
          'access-control-request-method': 'POST',
          'access-control-request-headers': 'content-type,x-treg-token',
        },
      }),
    )
    expect(response.status).toBeLessThan(400)
    expect(
      response.headers.get('access-control-allow-headers') ?? '',
    ).toContain('treg-token')
  })
})

describe('clave de Treg por defecto (#265)', () => {
  const okPayload = () =>
    new Response(JSON.stringify({ output: { jobs: [], next_cursor: null } }), {
      headers: { 'content-type': 'application/json' },
    })

  test('anónimo sin clave propia sigue recibiendo sin_clave aunque haya clave del servidor', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    stubGateway(okPayload)
    const response = await ask('{}', null)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'sin_clave' })
    expect(seen).toHaveLength(0)
  })

  test('con sesión pero sin clave del servidor también es sin_clave', async () => {
    const { cookie } = await register()
    stubGateway(okPayload)
    const response = await ask('{}', null, cookie)
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'sin_clave' })
    expect(seen).toHaveLength(0)
  })

  test('con sesión usa la clave compartida, descuenta cupo y no expone la clave', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    const { id, cookie } = await register()
    stubGateway(okPayload)

    const response = await ask('{"limit":10}', null, cookie)
    expect(response.status).toBe(200)
    expect(response.headers.get('x-treg-token')).toBeNull()
    expect(response.headers.get('x-treg-remaining')).toBe('2')
    expect(JSON.stringify(await response.json())).not.toContain(SHARED)

    expect(seen).toHaveLength(1)
    const headers = new Headers(seen[0]?.init.headers)
    expect(headers.get('x-treg-token')).toBe(SHARED)
    expect(quota.quotaUsed(id)).toBe(1)

    const status = await statusOf(cookie)
    expect(status.status).toBe(200)
    const body = (await status.json()) as Record<string, unknown>
    expect(body).toEqual({
      default_key: true,
      signed_in: true,
      premium: false,
      daily_limit: 3,
      used: 1,
      remaining: 2,
    })
    const raw = JSON.stringify(body)
    expect(raw).not.toContain(id)
    expect(raw).not.toContain('faku')
    expect(raw).not.toContain(SHARED)
  })

  test('JOBIT_TREG_TOKEN sirve de alias y TREG_DEFAULT_TOKEN tiene prioridad', async () => {
    process.env.JOBIT_TREG_TOKEN = 'treg_alias_worker_key'
    const first = await register('uno')
    stubGateway(okPayload)
    expect((await ask('{}', null, first.cookie)).status).toBe(200)
    expect(new Headers(seen[0]?.init.headers).get('x-treg-token')).toBe(
      'treg_alias_worker_key',
    )

    process.env.TREG_DEFAULT_TOKEN = SHARED
    seen = []
    const second = await register('dos')
    expect((await ask('{}', null, second.cookie)).status).toBe(200)
    expect(new Headers(seen[0]?.init.headers).get('x-treg-token')).toBe(SHARED)
  })

  test('al agotarse el cupo diario responde 429 sin_cupo y no llama al gateway', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    process.env.TREG_DEFAULT_DAILY_LIMIT = '2'
    const { cookie } = await register()
    stubGateway(okPayload)

    expect((await ask('{}', null, cookie)).status).toBe(200)
    expect((await ask('{}', null, cookie)).status).toBe(200)

    const exhausted = await ask('{}', null, cookie)
    expect(exhausted.status).toBe(429)
    expect(await exhausted.json()).toEqual({ error: 'sin_cupo' })
    expect(exhausted.headers.get('x-treg-remaining')).toBe('0')
    expect(seen).toHaveLength(2)

    const status = (await (await statusOf(cookie)).json()) as {
      used: number
      remaining: number
    }
    expect(status.used).toBe(2)
    expect(status.remaining).toBe(0)
  })

  test('la clave propia no gasta cupo y sigue sirviendo sin cuenta', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    process.env.TREG_DEFAULT_DAILY_LIMIT = '1'
    const { id, cookie } = await register()
    stubGateway(okPayload)

    expect((await ask('{}', null, cookie)).status).toBe(200)
    expect(quota.quotaUsed(id)).toBe(1)

    /** Con la clave de la persona el gateway recibe esa clave, no la compartida. */
    expect((await ask('{}', KEY, cookie)).status).toBe(200)
    const own = new Headers(seen[1]?.init.headers)
    expect(own.get('x-treg-token')).toBe(KEY)
    expect(quota.quotaUsed(id)).toBe(1)

    /** Y sin sesión la clave propia sigue funcionando, igual que antes. */
    expect((await ask('{}', KEY)).status).toBe(200)
    expect(quota.quotaUsed(id)).toBe(1)
  })

  test('una respuesta fallida del gateway no consume cupo', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    process.env.TREG_DEFAULT_DAILY_LIMIT = '1'
    const { id, cookie } = await register()
    stubGateway(() => new Response('boom', { status: 500 }))
    expect((await ask('{}', null, cookie)).status).toBe(502)
    expect(quota.quotaUsed(id)).toBe(0)

    stubGateway(() => {
      throw new Error('sin red')
    })
    expect((await ask('{}', null, cookie)).status).toBe(502)
    expect(quota.quotaUsed(id)).toBe(0)

    stubGateway(okPayload)
    expect((await ask('{}', null, cookie)).status).toBe(200)
    expect(quota.quotaUsed(id)).toBe(1)
  })

  test('una consulta inválida no consume cupo ni llama al gateway', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    const { id, cookie } = await register()
    stubGateway(okPayload)
    expect((await ask('no es json', null, cookie)).status).toBe(422)
    expect(seen).toHaveLength(0)
    expect(quota.quotaUsed(id)).toBe(0)
  })

  test('el plan premium de la cuenta aplica el cupo premium', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    process.env.TREG_DEFAULT_DAILY_LIMIT = '1'
    process.env.TREG_PREMIUM_DAILY_LIMIT = '3'
    const { id, cookie } = await register()
    expect(userPlans.grantUserPlan(id, 10).ok).toBe(true)
    stubGateway(okPayload)

    const status = (await (await statusOf(cookie)).json()) as {
      premium: boolean
      daily_limit: number
      remaining: number
    }
    expect(status.premium).toBe(true)
    expect(status.daily_limit).toBe(3)
    expect(status.remaining).toBe(3)

    for (let i = 0; i < 3; i++) {
      expect((await ask('{}', null, cookie)).status).toBe(200)
    }
    expect((await ask('{}', null, cookie)).status).toBe(429)
    expect(seen).toHaveLength(3)
  })

  test('el plan vencido vuelve al cupo gratuito', async () => {
    process.env.TREG_DEFAULT_TOKEN = SHARED
    process.env.TREG_DEFAULT_DAILY_LIMIT = '1'
    process.env.TREG_PREMIUM_DAILY_LIMIT = '5'
    const { id, cookie } = await register()
    userPlans.grantUserPlan(id, 1)
    expect(userPlans.userPlanActive(id)).toBe(true)
    expect(quota.dailyLimitFor(id)).toBe(5)

    const tomorrow = new Date(Date.now() + 2 * 86_400_000)
    expect(userPlans.userPlanActive(id, tomorrow)).toBe(false)
    expect(quota.dailyLimitFor(id, tomorrow)).toBe(1)
    expect((await statusOf(cookie)).status).toBe(200)
  })

  test('GET /api/fuentes/treg/status informa sin sesión y sin datos personales', async () => {
    const off = (await (await statusOf()).json()) as Record<string, unknown>
    expect(off).toEqual({
      default_key: false,
      signed_in: false,
      premium: false,
      daily_limit: 3,
      used: 0,
      remaining: 0,
    })

    process.env.TREG_DEFAULT_TOKEN = SHARED
    const on = (await (await statusOf()).json()) as Record<string, unknown>
    expect(on).toEqual({
      default_key: true,
      signed_in: false,
      premium: false,
      daily_limit: 3,
      used: 0,
      remaining: 0,
    })
  })
})

describe('clave compartida con país configurado (#265 y #266)', () => {
  const okPayload = () =>
    new Response(JSON.stringify({ output: { jobs: [], next_cursor: null } }), {
      headers: { 'content-type': 'application/json' },
    })

  test('la clave compartida usa el país activo y solo acepta los de la lista', async () => {
    const before = {
      country: process.env.JOBIT_COUNTRY,
      countries: process.env.JOBIT_COUNTRIES,
    }
    process.env.JOBIT_COUNTRY = 'AR'
    process.env.JOBIT_COUNTRIES = 'AR,UY'
    process.env.TREG_DEFAULT_TOKEN = SHARED
    try {
      const { id, cookie } = await register()
      stubGateway(okPayload)

      expect((await ask('{"limit":5}', null, cookie)).status).toBe(200)
      expect(JSON.parse(String(seen[0]?.init.body)).country).toBe('AR')
      expect(new Headers(seen[0]?.init.headers).get('x-treg-token')).toBe(
        SHARED,
      )
      expect(quota.quotaUsed(id)).toBe(1)

      expect(
        (await ask('{"country":"UY","limit":5}', null, cookie)).status,
      ).toBe(200)
      expect(JSON.parse(String(seen[1]?.init.body)).country).toBe('UY')
      expect(quota.quotaUsed(id)).toBe(2)

      const rejected = await ask('{"country":"CL"}', null, cookie)
      expect(rejected.status).toBe(422)
      expect(await rejected.json()).toEqual({ error: 'consulta_invalida' })
      expect(seen).toHaveLength(2)
      expect(quota.quotaUsed(id)).toBe(2)
    } finally {
      if (before.country === undefined) delete process.env.JOBIT_COUNTRY
      else process.env.JOBIT_COUNTRY = before.country
      if (before.countries === undefined) delete process.env.JOBIT_COUNTRIES
      else process.env.JOBIT_COUNTRIES = before.countries
    }
  })

  test('la clave propia también respeta el país permitido y no gasta cupo', async () => {
    const before = {
      country: process.env.JOBIT_COUNTRY,
      countries: process.env.JOBIT_COUNTRIES,
    }
    process.env.JOBIT_COUNTRY = 'AR'
    process.env.JOBIT_COUNTRIES = 'AR,UY'
    process.env.TREG_DEFAULT_TOKEN = SHARED
    try {
      const { id } = await register()
      stubGateway(okPayload)

      expect((await ask('{"country":"CL"}', KEY)).status).toBe(422)
      expect(seen).toHaveLength(0)

      expect((await ask('{"country":"UY"}', KEY)).status).toBe(200)
      expect(new Headers(seen[0]?.init.headers).get('x-treg-token')).toBe(KEY)
      expect(JSON.parse(String(seen[0]?.init.body)).country).toBe('UY')
      expect(quota.quotaUsed(id)).toBe(0)
    } finally {
      if (before.country === undefined) delete process.env.JOBIT_COUNTRY
      else process.env.JOBIT_COUNTRY = before.country
      if (before.countries === undefined) delete process.env.JOBIT_COUNTRIES
      else process.env.JOBIT_COUNTRIES = before.countries
    }
  })
})
