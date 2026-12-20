import { afterEach, describe, expect, test } from 'bun:test'
import { askEther, fetchEtherStatus } from './api.ts'
import {
  ETHER_CONSENT_KEY,
  ETHER_MAX_MESSAGE,
  type EtherStatus,
  EtherRequestError,
  canSendEther,
  etherErrorKey,
  etherErrorKind,
  etherGate,
  readEtherConsent,
  writeEtherConsent,
} from './ether.ts'

const realFetch = globalThis.fetch
const realStorage = (globalThis as { localStorage?: Storage }).localStorage

afterEach(() => {
  globalThis.fetch = realFetch
  if (realStorage === undefined) {
    delete (globalThis as { localStorage?: Storage }).localStorage
  } else {
    ;(globalThis as { localStorage?: Storage }).localStorage = realStorage
  }
})

const status = (overrides: Partial<EtherStatus> = {}): EtherStatus => ({
  signedIn: true,
  premium: true,
  available: true,
  dailyLimit: 20,
  used: 0,
  remaining: 20,
  ...overrides,
})

const json = (body: unknown, statusCode = 200, headers = {}): Response =>
  new Response(JSON.stringify(body), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json', ...headers },
  })

describe('etherGate', () => {
  test('mientras carga o si falló el estado no abre el chat', () => {
    expect(etherGate(null, 'loading')).toBe('loading')
    expect(etherGate(null, 'error')).toBe('error')
  })

  test('anónimo, sin premium, sin proveedor y sin cupo tienen su estado', () => {
    expect(
      etherGate(status({ signedIn: false, premium: false }), 'ready'),
    ).toBe('anonymous')
    expect(etherGate(status({ premium: false }), 'ready')).toBe('needsPremium')
    expect(etherGate(status({ available: false }), 'ready')).toBe('unavailable')
    expect(etherGate(status({ remaining: 0 }), 'ready')).toBe('limit')
  })

  test('con sesión, premium, proveedor y cupo está listo', () => {
    expect(etherGate(status(), 'ready')).toBe('ready')
    expect(etherGate(status({ remaining: 1 }), 'ready')).toBe('ready')
  })
})

describe('errores de Ether', () => {
  test('cada estado de /api/ether/ask se traduce a una clave propia', () => {
    expect(etherErrorKind(new EtherRequestError(401))).toBe('signedOut')
    expect(etherErrorKind(new EtherRequestError(403, 'sin_plan_premium'))).toBe(
      'premium',
    )
    expect(etherErrorKind(new EtherRequestError(422))).toBe('invalid')
    expect(etherErrorKind(new EtherRequestError(429))).toBe('limit')
    expect(etherErrorKind(new EtherRequestError(502))).toBe('provider')
    expect(etherErrorKind(new EtherRequestError(503))).toBe('unavailable')
    expect(etherErrorKind(new EtherRequestError(504))).toBe('timeout')
    expect(etherErrorKind(new EtherRequestError(418))).toBe('generic')
    expect(etherErrorKind(new Error('red caída'))).toBe('generic')

    expect(etherErrorKey(new EtherRequestError(403))).toBe(
      'ether.chat.error.premium',
    )
    expect(etherErrorKey(new EtherRequestError(429))).toBe(
      'ether.chat.error.limit',
    )
    expect(etherErrorKey(new Error('red caída'))).toBe(
      'ether.chat.error.generic',
    )
  })
})

describe('canSendEther', () => {
  const gate = { accepted: true, sending: false, remaining: 5 }

  test('exige consentimiento, cupo, texto y que no esté enviando', () => {
    expect(canSendEther('Hola', gate)).toBe(true)
    expect(canSendEther('  Hola  ', gate)).toBe(true)
    expect(canSendEther('Hola', { ...gate, accepted: false })).toBe(false)
    expect(canSendEther('Hola', { ...gate, sending: true })).toBe(false)
    expect(canSendEther('Hola', { ...gate, remaining: 0 })).toBe(false)
    expect(canSendEther('', gate)).toBe(false)
    expect(canSendEther('   ', gate)).toBe(false)
  })

  test('el tope es de 1000 letras después de recortar', () => {
    expect(canSendEther('a'.repeat(ETHER_MAX_MESSAGE), gate)).toBe(true)
    expect(canSendEther('a'.repeat(ETHER_MAX_MESSAGE + 1), gate)).toBe(false)
    expect(canSendEther(`  ${'a'.repeat(ETHER_MAX_MESSAGE)}  `, gate)).toBe(
      true,
    )
  })
})

describe('consentimiento local de Ether', () => {
  const fakeStorage = () => {
    const data = new Map<string, string>()
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value)
      },
      removeItem: (key: string) => {
        data.delete(key)
      },
      clear: () => data.clear(),
      key: (index: number) => [...data.keys()][index] ?? null,
      length: 0,
    } as Storage
    return { data, storage }
  }

  test('guarda solo un booleano y lo puede borrar', () => {
    const { data, storage } = fakeStorage()
    ;(globalThis as { localStorage?: Storage }).localStorage = storage
    expect(readEtherConsent()).toBe(false)
    writeEtherConsent(true)
    expect(readEtherConsent()).toBe(true)
    expect([...data.entries()]).toEqual([[ETHER_CONSENT_KEY, '1']])
    writeEtherConsent(false)
    expect(readEtherConsent()).toBe(false)
    expect([...data.keys()]).toEqual([])
  })

  test('sin almacenamiento no falla y no recuerda nada', () => {
    delete (globalThis as { localStorage?: Storage }).localStorage
    expect(readEtherConsent()).toBe(false)
    expect(() => writeEtherConsent(true)).not.toThrow()
  })
})

describe('cliente de Ether', () => {
  test('status pide /api/ether/status sin caché', async () => {
    let seen = ''
    let init: RequestInit | undefined
    globalThis.fetch = (async (
      input: string | URL | Request,
      options?: RequestInit,
    ) => {
      seen = String(input)
      init = options
      return json(status())
    }) as unknown as typeof fetch
    const controller = new AbortController()
    const value = await fetchEtherStatus(controller.signal)
    expect(seen).toBe('/api/ether/status')
    expect(init?.cache).toBe('no-store')
    expect(init?.signal).toBe(controller.signal)
    expect(value.remaining).toBe(20)
  })

  test('ask manda el mensaje por POST y devuelve respuesta y cupo', async () => {
    let seen = ''
    let init: RequestInit | undefined
    globalThis.fetch = (async (
      input: string | URL | Request,
      options?: RequestInit,
    ) => {
      seen = String(input)
      init = options
      return json({ answer: 'Respuesta', remaining: 18 })
    }) as unknown as typeof fetch
    const answer = await askEther('¿Cómo busco?')
    expect(seen).toBe('/api/ether/ask')
    expect(init?.method).toBe('POST')
    expect(JSON.parse(String(init?.body))).toEqual({ message: '¿Cómo busco?' })
    expect(answer).toEqual({ answer: 'Respuesta', remaining: 18 })
  })

  test('ask traduce 403 sin_plan_premium y 429 con Retry-After', async () => {
    globalThis.fetch = (async () =>
      json({ error: 'sin_plan_premium' }, 403)) as unknown as typeof fetch
    await expect(askEther('hola')).rejects.toMatchObject({
      status: 403,
      code: 'sin_plan_premium',
    })

    globalThis.fetch = (async () =>
      json({ error: 'tope' }, 429, {
        'Retry-After': '3600',
      })) as unknown as typeof fetch
    await askEther('hola').catch((error: unknown) => {
      expect(error).toBeInstanceOf(EtherRequestError)
      if (error instanceof EtherRequestError) {
        expect(error.status).toBe(429)
        expect(error.retryAfter).toBe(3600)
      }
    })
  })
})
