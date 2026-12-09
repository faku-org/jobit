import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  BLOCKED,
  CODE_ALPHABET,
  CODE_LENGTH,
  LINK_STORAGE_KEY,
  cancelPairing,
  claimPairing,
  clearLink,
  codeFromHash,
  createPairing,
  decryptState,
  derivePairing,
  encryptState,
  formatCode,
  fromBase64Url,
  linkToken,
  loadLink,
  newCode,
  newLinkKey,
  normalizeCode,
  pairingUrl,
  pullLinked,
  pushLinked,
  saveLink,
  toBase64Url,
  unlinkRemote,
  unwrapLinkKey,
  wrapLinkKey,
} from './deviceSync.ts'
import {
  DEFAULT_PRIVACY,
  type Privacy,
  privacyOf,
  withCategory,
  withZdr,
} from './privacy.ts'
import { EMPTY_PROFILE } from './profile.ts'
import type { SyncedState } from './sync.ts'
import { EMPTY_PREFERENCES } from './types.ts'

const open: Privacy = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)

const state = (marker: string): SyncedState => ({
  saved: [marker],
  dismissed: [],
  preferences: EMPTY_PREFERENCES,
  applications: [],
  sources: [],
  feeds: [],
  companies: [],
  profile: EMPTY_PROFILE,
})

describe('el código', () => {
  test('son 8 caracteres del alfabeto sin ambiguos', () => {
    for (let i = 0; i < 200; i++) {
      const code = newCode()
      expect(code).toHaveLength(CODE_LENGTH)
      for (const char of code) expect(CODE_ALPHABET).toContain(char)
    }
    expect(CODE_ALPHABET).toHaveLength(32)
    for (const bad of '01OI') expect(CODE_ALPHABET).not.toContain(bad)
  })

  test('no se repite entre códigos', () => {
    const codes = new Set(Array.from({ length: 500 }, newCode))
    expect(codes.size).toBe(500)
  })

  test('se normaliza lo que se tipea', () => {
    expect(normalizeCode('abcd-2345')).toBe('ABCD2345')
    expect(normalizeCode(' ABCD 2345 ')).toBe('ABCD2345')
    expect(normalizeCode('ABCD234')).toBeNull()
    expect(normalizeCode('ABCD23456')).toBeNull()
    expect(normalizeCode('ABCD234O')).toBeNull()
    expect(normalizeCode('')).toBeNull()
    expect(formatCode('ABCD2345')).toBe('ABCD-2345')
  })

  test('el QR lleva el código en el fragmento y se lee de vuelta', () => {
    const url = pairingUrl('https://jobit.example', 'ABCD2345')
    expect(url).toBe('https://jobit.example/?view=settings#vincular=ABCD2345')
    expect(new URL(url).search).not.toContain('ABCD2345')
    expect(codeFromHash(new URL(url).hash)).toBe('ABCD2345')
    expect(codeFromHash('#dispositivos')).toBeNull()
    expect(codeFromHash('#vincular=nada')).toBeNull()
  })
})

describe('la derivación de claves', () => {
  test('el mismo código da lo mismo; otro código, otra cosa', async () => {
    const one = await derivePairing('ABCD2345')
    const again = await derivePairing('ABCD2345')
    const other = await derivePairing('ABCD2346')
    expect(again.lookup).toBe(one.lookup)
    expect(other.lookup).not.toBe(one.lookup)
    expect(fromBase64Url(one.lookup)).toHaveLength(32)
  })

  test('la clave de envoltura no se puede exportar', async () => {
    const pairing = await derivePairing('ABCD2345')
    expect(pairing.wrapKey.extractable).toBe(false)
    await expect(
      crypto.subtle.exportKey('raw', pairing.wrapKey),
    ).rejects.toBeDefined()
  })

  test('la clave de enlace viaja envuelta y solo la abre el mismo código', async () => {
    const linkKey = newLinkKey()
    const pairing = await derivePairing('ABCD2345')
    const wrapped = await wrapLinkKey(pairing, linkKey)

    expect(wrapped).not.toContain(linkKey)
    expect(await unwrapLinkKey(pairing, wrapped)).toBe(linkKey)

    const wrong = await derivePairing('ZZZZ2345')
    expect(await unwrapLinkKey(wrong, wrapped)).toBeNull()
  })

  test('lo que el servidor cambie no pasa por válido', async () => {
    const pairing = await derivePairing('ABCD2345')
    const wrapped = await wrapLinkKey(pairing, newLinkKey())
    const bytes = fromBase64Url(wrapped)
    if (!bytes) throw new Error('base64 inválido')
    bytes[20] = (bytes[20] ?? 0) ^ 1

    expect(await unwrapLinkKey(pairing, toBase64Url(bytes))).toBeNull()
    expect(await unwrapLinkKey(pairing, 'corto')).toBeNull()
    expect(await unwrapLinkKey(pairing, '***')).toBeNull()
  })

  test('el token sale de la clave pero no la revela, y es estable', async () => {
    const linkKey = newLinkKey()
    const token = await linkToken(linkKey)
    expect(await linkToken(linkKey)).toBe(token)
    expect(token).not.toBe(linkKey)
    expect(await linkToken(newLinkKey())).not.toBe(token)
    expect(fromBase64Url(token)).toHaveLength(32)
  })
})

describe('el estado cifrado', () => {
  test('ida y vuelta, y el texto no se ve en el blob', async () => {
    const linkKey = newLinkKey()
    const blob = await encryptState(linkKey, state('MARCA-EN-CLARO'))

    expect(blob).toMatch(/^1\.[\w-]+\.[\w-]+$/)
    expect(blob).not.toContain('MARCA')
    const plain = atob(
      blob.split('.')[2]?.replaceAll('-', '+').replaceAll('_', '/') ?? '',
    )
    expect(plain).not.toContain('MARCA')

    expect(await decryptState(linkKey, blob)).toEqual(state('MARCA-EN-CLARO'))
  })

  test('cada envío lleva un IV nuevo', async () => {
    const linkKey = newLinkKey()
    const ivs = new Set<string>()
    for (let i = 0; i < 50; i++) {
      const blob = await encryptState(linkKey, state('a'))
      ivs.add(blob.split('.')[1] ?? '')
    }
    expect(ivs.size).toBe(50)
  })

  test('otra clave, un blob tocado o un formato ajeno no descifran', async () => {
    const linkKey = newLinkKey()
    const blob = await encryptState(linkKey, state('a'))

    expect(await decryptState(newLinkKey(), blob)).toBeNull()
    // Un carácter del medio del cifrado, siempre distinto del que había: el
    // último puede ser 'A' ya o llevar bits de relleno que no cambian los bytes.
    const at = Math.floor(blob.length * 0.75)
    const tampered = `${blob.slice(0, at)}${blob[at] === 'A' ? 'B' : 'A'}${blob.slice(at + 1)}`
    expect(await decryptState(linkKey, tampered)).toBeNull()
    expect(await decryptState(linkKey, `2.${blob.slice(2)}`)).toBeNull()
    expect(await decryptState(linkKey, '1.x')).toBeNull()
    expect(await decryptState(linkKey, '')).toBeNull()
    expect(await decryptState(linkKey, `${blob}.extra`)).toBeNull()
  })

  test('una clave de enlace malformada falla cerrado', async () => {
    await expect(encryptState('corta', state('a'))).rejects.toThrow()
    await expect(linkToken('corta')).rejects.toThrow()
  })
})

describe('el guardado local', () => {
  const memory = (): Storage => {
    const items = new Map<string, string>()
    return {
      getItem: (key) => items.get(key) ?? null,
      setItem: (key, value) => void items.set(key, value),
      removeItem: (key) => void items.delete(key),
    } as Storage
  }

  test('guarda, lee y borra la clave', () => {
    const storage = memory()
    const linkKey = newLinkKey()
    expect(loadLink(storage)).toBeNull()

    saveLink(linkKey, storage)
    expect(loadLink(storage)).toBe(linkKey)
    expect(storage.getItem(LINK_STORAGE_KEY)).toContain(linkKey)

    clearLink(storage)
    expect(loadLink(storage)).toBeNull()
    expect(storage.getItem(LINK_STORAGE_KEY)).toBeNull()
  })

  test('lo corrupto se trata como sin enlace', () => {
    const storage = memory()
    storage.setItem(LINK_STORAGE_KEY, '{no es json')
    expect(loadLink(storage)).toBeNull()
    storage.setItem(LINK_STORAGE_KEY, JSON.stringify({ key: 'corta' }))
    expect(loadLink(storage)).toBeNull()
    storage.setItem(LINK_STORAGE_KEY, JSON.stringify({ key: 7 }))
    expect(loadLink(storage)).toBeNull()
  })
})

interface Call {
  url: string
  init: RequestInit
}

/** Un servidor de mentira que guarda lo mismo que el real: sin interpretar. */
function fakeServer() {
  const calls: Call[] = []
  const pairings = new Map<string, string>()
  const blobs = new Map<string, { blob: string; version: number }>()
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status })

  const handler = (input: string | URL | Request, init: RequestInit = {}) => {
    const url = String(input)
    calls.push({ url, init })
    const headers = new Headers(init.headers)
    const body = typeof init.body === 'string' ? JSON.parse(init.body) : {}

    if (url === '/api/link/pair') {
      pairings.set(body.lookup, body.wrapped)
      return Promise.resolve(reply({ ttl_seconds: 300 }, 201))
    }
    if (url === '/api/link/claim') {
      const wrapped = pairings.get(body.lookup)
      pairings.delete(body.lookup)
      return Promise.resolve(
        wrapped ? reply({ wrapped }) : reply({ error: 'no' }, 404),
      )
    }
    const token = headers.get('x-link-token') ?? ''
    if (init.method === 'PUT') {
      const version = (blobs.get(token)?.version ?? 0) + 1
      blobs.set(token, { blob: body.blob, version })
      return Promise.resolve(reply({ version }))
    }
    if (init.method === 'DELETE') {
      blobs.delete(token)
      return Promise.resolve(reply({ status: 'ok' }))
    }
    const found = blobs.get(token)
    return Promise.resolve(reply(found ?? { version: 0, blob: null }))
  }
  return { calls, pairings, blobs, handler }
}

const realFetch = globalThis.fetch
let server = fakeServer()

beforeEach(() => {
  server = fakeServer()
  globalThis.fetch = server.handler as unknown as typeof fetch
})
afterEach(() => {
  globalThis.fetch = realFetch
})

const messages = { invalid: 'inválido', unreadable: 'ilegible' }

describe('el recorrido completo, PC y celular', () => {
  test('la PC crea el código, el celular lo canjea y los dos ven el mismo estado', async () => {
    const code = newCode()
    const pcKey = newLinkKey()

    expect((await createPairing(open, pcKey, code)).ok).toBe(true)
    expect((await pushLinked(open, pcKey, state('desde-la-pc'))).ok).toBe(true)

    const claimed = await claimPairing(open, code, messages)
    expect(claimed).toEqual({ ok: true, value: pcKey })

    const pulled = await pullLinked(open, pcKey, messages)
    expect(pulled.ok && pulled.value.state).toEqual(state('desde-la-pc'))
    expect(pulled.ok && pulled.value.version).toBe(1)
  })

  test('el código sirve una sola vez', async () => {
    const code = newCode()
    await createPairing(open, newLinkKey(), code)

    expect((await claimPairing(open, code, messages)).ok).toBe(true)
    expect((await claimPairing(open, code, messages)).ok).toBe(false)
  })

  test('un código equivocado no entrega nada', async () => {
    await createPairing(open, newLinkKey(), 'ABCD2345')
    expect((await claimPairing(open, 'ABCD2346', messages)).ok).toBe(false)
  })

  test('si el servidor cambia la clave envuelta, el celular la rechaza', async () => {
    const code = newCode()
    await createPairing(open, newLinkKey(), code)
    const pairing = await derivePairing(code)
    const other = await derivePairing('ZZZZ2345')
    server.pairings.set(pairing.lookup, await wrapLinkKey(other, newLinkKey()))

    const claimed = await claimPairing(open, code, messages)
    expect(claimed).toEqual({ ok: false, error: messages.invalid })
  })

  test('un blob que no descifra se avisa y no se aplica', async () => {
    const linkKey = newLinkKey()
    await pushLinked(open, newLinkKey(), state('de-otro'))
    const token = await linkToken(linkKey)
    server.blobs.set(token, { blob: '1.AAAA.BBBB', version: 3 })

    const pulled = await pullLinked(open, linkKey, messages)
    expect(pulled).toEqual({ ok: false, error: messages.unreadable })
  })

  test('desenlazar borra el blob del servidor', async () => {
    const linkKey = newLinkKey()
    await pushLinked(open, linkKey, state('a'))
    expect(server.blobs.size).toBe(1)

    expect((await unlinkRemote(open, linkKey)).ok).toBe(true)
    expect(server.blobs.size).toBe(0)
  })
})

describe('lo que ve el servidor', () => {
  test('ni el código, ni la clave, ni el estado salen en claro', async () => {
    const code = 'ABCD2345'
    const linkKey = newLinkKey()

    await createPairing(open, linkKey, code)
    await pushLinked(open, linkKey, state('MARCA-EN-CLARO'))
    await pullLinked(open, linkKey, messages)
    await claimPairing(open, code, messages)

    const sent = JSON.stringify(server.calls)
    expect(sent).not.toContain(code)
    expect(sent).not.toContain(linkKey)
    expect(sent).not.toContain('MARCA')
    expect(sent).not.toContain(formatCode(code))
  })

  test('la clave de enlace no sale ni derivada al celular por la URL', async () => {
    const linkKey = newLinkKey()
    await pushLinked(open, linkKey, state('a'))
    for (const call of server.calls) {
      expect(call.url).not.toContain(await linkToken(linkKey))
    }
  })
})

describe('con la categoría apagada no se envía nada', () => {
  const syncOff = withCategory(open, 'sync', false)
  const zdr = withZdr(open, true)
  /** ZDR gana aunque el interruptor de sync esté prendido. */
  const zdrWithSyncOn = withZdr(withCategory(open, 'sync', true), true)

  for (const [name, privacy] of [
    ['sync apagado', syncOff],
    ['modo ZDR', zdr],
    ['ZDR con sync prendido', zdrWithSyncOn],
  ] as const) {
    test(`${name}: ni un solo fetch`, async () => {
      const linkKey = newLinkKey()
      const results = [
        await createPairing(privacy, linkKey, 'ABCD2345'),
        await claimPairing(privacy, 'ABCD2345', messages),
        await pullLinked(privacy, linkKey, messages),
        await pushLinked(privacy, linkKey, state('a')),
        await unlinkRemote(privacy, linkKey),
      ]

      expect(server.calls).toEqual([])
      for (const result of results) {
        expect(result).toEqual({ ok: false, error: BLOCKED })
      }
    })
  }

  test('al prender de nuevo vuelve a funcionar', async () => {
    const linkKey = newLinkKey()
    expect((await pushLinked(zdr, linkKey, state('a'))).ok).toBe(false)
    expect(
      (await pushLinked(withZdr(zdr, false), linkKey, state('a'))).ok,
    ).toBe(true)
    expect(server.calls).toHaveLength(1)
  })
})

describe('cancelar el código', () => {
  test('manda solo el lookup derivado, nunca el código', async () => {
    await cancelPairing(open, 'ABCD2345')
    const [call] = server.calls
    expect(call?.url).toBe('/api/link/cancel')
    expect(String(call?.init.body)).not.toContain('ABCD2345')
  })

  test('sin permiso no sale', async () => {
    const result = await cancelPairing(withZdr(open, true), 'ABCD2345')
    expect(result).toEqual({ ok: false, error: BLOCKED })
    expect(server.calls).toEqual([])
  })
})
