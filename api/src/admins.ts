import {
  chmodSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import {
  legacyPasswordConfigured,
  sha256,
  verifyLegacyPassword,
} from './auth.ts'
import { decrypt, encrypt, keyConfigured, timingSafeEqual } from './crypto.ts'
import { IN_MEMORY, db, dbFilePath } from './db.ts'
import { checkPassword } from './password.ts'
import type { Result } from './types.ts'

/**
 * Las cuentas del panel de administración.
 *
 * Una cuenta es usuario + contraseña (argon2id) + un segundo paso obligatorio:
 * el secreto TOTP va cifrado con la misma clave que el de las empresas y no
 * admite nulo. Una cuenta nace de dos maneras y de ninguna otra:
 *
 *   1. La primera configuración, mientras no existe ningún admin. Quien la
 *      reclama tiene que demostrar que llegó al servidor: con el token de un
 *      solo uso que la API deja en `admin-setup.token` junto a la base, o con
 *      la clave heredada de `ADMIN_PASSWORD_HASH`.
 *   2. Una invitación de otro admin: un enlace de 48 horas y un solo uso.
 *
 * En los dos casos la cuenta recién existe cuando se confirma el código del
 * segundo paso, y hasta entonces lo elegido viaja en una cookie cifrada (nada
 * queda en la base).
 */
const HOUR_MS = 3_600_000
export const INVITE_HOURS = 48
export const ENROL_MINUTES = 10

export interface Admin {
  id: string
  username: string
  created_at: string
  invited_by: string | null
  revoked_at: string | null
}

interface AdminRow {
  id: string
  username: string
  password_hash: string
  totp_secret_enc: string
  created_at: string
  invited_by: string | null
  revoked_at: string | null
}

/** Mensajes que las rutas traducen a un código HTTP. */
export const ERR = {
  setupClosed: 'la primera configuración ya se hizo',
  inviteInvalid: 'el enlace no vale o venció',
  usernameTaken: 'ese usuario ya existe',
  notFound: 'ese admin no existe',
  self: 'no podés revocarte a vos mismo',
  alreadyRevoked: 'ese admin ya está revocado',
  lastActive: 'no se puede revocar al último admin activo',
} as const

const newId = (): string => crypto.randomUUID()

const newToken = (): string =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')

/* --- Usuario y contraseña ------------------------------------------------- */

const USERNAME = /^[a-z0-9][a-z0-9._-]{2,31}$/

export function cleanUsername(raw: string): Result<string> {
  const value = raw.trim().toLowerCase()
  if (!USERNAME.test(value)) {
    return {
      ok: false,
      error:
        'el usuario va de 3 a 32 caracteres: letras, números, punto, guion o guion bajo',
    }
  }
  return { ok: true, value }
}

export const cleanPassword = (raw: string): Result<string> => checkPassword(raw)

export const hashPassword = (plain: string): Promise<string> =>
  Bun.password.hash(plain)

/* --- Lectura -------------------------------------------------------------- */

export function adminCount(): number {
  return (
    db().query<{ n: number }, []>('SELECT COUNT(*) AS n FROM admins').get()
      ?.n ?? 0
  )
}

/** Mientras no haya ningún admin, el panel está en "primera configuración". */
export const setupOpen = (): boolean => adminCount() === 0

const view = (row: AdminRow): Admin => ({
  id: row.id,
  username: row.username,
  created_at: row.created_at,
  invited_by: row.invited_by,
  revoked_at: row.revoked_at,
})

function rowById(id: string): AdminRow | null {
  return (
    db()
      .query<AdminRow, [string]>('SELECT * FROM admins WHERE id = ?')
      .get(id) ?? null
  )
}

function rowByUsername(username: string): AdminRow | null {
  return (
    db()
      .query<AdminRow, [string]>('SELECT * FROM admins WHERE username = ?')
      .get(username) ?? null
  )
}

export const byId = (id: string): Admin | null => {
  const row = rowById(id)
  return row ? view(row) : null
}

export interface AdminListItem {
  id: string
  username: string
  created_at: string
  invited_by: string | null
  revoked_at: string | null
}

/** Con el nombre de quien invitó, no su id. */
export function list(): AdminListItem[] {
  return db()
    .query<AdminListItem, []>(
      `SELECT a.id AS id, a.username AS username, a.created_at AS created_at,
              i.username AS invited_by, a.revoked_at AS revoked_at
         FROM admins a
         LEFT JOIN admins i ON i.id = a.invited_by
        ORDER BY a.created_at ASC, a.username ASC`,
    )
    .all()
}

export function activeCount(): number {
  return (
    db()
      .query<{ n: number }, []>(
        'SELECT COUNT(*) AS n FROM admins WHERE revoked_at IS NULL',
      )
      .get()?.n ?? 0
  )
}

/* --- Iniciar sesión ------------------------------------------------------- */

/** Para que el usuario que no existe tarde lo mismo que el que sí. */
let dummyHash: Promise<string> | null = null
const dummy = (): Promise<string> => {
  dummyHash ??= Bun.password.hash(newToken())
  return dummyHash
}

export type Credentials =
  | { ok: true; admin: Admin }
  | { ok: false; reason: 'invalid' | 'revoked' }

/**
 * Una sola respuesta para el usuario que no existe y la contraseña que no es.
 * La cuenta revocada solo se distingue después de acertar la contraseña.
 */
export async function checkCredentials(
  username: string,
  password: string,
): Promise<Credentials> {
  const row = rowByUsername(username.trim().toLowerCase())
  if (!row) {
    await Bun.password.verify(password, await dummy()).catch(() => false)
    return { ok: false, reason: 'invalid' }
  }

  let match = false
  try {
    match = await Bun.password.verify(password, row.password_hash)
  } catch {
    match = false
  }
  if (!match) return { ok: false, reason: 'invalid' }
  if (row.revoked_at) return { ok: false, reason: 'revoked' }
  return { ok: true, admin: view(row) }
}

/** El secreto TOTP en claro, o `null` si no se puede descifrar. */
export async function totpSecret(adminId: string): Promise<string | null> {
  const row = rowById(adminId)
  if (!row) return null
  const plain = await decrypt(row.totp_secret_enc, 'totp')
  return plain.ok ? plain.value : null
}

/* --- Cookie de alta: lo elegido espera cifrado hasta confirmar el código --- */

export interface Pending {
  kind: 'setup' | 'invite'
  /** El sha256 de la invitación; vacío en la primera configuración. */
  ref: string
  username: string
  passwordHash: string
  secret: string
  exp: number
}

export async function seal(pending: Pending): Promise<string | null> {
  const sealed = await encrypt(JSON.stringify(pending))
  return sealed.ok ? sealed.value : null
}

export async function unseal(
  token: string,
  now: number = Date.now(),
): Promise<Pending | null> {
  if (!token) return null
  const plain = await decrypt(token, 'totp')
  if (!plain.ok) return null

  try {
    const value = JSON.parse(plain.value) as Partial<Pending>
    if (
      (value.kind !== 'setup' && value.kind !== 'invite') ||
      typeof value.ref !== 'string' ||
      typeof value.username !== 'string' ||
      typeof value.passwordHash !== 'string' ||
      typeof value.secret !== 'string' ||
      typeof value.exp !== 'number' ||
      value.exp < now
    ) {
      return null
    }
    return value as Pending
  } catch {
    return null
  }
}

export const pendingExpiry = (now: number = Date.now()): number =>
  now + ENROL_MINUTES * 60_000

/* --- Crear la cuenta ------------------------------------------------------ */

/**
 * Crea la cuenta cuando ya se confirmó el código. Todo va en una transacción
 * inmediata: dos confirmaciones a la vez no pueden crear dos "primeros" admins
 * ni gastar dos veces la misma invitación.
 */
export async function finishEnrolment(
  pending: Pending,
  now: Date = new Date(),
): Promise<Result<Admin>> {
  const encrypted = await encrypt(pending.secret)
  if (!encrypted.ok) return encrypted

  const stamp = now.toISOString()
  const id = newId()

  const create = db().transaction((): Result<Admin> => {
    let invitedBy: string | null = null

    if (pending.kind === 'setup') {
      if (adminCount() > 0) return { ok: false, error: ERR.setupClosed }
    } else {
      const invite = db()
        .query<{ created_by: string }, [string, string]>(
          `SELECT created_by FROM admin_invites
            WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?`,
        )
        .get(pending.ref, stamp)
      if (!invite) return { ok: false, error: ERR.inviteInvalid }
      invitedBy = invite.created_by
    }

    if (rowByUsername(pending.username)) {
      return { ok: false, error: ERR.usernameTaken }
    }

    if (pending.kind === 'invite') {
      const claimed = db().run(
        `UPDATE admin_invites SET used_at = ?
          WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?`,
        [stamp, pending.ref, stamp],
      )
      if (claimed.changes !== 1) return { ok: false, error: ERR.inviteInvalid }
    }

    db().run(
      `INSERT INTO admins (id, username, password_hash, totp_secret_enc, created_at, invited_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        id,
        pending.username,
        pending.passwordHash,
        encrypted.value,
        stamp,
        invitedBy,
      ],
    )
    return {
      ok: true,
      value: {
        id,
        username: pending.username,
        created_at: stamp,
        invited_by: invitedBy,
        revoked_at: null,
      },
    }
  })

  const created = create.immediate()
  if (created.ok && pending.kind === 'setup') removeSetupToken()
  return created
}

/* --- Invitaciones --------------------------------------------------------- */

export interface Invite {
  token: string
  expires_at: string
}

/** El token en claro sale una sola vez, en esta respuesta. */
export function createInvite(adminId: string, now: Date = new Date()): Invite {
  const token = newToken()
  const stamp = now.toISOString()
  const expires = new Date(now.getTime() + INVITE_HOURS * HOUR_MS).toISOString()

  /* Las que vencieron sin usarse no le sirven a nadie. */
  db().run(
    'DELETE FROM admin_invites WHERE used_at IS NULL AND expires_at <= ?',
    [stamp],
  )
  db().run(
    `INSERT INTO admin_invites (token_hash, created_by, created_at, expires_at)
     VALUES (?, ?, ?, ?)`,
    [sha256(token), adminId, stamp, expires],
  )
  return { token, expires_at: expires }
}

/** Una invitación vale si existe, no se usó y no venció. */
export function inviteValid(token: string, now: Date = new Date()): boolean {
  if (!token) return false
  return (
    db()
      .query<{ token_hash: string }, [string, string]>(
        `SELECT token_hash FROM admin_invites
          WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?`,
      )
      .get(sha256(token), now.toISOString()) !== null
  )
}

export function usernameFree(username: string): boolean {
  return rowByUsername(username) === null
}

/* --- Revocar -------------------------------------------------------------- */

/**
 * Revoca una cuenta y le cierra todas las sesiones. Nadie se revoca a sí mismo
 * y nunca queda el panel sin un admin activo.
 */
export function revoke(
  targetId: string,
  actorId: string,
  now: Date = new Date(),
): Result<void> {
  const run = db().transaction((): Result<void> => {
    const target = rowById(targetId)
    if (!target) return { ok: false, error: ERR.notFound }
    if (target.id === actorId) return { ok: false, error: ERR.self }
    if (target.revoked_at) return { ok: false, error: ERR.alreadyRevoked }
    if (activeCount() <= 1) return { ok: false, error: ERR.lastActive }

    db().run('UPDATE admins SET revoked_at = ? WHERE id = ?', [
      now.toISOString(),
      targetId,
    ])
    db().run('DELETE FROM admin_sessions WHERE admin_id = ?', [targetId])
    return { ok: true, value: undefined }
  })
  return run.immediate()
}

/* --- La prueba de acceso al servidor para la primera configuración -------- */

const TOKEN_FILE = 'admin-setup.token'

/**
 * Junto a la base, que ya es el único lugar donde solo escribe quien tiene el
 * servidor. En una base en memoria no hay carpeta: ahí solo vale
 * `ADMIN_SETUP_TOKEN_FILE` (lo usan los tests).
 */
export function setupTokenPath(): string | null {
  const configured = process.env.ADMIN_SETUP_TOKEN_FILE
  if (configured) return resolve(configured)
  const path = dbFilePath()
  return path === IN_MEMORY ? null : join(dirname(path), TOKEN_FILE)
}

function readSetupToken(): string | null {
  const path = setupTokenPath()
  if (!path || !existsSync(path)) return null
  try {
    return readFileSync(path, 'utf8').trim() || null
  } catch {
    return null
  }
}

/**
 * Deja el token de la primera configuración (si ya está, lo conserva: un
 * reinicio no lo cambia) y devuelve la ruta. El token nunca se imprime.
 */
export function ensureSetupToken(): string | null {
  const path = setupTokenPath()
  if (!path) return null
  if (readSetupToken()) return path

  writeFileSync(path, `${newToken()}\n`, { mode: 0o600 })
  try {
    chmodSync(path, 0o600)
  } catch {
    // Donde el sistema de archivos no tiene permisos de Unix no hay más que hacer.
  }
  return path
}

export function removeSetupToken(): void {
  const path = setupTokenPath()
  if (!path) return
  try {
    rmSync(path, { force: true })
  } catch {
    // Si no se puede borrar, la primera configuración ya está cerrada igual.
  }
}

/**
 * Prueba de acceso al servidor: el token del archivo o, para los despliegues
 * que ya tenían panel, la clave heredada. Solo se llama con la configuración
 * abierta.
 */
export async function setupProofValid(proof: string): Promise<boolean> {
  if (!proof) return false

  const token = readSetupToken()
  if (token && timingSafeEqual(sha256(proof), sha256(token))) return true

  return legacyPasswordConfigured() ? verifyLegacyPassword(proof) : false
}

/* --- Al arrancar ---------------------------------------------------------- */

/**
 * Qué decir al arrancar y qué dejar listo. Sin admins: el token para la primera
 * configuración (solo se imprime su ruta). Con admins: borra el token que
 * hubiera y avisa si queda la clave heredada, que ya no hace nada.
 */
export function bootAdmins(log: (line: string) => void = console.log): void {
  if (!keyConfigured()) {
    log(
      'admin: apagado (falta JOBIT_SECRET_KEY_FILE): el alta y el ingreso responden 503',
    )
    return
  }

  if (setupOpen()) {
    const path = ensureSetupToken()
    log(
      path
        ? `admin: primera configuración pendiente; el token está en ${path}`
        : 'admin: primera configuración pendiente; sin carpeta de datos, solo vale la clave heredada',
    )
    return
  }

  removeSetupToken()
  log('admin: habilitado')
  if (legacyPasswordConfigured()) {
    log(
      'admin: AVISO ADMIN_PASSWORD_HASH(_FILE) ya no inicia sesión; sacalo del entorno',
    )
  }
}
