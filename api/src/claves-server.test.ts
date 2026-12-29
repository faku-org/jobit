import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LIMITS, createHandler, limitsFrom } from './claves-server.ts'
import {
  CryptoError,
  decrypt,
  encrypt,
  resetSecretKey,
  sign,
  verifySignature,
} from './crypto.ts'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)

const call = async (
  handler: Awaited<ReturnType<typeof createHandler>>,
  path: string,
  body: object,
): Promise<{ status: number; valor?: string; ok?: boolean }> => {
  const response = await handler.fetch(
    new Request(`http://claves${path}`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  )
  return { ...((await response.json()) as object), status: response.status }
}

const withKey = async <T>(run: () => Promise<T>): Promise<T> => {
  process.env.JOBIT_SECRET_KEY = KEY
  resetSecretKey()
  try {
    return await run()
  } finally {
    delete process.env.JOBIT_SECRET_KEY
    resetSecretKey()
  }
}

describe('jobit-claves', () => {
  test('el formato es el mismo que el de la API, en los dos sentidos', async () => {
    const handler = await createHandler(KEY)
    const fromApi = await withKey(() => encrypt('hola'))
    if (!fromApi.ok) throw new Error(fromApi.error)
    expect(
      await call(handler, '/descifrar', { tipo: 'sync', dato: fromApi.value }),
    ).toEqual({ status: 200, valor: 'hola' })

    const fromService = await call(handler, '/cifrar', { dato: 'chau' })
    const back = await withKey(() => decrypt(fromService.valor ?? '', 'sync'))
    expect(back.ok && back.value).toBe('chau')
  })

  test('cada tipo tiene su tope por hora y por día', async () => {
    let at = 0
    const lines: string[] = []
    const handler = await createHandler(
      KEY,
      { ...LIMITS, email: [2, 3] },
      (line) => lines.push(line),
      () => at,
    )
    const { valor } = await call(handler, '/cifrar', { dato: 'x' })
    const ask = async (tipo: string): Promise<number> =>
      (await call(handler, '/descifrar', { tipo, dato: valor })).status

    expect([
      await ask('email'),
      await ask('email'),
      await ask('email'),
    ]).toEqual([200, 200, 429])
    // Otro tipo sigue andando: agotar uno no apaga el resto.
    expect(await ask('sync')).toBe(200)
    // Hora nueva: queda uno solo para el día.
    at = 3_600_000
    expect([await ask('email'), await ask('email')]).toEqual([200, 429])
    at = 86_400_000
    expect(await ask('email')).toBe(200)
    expect(lines).toContain('[claves] rechazado: tope de email')

    handler.summary()
    expect(lines.at(-1)).toBe(
      '[claves] descifrados desde el último resumen: email=4 sync=1',
    )
  })

  test('comprobar dice si abre, sin devolver el dato ni gastar tope', async () => {
    const handler = await createHandler(KEY, { ...LIMITS, sync: [0, 0] })
    const { valor } = await call(handler, '/cifrar', { dato: 'x' })
    expect(await call(handler, '/comprobar', { dato: valor })).toEqual({
      status: 200,
      ok: true,
    })
    expect((await call(handler, '/comprobar', { dato: 'roto' })).ok).toBe(false)
  })

  test('rechaza lo que no entiende', async () => {
    const handler = await createHandler(KEY)
    const status = async (path: string, body: object): Promise<number> =>
      (await call(handler, path, body)).status
    expect(await status('/descifrar', { tipo: 'toString', dato: 'x' })).toBe(
      400,
    )
    expect(await status('/descifrar', { dato: 'x' })).toBe(400)
    expect(await status('/cifrar', {})).toBe(400)
    expect(await status('/clave', { dato: 'x' })).toBe(404)
  })

  test('sin una clave válida no arranca', async () => {
    await expect(createHandler('corta')).rejects.toThrow('no es válida')
  })

  test('los topes se pueden cambiar solo con dos números', () => {
    expect(limitsFrom({ CLAVES_TOPE_SYNC: '1,2' }).sync).toEqual([1, 2])
    expect(limitsFrom({ CLAVES_TOPE_SYNC: 'muchos' }).sync).toEqual(LIMITS.sync)
  })
})

describe('la API contra el servicio', () => {
  const dir = mkdtempSync(join(tmpdir(), 'claves-'))
  const socket = join(dir, 's')
  let server: { stop: (force?: boolean) => void } | undefined

  beforeAll(async () => {
    const handler = await createHandler(KEY, { ...LIMITS, email: [1, 1] })
    server = Bun.serve({ unix: socket, fetch: handler.fetch })
    delete process.env.JOBIT_SECRET_KEY
    resetSecretKey()
    process.env.CLAVES_SOCKET = socket
  })

  afterAll(() => {
    delete process.env.CLAVES_SOCKET
    resetSecretKey()
    server?.stop(true)
    rmSync(dir, { recursive: true, force: true })
  })

  test('cifra y descifra sin tener la clave', async () => {
    const sealed = await encrypt('hola')
    if (!sealed.ok) throw new Error(sealed.error)
    const back = await decrypt(sealed.value, 'sync')
    expect(back.ok && back.value).toBe('hola')
    expect((await decrypt('roto', 'sync')).ok).toBe(false)
  })

  test('el tope es un error, no un dato que falta', async () => {
    const sealed = await encrypt('a@b.uy')
    if (!sealed.ok) throw new Error(sealed.error)
    await decrypt(sealed.value, 'email')
    await expect(decrypt(sealed.value, 'email')).rejects.toBeInstanceOf(
      CryptoError,
    )
  })

  test('firma los desafíos con una clave propia', async () => {
    const signed = await sign('a.1')
    if (!signed.ok) throw new Error(signed.error)
    expect(await verifySignature('a.1', signed.value)).toBe(true)
    expect(await verifySignature('b.1', signed.value)).toBe(false)
  })

  test('si el servicio no contesta, falla', async () => {
    process.env.CLAVES_SOCKET = join(dir, 'no-existe')
    await expect(encrypt('x')).rejects.toBeInstanceOf(CryptoError)
    process.env.CLAVES_SOCKET = socket
  })
})
