import { createHmac } from 'node:crypto'
import { afterAll, beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.DLOCALGO_API_KEY = 'api-key'
process.env.DLOCALGO_SECRET_KEY = 'secret-key'
process.env.PAYMENTS_PUBLIC_URL = 'https://jobit.example'
process.env.BOOST_PRICE_PER_DAY_UYU = '100'

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const boosts = await import('./boosts.ts')
const orders = await import('./orders.ts')
const services = await import('./services.ts')

const realFetch = globalThis.fetch

/** dLocal Go de mentira: crea el pago y lo devuelve PAID al recuperar. */
function stubDlocal() {
  globalThis.fetch = (async (
    url: string | URL | Request,
    init?: RequestInit,
  ) => {
    const href = String(url)
    if (href.endsWith('/v1/payments'))
      return new Response(
        JSON.stringify({
          id: 'DP-1',
          redirect_url: 'https://checkout.example/pagar',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    if (href.endsWith('/v1/payments/DP-1'))
      return new Response(
        JSON.stringify({
          id: 'DP-1',
          amount: 700,
          currency: 'UYU',
          status: 'PAID',
          order_id: 'stub',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    return realFetch(url as Parameters<typeof realFetch>[0], init)
  }) as typeof fetch
}

afterAll(() => {
  globalThis.fetch = realFetch
  delete process.env.DLOCALGO_API_KEY
  delete process.env.DLOCALGO_SECRET_KEY
  delete process.env.PAYMENTS_PUBLIC_URL
  delete process.env.BOOST_PRICE_PER_DAY_UYU
})

beforeEach(() => {
  closeDb()
  resetLimits()
  stubDlocal()
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const send = (
  method: string,
  body?: unknown,
  cookie?: string,
): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
    ...(cookie ? { cookie } : {}),
  },
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
})

async function sesion(handle = 'juana'): Promise<string> {
  const response = await call(
    '/api/auth/register',
    send('POST', {
      handle,
      display_name: 'Juana Pérez',
      password: 'una clave larga',
      accept_terms: true,
    }),
  )
  return (response.headers.get('set-cookie') ?? '').split(';')[0] ?? ''
}

async function servicioPropio(cookie: string): Promise<string> {
  const response = await call(
    '/api/services',
    send('POST', { title: 'Electricista', category: 'oficios' }, cookie),
  )
  const created = (await response.json()) as { id: string }
  services.setStatus(created.id, 'published', new Date())
  return created.id
}

const firmar = (rawBody: string): string =>
  `V2-HMAC-SHA256, Signature: ${createHmac('sha256', 'secret-key')
    .update('api-key' + rawBody)
    .digest('hex')}`

describe('precio público', () => {
  test('con configuración completa dice disponible y el precio', async () => {
    const response = await call('/api/payments/boost')
    expect(await response.json()).toEqual({
      available: true,
      pricePerDayUyu: 100,
      currency: 'UYU',
    })
  })
})

describe('checkout', () => {
  test('sin sesión no hay checkout', async () => {
    const response = await call(
      '/api/services/mine/loquesea/boost/checkout',
      send('POST', { days: 7 }),
    )
    expect(response.status).toBe(401)
  })

  test('ajeno e inexistente contestan lo mismo: 404', async () => {
    const duena = await sesion()
    const id = await servicioPropio(duena)
    const ajena = await sesion('otra')

    const ajeno = await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7 }, ajena),
    )
    const inexistente = await call(
      '/api/services/mine/no-existe/boost/checkout',
      send('POST', { days: 7 }, ajena),
    )
    expect(ajeno.status).toBe(404)
    expect(inexistente.status).toBe(404)
  })

  test('la dueña obtiene la URL de pago y la orden queda pendiente con el precio', async () => {
    const cookie = await sesion()
    const id = await servicioPropio(cookie)

    const response = await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7 }, cookie),
    )
    expect(response.status).toBe(200)
    const body = (await response.json()) as { url: string; order_id: string }
    expect(body.url).toBe('https://checkout.example/pagar')

    const stored = orders.getById(body.order_id)
    expect(stored?.status).toBe('pending')
    expect(stored?.external_id).toBe('DP-1')
    expect(stored?.amount).toEqual({ value: 700, currency: 'UYU', rate: null })
    expect(orders.getByExternalId('dlocalgo', 'DP-1')?.id).toBe(body.order_id)
  })

  test('USD no se cobra por ahora y un país no cubierto es 422', async () => {
    const cookie = await sesion()
    const id = await servicioPropio(cookie)

    const usd = await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7, currency: 'USD' }, cookie),
    )
    expect(usd.status).toBe(422)

    const us = await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7, customer_country: 'US' }, cookie),
    )
    expect(us.status).toBe(422)
  })
})

describe('webhook', () => {
  test('un pago confirmado otorga el destacado una sola vez', async () => {
    const cookie = await sesion()
    const id = await servicioPropio(cookie)

    const checkout = await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7 }, cookie),
    )
    expect(checkout.status).toBe(200)

    const rawBody = '{"payment_id":"DP-1"}'
    const notificar = () =>
      call('/api/webhooks/dlocalgo', {
        method: 'POST',
        headers: { Authorization: firmar(rawBody) },
        body: rawBody,
      })

    expect((await notificar()).status).toBe(200)
    expect(services.byId(id)?.featured).toBe(true)
    const hasta = services.byId(id)?.boost_until

    // El reintento de dLocal no extiende el destacado.
    expect((await notificar()).status).toBe(200)
    expect(services.byId(id)?.boost_until).toBe(hasta)
  })

  test('con la firma mala no otorga nada y contesta 401', async () => {
    const cookie = await sesion()
    const id = await servicioPropio(cookie)
    await call(
      `/api/services/mine/${id}/boost/checkout`,
      send('POST', { days: 7 }, cookie),
    )

    const rawBody = '{"payment_id":"DP-1"}'
    const response = await call('/api/webhooks/dlocalgo', {
      method: 'POST',
      headers: {
        Authorization: 'V2-HMAC-SHA256, Signature: ' + '0'.repeat(64),
      },
      body: rawBody,
    })
    expect(response.status).toBe(401)
    expect(services.byId(id)?.boost_until).toBe('')
    expect(boosts.active()).toEqual([])
  })
})
