import { createHmac } from 'node:crypto'
import { describe, expect, test } from 'bun:test'
import type { Order } from '../payments.ts'
import {
  DLOCAL_BAD_SIGNATURE,
  DLOCAL_PENDING,
  createDlocalProvider,
  mapDlocalStatus,
  type FetchFn,
} from './dlocal.ts'

const ORDER: Order = {
  id: 'o1',
  item: { kind: 'boost', service_id: 's1', days: 7 },
  amount: { value: 700, currency: 'UYU', rate: null },
  jurisdiction: {
    provider_country: 'UY',
    customer_country: 'UY',
    regime: 'iva-basico',
    tax_rate: 0.22,
  },
  day: '2026-11-05',
}

interface SeenCall {
  url: string
  init?: RequestInit
}

const providerWith = (
  respond: (call: SeenCall) => Response,
  calls: SeenCall[] = [],
) =>
  createDlocalProvider({
    apiKey: 'api-key',
    secretKey: 'secret-key',
    baseUrl: 'https://api-sbx.dlocalgo.com/',
    publicUrl: 'https://jobit.example/',
    fetchFn: (async (url: string, init?: RequestInit) => {
      calls.push({ url, init })
      return respond({ url, init })
    }) satisfies FetchFn,
  })

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

const sign = (rawBody: string, secret = 'secret-key'): string =>
  `V2-HMAC-SHA256, Signature: ${createHmac('sha256', secret)
    .update('api-key' + rawBody)
    .digest('hex')}`

const webhookRequest = (rawBody: string, authorization: string): Request =>
  new Request('https://jobit.example/api/webhooks/dlocalgo', {
    method: 'POST',
    headers: { Authorization: authorization },
    body: rawBody,
  })

describe('supports', () => {
  test('cubre LATAM y el resto de países documentados, y rechaza US/EU', () => {
    const provider = providerWith(() => json({}))
    const supports = (providerCountry: string, customerCountry: string) =>
      provider.supports({
        ...ORDER.jurisdiction,
        provider_country: providerCountry,
        customer_country: customerCountry,
      })

    expect(supports('UY', 'UY')).toBe(true)
    expect(supports('UY', 'AR')).toBe(true)
    expect(supports('BR', 'MX')).toBe(true)
    expect(supports('UY', 'US')).toBe(false)
    expect(supports('UY', 'ES')).toBe(false)
    expect(supports('UY', 'DE')).toBe(false)
    expect(supports('US', 'UY')).toBe(false)
  })
})

describe('createCheckout', () => {
  test('postea el pago a dLocal Go y mapea id y redirect_url', async () => {
    const calls: SeenCall[] = []
    const provider = providerWith(
      () =>
        json({ id: 'DP-1', redirect_url: 'https://checkout.example/pagar' }),
      calls,
    )

    const session = await provider.createCheckout(ORDER)

    expect(session).toEqual({
      ok: true,
      value: {
        ref: { provider: 'dlocalgo', external_id: 'DP-1' },
        url: 'https://checkout.example/pagar',
      },
    })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.url).toBe('https://api-sbx.dlocalgo.com/v1/payments')
    expect(calls[0]?.init?.method).toBe('POST')
    const headers = calls[0]?.init?.headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer api-key:secret-key')
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({
      amount: 700,
      currency: 'UYU',
      country: 'UY',
      order_id: 'o1',
      description: 'Destacado JobIt: 7 días',
      notification_url: 'https://jobit.example/api/webhooks/dlocalgo',
      success_url: 'https://jobit.example/',
    })
  })

  test('un HTTP de error es Result error y no filtra credenciales', async () => {
    const provider = providerWith(() => json({ error: 'no' }, 403))
    const session = await provider.createCheckout(ORDER)
    expect(session.ok).toBe(false)
    if (!session.ok) {
      expect(session.error).not.toContain('secret-key')
      expect(session.error).not.toContain('api-key')
    }
  })

  test('una respuesta sin id o sin redirect_url es error', async () => {
    const sinId = providerWith(() =>
      json({ redirect_url: 'https://x.example' }),
    )
    expect((await sinId.createCheckout(ORDER)).ok).toBe(false)
    const sinUrl = providerWith(() => json({ id: 'DP-1' }))
    expect((await sinUrl.createCheckout(ORDER)).ok).toBe(false)
  })

  test('splitPayout devuelve el total a la plataforma, sin llamada a la API', async () => {
    const calls: SeenCall[] = []
    const provider = providerWith(() => json({}), calls)
    const payout = await provider.splitPayout(ORDER)
    expect(payout).toEqual({
      ok: true,
      value: {
        ref: { provider: 'dlocalgo', external_id: 'o1' },
        amount: ORDER.amount,
      },
    })
    expect(calls).toHaveLength(0)
  })
})

describe('verifyWebhook', () => {
  const pago = (status: string) =>
    json({
      id: 'DP-1',
      amount: 700,
      currency: 'UYU',
      status,
      order_id: 'o1',
    })

  test('con firma válida recupera el pago y mapea PAID a paid', async () => {
    const calls: SeenCall[] = []
    const provider = providerWith(() => pago('PAID'), calls)
    const rawBody = '{"payment_id":"DP-1"}'

    const event = await provider.verifyWebhook(
      webhookRequest(rawBody, sign(rawBody)),
    )

    expect(event).toEqual({
      ok: true,
      value: {
        ref: { provider: 'dlocalgo', external_id: 'DP-1' },
        order_id: 'o1',
        type: 'paid',
        amount: { value: 700, currency: 'UYU', rate: null },
      },
    })
    expect(calls[0]?.url).toBe('https://api-sbx.dlocalgo.com/v1/payments/DP-1')
    expect(calls[0]?.init?.method).toBe('GET')
  })

  test('con firma mala no devuelve evento ni consulta el pago', async () => {
    const calls: SeenCall[] = []
    const provider = providerWith(() => pago('PAID'), calls)
    const rawBody = '{"payment_id":"DP-1"}'

    const event = await provider.verifyWebhook(
      webhookRequest(rawBody, sign(rawBody, 'otra-clave')),
    )

    expect(event).toEqual({ ok: false, error: DLOCAL_BAD_SIGNATURE })
    expect(calls).toHaveLength(0)
  })

  test('REJECTED, CANCELLED y EXPIRED son failed; PENDING y lo desconocido, error', async () => {
    expect(mapDlocalStatus('PAID')).toEqual({ ok: true, value: 'paid' })
    for (const status of ['REJECTED', 'CANCELLED', 'EXPIRED'])
      expect(mapDlocalStatus(status)).toEqual({ ok: true, value: 'failed' })
    expect(mapDlocalStatus('REFUNDED')).toEqual({
      ok: true,
      value: 'refunded',
    })
    expect(mapDlocalStatus('PENDING')).toEqual({
      ok: false,
      error: DLOCAL_PENDING,
    })
    expect(mapDlocalStatus('QUE_ES_ESTO').ok).toBe(false)
    expect(mapDlocalStatus(undefined).ok).toBe(false)

    const rawBody = '{"payment_id":"DP-1"}'
    const provider = providerWith(() => pago('PENDING'))
    expect(
      await provider.verifyWebhook(webhookRequest(rawBody, sign(rawBody))),
    ).toEqual({ ok: false, error: DLOCAL_PENDING })
  })
})
