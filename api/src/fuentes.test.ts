import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'

const { app } = await import('./index.ts')
const { isKey, readQuery } = await import('./fuentes.ts')
const { resetLimits } = await import('./limit.ts')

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

const ask = (body: string, token: string | null = KEY): Promise<Response> =>
  app.handle(
    new Request('http://localhost/api/fuentes/treg', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(token === null ? {} : { 'x-treg-token': token }),
      },
      body,
    }),
  )

beforeEach(() => {
  seen = []
  resetLimits()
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
