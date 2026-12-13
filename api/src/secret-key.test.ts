import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { decodeSecretKey, encrypt, resetSecretKey } from './crypto.ts'
import { closeDb, db } from './db.ts'
import { ensureSecretKeyOnStart, verifySecretKey } from './secret-key.ts'

const SAVED = {
  DB_FILE: process.env.DB_FILE,
  JOBIT_SECRET_KEY: process.env.JOBIT_SECRET_KEY,
  JOBIT_SECRET_KEY_FILE: process.env.JOBIT_SECRET_KEY_FILE,
}

let dir = ''
let keyFile = ''

const restoreEnv = (): void => {
  for (const [name, value] of Object.entries(SAVED)) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
}

const otherKey = (): string =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')

/** Una fila con ciphertext de verdad en admins.totp_secret_enc. */
const seedCiphertext = async (): Promise<void> => {
  const sealed = await encrypt('secreto-totp-de-prueba')
  if (!sealed.ok) throw new Error('no se pudo cifrar la muestra')
  db()
    .query(
      `INSERT INTO admins (id, username, password_hash, totp_secret_enc, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run('uno', 'uno', 'hash', sealed.value, new Date().toISOString())
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'jobit-secret-key-'))
  keyFile = join(dir, 'secret.key')
  process.env.DB_FILE = join(dir, 'jobit.db')
  process.env.JOBIT_SECRET_KEY_FILE = keyFile
  delete process.env.JOBIT_SECRET_KEY
  closeDb()
  resetSecretKey()
})

afterEach(() => {
  closeDb()
  resetSecretKey()
  restoreEnv()
  rmSync(dir, { recursive: true, force: true })
})

describe('ensureSecretKeyOnStart', () => {
  test('genera la clave con la base vacía y la reusa en el segundo arranque', () => {
    const lines: string[] = []
    const first = ensureSecretKeyOnStart((line) => lines.push(line))

    expect(first.generated).toBe(true)
    expect(existsSync(keyFile)).toBe(true)
    const text = readFileSync(keyFile, 'utf8')
    expect(decodeSecretKey(text)?.length).toBe(32)
    expect(lines).toHaveLength(1)
    expect(lines[0]).toContain('clave de cifrado generada')
    expect(lines[0]).not.toContain(text.trim())
    if (process.platform !== 'win32') {
      expect(statSync(keyFile).mode & 0o777).toBe(0o600)
    }

    const second = ensureSecretKeyOnStart((line) => lines.push(line))
    expect(second.generated).toBe(false)
    expect(readFileSync(keyFile, 'utf8')).toBe(text)
    expect(lines).toHaveLength(1)
  })

  test('genera la clave con una ruta relativa con .. y la carpeta ya existente', () => {
    // Layout tipo repo: cwd en `api/`, la clave en `../data/secret.key` y
    // `data/` ya creada. Antes esto moría con EEXIST en el mkdir recursivo
    // sobre la ruta relativa en Windows/Bun.
    const dataDir = join(dir, 'data')
    const apiDir = join(dir, 'api')
    mkdirSync(dataDir, { recursive: true })
    mkdirSync(apiDir, { recursive: true })
    process.env.JOBIT_SECRET_KEY_FILE = '../data/secret.key'

    const cwd = process.cwd()
    try {
      process.chdir(apiDir)
      const result = ensureSecretKeyOnStart(() => {})
      expect(result.generated).toBe(true)
      expect(result.path).toBe(join(dataDir, 'secret.key'))
    } finally {
      process.chdir(cwd)
    }
    const generated = join(dataDir, 'secret.key')
    expect(existsSync(generated)).toBe(true)
    expect(decodeSecretKey(readFileSync(generated, 'utf8'))?.length).toBe(32)
  })

  test('se niega a generar si ya hay ciphertext y la clave falta', async () => {
    ensureSecretKeyOnStart(() => {})
    await seedCiphertext()
    rmSync(keyFile)
    resetSecretKey()

    expect(() => ensureSecretKeyOnStart(() => {})).toThrow(/respaldo/)
    expect(existsSync(keyFile)).toBe(false)
  })

  test('se niega con la clave equivocada y nunca la sobrescribe', async () => {
    ensureSecretKeyOnStart(() => {})
    await seedCiphertext()

    const wrong = otherKey()
    writeFileSync(keyFile, `${wrong}\n`)
    resetSecretKey()

    expect(() => ensureSecretKeyOnStart(() => {})).toThrow(/no descifra/)
    expect(readFileSync(keyFile, 'utf8')).toBe(`${wrong}\n`)
  })

  test('con la clave correcta y ciphertext existente, arranca sin tocarla', async () => {
    ensureSecretKeyOnStart(() => {})
    await seedCiphertext()
    const before = readFileSync(keyFile, 'utf8')
    resetSecretKey()

    const checked = verifySecretKey()
    expect(checked.ok).toBe(true)
    expect(checked.encryptedColumns).toContain('admins.totp_secret_enc')

    const result = ensureSecretKeyOnStart(() => {})
    expect(result.generated).toBe(false)
    expect(readFileSync(keyFile, 'utf8')).toBe(before)
  })

  test('una clave existente inválida no se sobrescribe ni con la base vacía', () => {
    writeFileSync(keyFile, 'no-es-una-clave\n')

    expect(() => ensureSecretKeyOnStart(() => {})).toThrow(/no es una clave/)
    expect(readFileSync(keyFile, 'utf8')).toBe('no-es-una-clave\n')
  })

  test('con JOBIT_SECRET_KEY inline equivocada y ciphertext, se niega', async () => {
    ensureSecretKeyOnStart(() => {})
    await seedCiphertext()
    delete process.env.JOBIT_SECRET_KEY_FILE
    process.env.JOBIT_SECRET_KEY = otherKey()
    resetSecretKey()

    expect(() => ensureSecretKeyOnStart(() => {})).toThrow(/respaldo/)
  })
})

describe('/ready', () => {
  test('responde ready con base y clave válidas', async () => {
    process.env.DB_FILE = ':memory:'
    process.env.JOBIT_SECRET_KEY = otherKey()
    delete process.env.JOBIT_SECRET_KEY_FILE
    closeDb()
    resetSecretKey()

    const { app } = await import('./index.ts')
    const response = await app.handle(new Request('http://local/ready'))
    const body = (await response.json()) as {
      status: string
      checks: { database: boolean; secretKey: boolean }
    }
    expect(response.status).toBe(200)
    expect(body.status).toBe('ready')
    expect(body.checks).toEqual({ database: true, secretKey: true })
  })
})
