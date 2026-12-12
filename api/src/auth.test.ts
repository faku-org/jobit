import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'

const { closeDb } = await import('./db.ts')
const {
  createSession,
  destroyAllSessions,
  destroySession,
  destroySessionsOf,
  legacyPasswordConfigured,
  sessionAdminId,
  sessionValid,
  verifyLegacyPassword,
} = await import('./auth.ts')
const { seedAdmin } = await import('./test/admin.ts')

const HASH = await Bun.password.hash('la clave buena')

beforeEach(() => {
  closeDb()
  process.env.ADMIN_PASSWORD_HASH = HASH
  delete process.env.ADMIN_PASSWORD_HASH_FILE
})

describe('la clave heredada del entorno', () => {
  test('sin la variable no hay clave heredada', () => {
    delete process.env.ADMIN_PASSWORD_HASH
    expect(legacyPasswordConfigured()).toBe(false)
  })

  test('vacía tampoco cuenta', () => {
    process.env.ADMIN_PASSWORD_HASH = ''
    expect(legacyPasswordConfigured()).toBe(false)
  })

  test('con un hash puesto, sí', () => {
    expect(legacyPasswordConfigured()).toBe(true)
  })
})

describe('el hash desde un archivo', () => {
  const path = `${import.meta.dir}/../../data/test-hash.txt`

  test('se lee del archivo y le gana a la variable', async () => {
    const { writeFileSync, mkdirSync, rmSync } = await import('node:fs')
    mkdirSync(`${import.meta.dir}/../../data`, { recursive: true })
    /* Con salto de línea al final, que es como lo deja cualquier editor. */
    writeFileSync(
      path,
      `${await Bun.password.hash('la del archivo')}\n`,
      'utf8',
    )

    process.env.ADMIN_PASSWORD_HASH_FILE = path
    try {
      expect(await verifyLegacyPassword('la del archivo')).toBe(true)
      expect(await verifyLegacyPassword('la clave buena')).toBe(false)
    } finally {
      rmSync(path, { force: true })
    }
  })

  test('un archivo que no existe no es una credencial', () => {
    process.env.ADMIN_PASSWORD_HASH_FILE = `${path}.no-existe`
    expect(legacyPasswordConfigured()).toBe(false)
  })
})

describe('verifyLegacyPassword', () => {
  test('acepta la clave correcta', async () => {
    expect(await verifyLegacyPassword('la clave buena')).toBe(true)
  })

  test('rechaza cualquier otra', async () => {
    expect(await verifyLegacyPassword('la clave mala')).toBe(false)
    expect(await verifyLegacyPassword('')).toBe(false)
  })

  test('sin hash configurado no entra nadie', async () => {
    delete process.env.ADMIN_PASSWORD_HASH
    expect(await verifyLegacyPassword('la clave buena')).toBe(false)
  })

  test('un hash roto en el entorno no es una credencial', async () => {
    process.env.ADMIN_PASSWORD_HASH = 'esto no es un hash'
    expect(await verifyLegacyPassword('la clave buena')).toBe(false)
    expect(await verifyLegacyPassword('esto no es un hash')).toBe(false)
  })
})

describe('sesiones', () => {
  test('la que se acaba de crear vale', () => {
    const session = createSession(seedAdmin().id)
    expect(sessionValid(session.token)).toBe(true)
  })

  test('un token inventado no vale', () => {
    createSession(seedAdmin().id)
    expect(sessionValid('token-inventado')).toBe(false)
  })

  test('sin token tampoco', () => {
    expect(sessionValid(undefined)).toBe(false)
    expect(sessionValid('')).toBe(false)
  })

  test('dos sesiones nunca comparten token', () => {
    expect(createSession(seedAdmin().id).token).not.toBe(
      createSession(seedAdmin().id).token,
    )
  })

  test('vence sola pasadas las horas', () => {
    const start = new Date('2026-01-01T00:00:00.000Z')
    const session = createSession(seedAdmin().id, start)

    const casiVencida = new Date(start.getTime() + 11 * 3_600_000)
    expect(sessionValid(session.token, casiVencida)).toBe(true)

    const vencida = new Date(start.getTime() + 13 * 3_600_000)
    expect(sessionValid(session.token, vencida)).toBe(false)
  })

  test('cerrar sesión la invalida en el acto', () => {
    const session = createSession(seedAdmin().id)
    destroySession(session.token)
    expect(sessionValid(session.token)).toBe(false)
  })

  test('cerrar una no toca las otras', () => {
    const primera = createSession(seedAdmin().id)
    const segunda = createSession(seedAdmin().id)

    destroySession(primera.token)
    expect(sessionValid(segunda.token)).toBe(true)
  })

  test('se pueden cerrar todas de una', () => {
    const primera = createSession(seedAdmin().id)
    const segunda = createSession(seedAdmin().id)

    destroyAllSessions()
    expect(sessionValid(primera.token)).toBe(false)
    expect(sessionValid(segunda.token)).toBe(false)
  })

  test('el token en claro no queda guardado en la base', async () => {
    const { db } = await import('./db.ts')
    const session = createSession(seedAdmin().id)

    const filas = db()
      .query<{ token_hash: string }, []>(
        'SELECT token_hash FROM admin_sessions',
      )
      .all()

    /* seedAdmin ya abre una sesión; con la de acá son dos. */
    expect(filas).toHaveLength(2)
    for (const fila of filas) {
      expect(fila.token_hash).not.toBe(session.token)
      expect(fila.token_hash).toHaveLength(64)
    }
  })
})

describe('sesiones y cuentas', () => {
  test('la sesión dice de quién es', () => {
    const admin = seedAdmin('lucia')
    const session = createSession(admin.id)
    expect(sessionAdminId(session.token)).toBe(admin.id)
  })

  test('una sesión sin dueño no vale', async () => {
    const { db } = await import('./db.ts')
    const { sha256 } = await import('./auth.ts')
    const stamp = new Date().toISOString()
    const future = new Date(Date.now() + 3_600_000).toISOString()
    db().run(
      `INSERT INTO admin_sessions (token_hash, admin_id, created_at, expires_at, last_seen)
       VALUES (?, NULL, ?, ?, ?)`,
      [sha256('huerfana'), stamp, future, stamp],
    )
    expect(sessionValid('huerfana')).toBe(false)
  })

  test('la sesión de una cuenta revocada no vale aunque siga en la tabla', async () => {
    const { db } = await import('./db.ts')
    const admin = seedAdmin()
    const session = createSession(admin.id)
    db().run('UPDATE admins SET revoked_at = ? WHERE id = ?', [
      new Date().toISOString(),
      admin.id,
    ])
    expect(sessionValid(session.token)).toBe(false)
  })

  test('se cierran todas las de una cuenta sin tocar las de otra', () => {
    const uno = seedAdmin()
    const otro = seedAdmin()
    const a = createSession(uno.id)
    const b = createSession(uno.id)
    const c = createSession(otro.id)
    destroySessionsOf(uno.id)
    expect(sessionValid(a.token)).toBe(false)
    expect(sessionValid(b.token)).toBe(false)
    expect(sessionValid(c.token)).toBe(true)
  })
})
