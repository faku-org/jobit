import { randomInt } from 'node:crypto'
import {
  CryptoError,
  decrypt,
  encrypt,
  encryptionEnabled,
  timingSafeEqual,
} from './crypto.ts'
import { db } from './db.ts'
import { type ClientInfo, cleanLabel } from './device.ts'
import { checkPassword } from './password.ts'
import { TERMS_VERSION } from './legal.ts'
import type { Result } from './types.ts'

/**
 * Quien publica un servicio. Es lo mínimo para que alguien vuelva a entrar y
 * edite lo suyo: handle, nombre visible y contraseña. El email es opcional y
 * solo sirve para recuperar la cuenta; el secreto TOTP también es opcional.
 *
 * Nada de IP, user agent ni historial de inicios. Lo único que se sabe de un
 * dispositivo es lo que muestra la lista de la cuenta (navegador, sistema, país
 * y el nombre que le puso la persona), y se va con la sesión: ver ADR "Lista de
 * dispositivos" en Architecture.md.
 */
export const SESSION_DAYS = 30
const DAY_MS = 86_400_000
/** Una sesión que se usa todos los días se renueva sola; una que no, vence. */
const RENEW_AFTER_MS = DAY_MS

export const USER_STATUSES = ['active', 'suspended'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export interface User {
  id: string
  handle: string
  display_name: string
  /** Nunca sale en una respuesta: solo lo lee verifyPassword. */
  password_hash: string
  email_enc: string | null
  totp_secret_enc: string | null
  totp_enabled: boolean
  status: UserStatus
  created_at: string
  updated_at: string
  /** Vacío mientras el correo guardado no se confirmó. */
  email_verified_at: string
  email_pending_enc: string | null
  email_code_hash: string
  email_code_expires: string
  email_code_tries: number
  /** Qué versión de los textos aceptó y qué día. Vacío: cuenta anterior a esto. */
  terms_version: string
  terms_accepted_on: string
}

interface UserRow extends Omit<User, 'totp_enabled'> {
  totp_enabled: number
}

const hydrate = (row: UserRow): User => ({
  ...row,
  totp_enabled: row.totp_enabled === 1,
})

const sha256 = (value: string): string =>
  new Bun.CryptoHasher('sha256').update(value).digest('hex')

const MIN_HANDLE = 3
const MAX_HANDLE = 30
const MAX_DISPLAY_NAME = 80

/** Nombres que confundirían a quien ve una URL o pide soporte. */
const RESERVED = new Set([
  'admin',
  'jobit',
  'soporte',
  'sistema',
  'root',
  'api',
  'www',
])

export function normaliseHandle(raw: string): Result<string> {
  const handle = raw.trim().toLowerCase()
  if (handle.length < MIN_HANDLE || handle.length > MAX_HANDLE) {
    return {
      ok: false,
      error: `el handle tiene que tener entre ${MIN_HANDLE} y ${MAX_HANDLE} letras`,
    }
  }
  if (!/^[a-z0-9][a-z0-9_.-]*$/.test(handle)) {
    return {
      ok: false,
      error: 'el handle va con letras, números, punto, guión o guión bajo',
    }
  }
  if (RESERVED.has(handle))
    return { ok: false, error: 'ese handle está reservado' }
  return { ok: true, value: handle }
}

const cleanEmail = (raw: string): Result<string> => {
  const email = raw.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'el correo no parece válido' }
  }
  return { ok: true, value: email }
}

/** Se colapsan los espacios y se recorta: es lo que se ve en la ficha. */
const cleanDisplayName = (raw: string): Result<string> => {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (!name) return { ok: false, error: 'hace falta un nombre visible' }
  return { ok: true, value: name.slice(0, MAX_DISPLAY_NAME) }
}

const cleanPassword = (raw: string): Result<string> => checkPassword(raw)

export const hashPassword = (plain: string): Promise<string> =>
  Bun.password.hash(plain)

export const verifyPassword = async (
  user: User,
  plain: string,
): Promise<boolean> => {
  try {
    return await Bun.password.verify(plain, user.password_hash ?? '')
  } catch {
    return false
  }
}

/** Las del alta: las que se insertan. Las del correo nacen con su valor por defecto. */
const ROW_COLUMNS =
  'id, handle, display_name, password_hash, email_enc, totp_secret_enc, totp_enabled, status, created_at, updated_at, terms_version, terms_accepted_on'

/** Las que se leen: las del alta más el estado del correo. */
const READ_COLUMNS = `${ROW_COLUMNS}, email_verified_at, email_pending_enc, email_code_hash, email_code_expires, email_code_tries`

export function byId(id: string): User | null {
  const row = db()
    .query<UserRow, [string]>(`SELECT ${READ_COLUMNS} FROM users WHERE id = ?`)
    .get(id)
  return row ? hydrate(row) : null
}

export function byHandle(handle: string): User | null {
  const normalised = handle.trim().toLowerCase()
  const row = db()
    .query<UserRow, [string]>(
      `SELECT ${READ_COLUMNS} FROM users WHERE handle = ?`,
    )
    .get(normalised)
  return row ? hydrate(row) : null
}

export interface RegisterInput {
  handle: string
  display_name: string
  password: string
  email?: string
  /** La ruta del alta lo exige; acá solo deja constancia. */
  accept_terms?: boolean
}

export interface Registered {
  user: User
  /** En claro y por única vez: en la base solo queda su sha256. */
  recoveryCodes: string[]
  /** El correo del alta y su código, para mandarlo: todavía no está confirmado. */
  pendingEmail: { email: string; code: string } | null
}

export async function create(
  input: RegisterInput,
  now: Date = new Date(),
): Promise<Result<Registered>> {
  const handle = normaliseHandle(input.handle)
  if (!handle.ok) return handle
  if (byHandle(handle.value))
    return { ok: false, error: 'ese handle ya está tomado' }

  const displayName = cleanDisplayName(input.display_name)
  if (!displayName.ok) return displayName

  const password = cleanPassword(input.password)
  if (!password.ok) return password

  /** El correo del alta no cuenta hasta que se confirma: queda pendiente. */
  let pending: { email: string; enc: string } | null = null
  const rawEmail = (input.email ?? '').trim()
  if (rawEmail) {
    const email = cleanEmail(rawEmail)
    if (!email.ok) return email
    if (!(await encryptionEnabled())) {
      return {
        ok: false,
        error: 'la recuperación por correo no está disponible en este servidor',
      }
    }
    const encrypted = await encrypt(email.value)
    if (!encrypted.ok) return encrypted
    pending = { email: email.value, enc: encrypted.value }
  }

  const stamp = now.toISOString()
  const id = crypto.randomUUID()

  db().run(
    `INSERT INTO users (${ROW_COLUMNS})
     VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`,
    [
      id,
      handle.value,
      displayName.value,
      await hashPassword(password.value),
      null,
      null,
      'active',
      stamp,
      stamp,
      input.accept_terms ? TERMS_VERSION : '',
      input.accept_terms ? stamp.slice(0, 10) : '',
    ],
  )

  const emailCode = pending ? armEmailCode(id, pending.enc, now) : null

  const user = byId(id)
  if (!user) return { ok: false, error: 'no se pudo crear la cuenta' }
  return {
    ok: true,
    value: {
      user,
      recoveryCodes: generateRecoveryCodes(id),
      pendingEmail:
        pending && emailCode ? { email: pending.email, code: emailCode } : null,
    },
  }
}

const RECOVERY_COUNT = 8
/** Sin 0/O/1/I/L: son códigos que alguien copia a mano. */
const RECOVERY_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
const RECOVERY_LENGTH = 10

function mintRecoveryCode(): string {
  let code = ''
  for (let i = 0; i < RECOVERY_LENGTH; i++)
    code += RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]
  return code
}

/** Deja la lista anterior sin efecto: se pisan, nunca se acumulan. */
export function generateRecoveryCodes(userId: string): string[] {
  db().run('DELETE FROM user_recovery_codes WHERE user_id = ?', [userId])

  const codes = Array.from({ length: RECOVERY_COUNT }, mintRecoveryCode)
  const insert = db().prepare(
    "INSERT INTO user_recovery_codes (user_id, code_hash, used_at) VALUES (?, ?, '')",
  )
  for (const code of codes) insert.run(userId, sha256(normaliseCode(code)))
  return codes
}

const normaliseCode = (raw: string): string =>
  raw.toUpperCase().replace(/[^0-9A-Z]/g, '')

export function consumeRecoveryCode(
  userId: string,
  code: string,
  now: Date = new Date(),
): boolean {
  const hash = sha256(normaliseCode(code))
  const row = db()
    .query<{ code_hash: string }, [string, string]>(
      "SELECT code_hash FROM user_recovery_codes WHERE user_id = ? AND code_hash = ? AND used_at = ''",
    )
    .get(userId, hash)
  if (!row) return false

  db().run(
    'UPDATE user_recovery_codes SET used_at = ? WHERE user_id = ? AND code_hash = ?',
    [now.toISOString(), userId, hash],
  )
  return true
}

export function recoveryCodesLeft(userId: string): number {
  const row = db()
    .query<{ n: number }, [string]>(
      "SELECT COUNT(*) AS n FROM user_recovery_codes WHERE user_id = ? AND used_at = ''",
    )
    .get(userId)
  return row?.n ?? 0
}

/** Quitar el correo: se borra el guardado y cualquier cambio a medias. */
export function clearEmail(userId: string, now: Date = new Date()): void {
  db().run(
    `UPDATE users SET email_enc = NULL, email_verified_at = '', email_pending_enc = NULL,
       email_code_hash = '', email_code_expires = '', email_code_tries = 0, updated_at = ?
     WHERE id = ?`,
    [now.toISOString(), userId],
  )
}

export const EMAIL_CODE_MS = 15 * 60_000
export const EMAIL_RESEND_MS = 60_000
const EMAIL_CODE_TRIES = 5

/** Seis cifras. Se guarda solo el sha256 y, mezclado con el id, el mismo código
 * de dos cuentas no deja el mismo hash. */
const codeHash = (userId: string, code: string): string =>
  sha256(`${userId}:${code.trim()}`)

/** Deja el correo pendiente con un código nuevo y lo devuelve en claro, una vez. */
function armEmailCode(userId: string, pendingEnc: string, now: Date): string {
  const code = String(randomInt(1_000_000)).padStart(6, '0')
  db().run(
    `UPDATE users SET email_pending_enc = ?, email_code_hash = ?, email_code_expires = ?,
       email_code_tries = 0, updated_at = ? WHERE id = ?`,
    [
      pendingEnc,
      codeHash(userId, code),
      new Date(now.getTime() + EMAIL_CODE_MS).toISOString(),
      now.toISOString(),
      userId,
    ],
  )
  return code
}

export interface EmailChallenge {
  email: string
  code: string
}

/**
 * Pide guardar un correo. No se guarda: queda pendiente hasta que quien lo
 * escribió demuestre que llega, con el código que se manda a esa casilla.
 */
export async function startEmailChange(
  userId: string,
  raw: string,
  now: Date = new Date(),
): Promise<Result<EmailChallenge>> {
  const cleaned = cleanEmail(raw)
  if (!cleaned.ok) return cleaned
  if (!(await encryptionEnabled())) {
    return {
      ok: false,
      error: 'la recuperación por correo no está disponible en este servidor',
    }
  }

  const user = byId(userId)
  if (!user) return { ok: false, error: 'esa cuenta no existe' }
  const wait = resendWait(user, now)
  if (wait > 0) return { ok: false, error: tooSoon(wait) }

  const encrypted = await encrypt(cleaned.value)
  if (!encrypted.ok) return encrypted
  return {
    ok: true,
    value: {
      email: cleaned.value,
      code: armEmailCode(userId, encrypted.value, now),
    },
  }
}

/** Manda de nuevo el código del correo pendiente o, si el guardado nunca se
 * confirmó, el de ese. */
export async function resendEmailCode(
  userId: string,
  now: Date = new Date(),
): Promise<Result<EmailChallenge>> {
  const user = byId(userId)
  if (!user) return { ok: false, error: 'esa cuenta no existe' }

  const enc = user.email_pending_enc ?? user.email_enc
  if (!enc) return { ok: false, error: 'no hay ningún correo para confirmar' }
  if (!user.email_pending_enc && user.email_verified_at !== '')
    return { ok: false, error: 'ese correo ya está confirmado' }

  const wait = resendWait(user, now)
  if (wait > 0) return { ok: false, error: tooSoon(wait) }

  const plain = await decrypt(enc, 'email')
  if (!plain.ok) return plain
  return {
    ok: true,
    value: { email: plain.value, code: armEmailCode(userId, enc, now) },
  }
}

/** Segundos que faltan para poder pedir otro código; 0 si ya se puede. */
function resendWait(user: User, now: Date): number {
  const expires = Date.parse(user.email_code_expires)
  if (Number.isNaN(expires)) return 0
  const issued = expires - EMAIL_CODE_MS
  return Math.max(
    0,
    Math.ceil((issued + EMAIL_RESEND_MS - now.getTime()) / 1000),
  )
}

const tooSoon = (seconds: number): string =>
  `esperá ${seconds} segundos antes de pedir otro código`

/** Confirma el correo con el código que llegó a la casilla. */
export function confirmEmail(
  userId: string,
  code: string,
  now: Date = new Date(),
): Result<User> {
  const user = byId(userId)
  if (!user) return { ok: false, error: 'esa cuenta no existe' }

  const target = user.email_pending_enc ?? user.email_enc
  if (!target || user.email_code_hash === '')
    return { ok: false, error: 'no hay ningún correo para confirmar' }

  const expires = Date.parse(user.email_code_expires)
  if (Number.isNaN(expires) || expires <= now.getTime()) {
    return { ok: false, error: 'el código venció, pedí uno nuevo' }
  }
  if (user.email_code_tries >= EMAIL_CODE_TRIES) {
    return { ok: false, error: 'demasiados intentos, pedí un código nuevo' }
  }

  if (!timingSafeEqual(user.email_code_hash, codeHash(userId, code))) {
    db().run(
      'UPDATE users SET email_code_tries = email_code_tries + 1 WHERE id = ?',
      [userId],
    )
    return { ok: false, error: 'el código no es ese' }
  }

  db().run(
    `UPDATE users SET email_enc = ?, email_verified_at = ?, email_pending_enc = NULL,
       email_code_hash = '', email_code_expires = '', email_code_tries = 0, updated_at = ?
     WHERE id = ?`,
    [target, now.toISOString(), now.toISOString(), userId],
  )
  const updated = byId(userId)
  return updated
    ? { ok: true, value: updated }
    : { ok: false, error: 'esa cuenta no existe' }
}

/** El email en claro, solo para quien lo necesite de verdad (mandar el correo). */
export async function emailOf(user: User): Promise<string | null> {
  if (!user.email_enc) return null
  const plain = await decrypt(user.email_enc, 'email')
  if (!plain.ok) throw new CryptoError('no se pudo leer el correo guardado')
  return plain.value
}

/** El correo que espera su código, en claro: solo para la descarga de datos. */
export async function pendingEmailOf(user: User): Promise<string | null> {
  if (!user.email_pending_enc) return null
  const plain = await decrypt(user.email_pending_enc, 'email')
  if (!plain.ok) throw new CryptoError('no se pudo leer el correo guardado')
  return plain.value
}

export function setDisplayName(
  userId: string,
  raw: string,
  now: Date = new Date(),
): Result<User> {
  const name = cleanDisplayName(raw)
  if (!name.ok) return name

  db().run('UPDATE users SET display_name = ?, updated_at = ? WHERE id = ?', [
    name.value,
    now.toISOString(),
    userId,
  ])
  const user = byId(userId)
  return user
    ? { ok: true, value: user }
    : { ok: false, error: 'esa cuenta no existe' }
}

export function setPasswordHash(
  userId: string,
  hash: string,
  now: Date = new Date(),
): void {
  db().run('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?', [
    hash,
    now.toISOString(),
    userId,
  ])
}

/* --- Segunda vuelta ------------------------------------------------------- */

export async function setTotpSecret(
  userId: string,
  secret: string,
  now: Date = new Date(),
): Promise<Result<void>> {
  const encrypted = await encrypt(secret)
  if (!encrypted.ok) return encrypted
  db().run(
    'UPDATE users SET totp_secret_enc = ?, totp_enabled = 0, updated_at = ? WHERE id = ?',
    [encrypted.value, now.toISOString(), userId],
  )
  return { ok: true, value: undefined }
}

export async function totpSecret(user: User): Promise<string | null> {
  if (!user.totp_secret_enc) return null
  const plain = await decrypt(user.totp_secret_enc, 'totp')
  return plain.ok ? plain.value : null
}

export function enableTotp(userId: string, now: Date = new Date()): void {
  db().run('UPDATE users SET totp_enabled = 1, updated_at = ? WHERE id = ?', [
    now.toISOString(),
    userId,
  ])
}

export function disableTotp(userId: string, now: Date = new Date()): void {
  db().run(
    'UPDATE users SET totp_secret_enc = NULL, totp_enabled = 0, updated_at = ? WHERE id = ?',
    [now.toISOString(), userId],
  )
}

/* --- Sesión --------------------------------------------------------------- */

export interface UserSession {
  token: string
  expiresAt: string
}

const sessionExpiry = (now: Date): { expiresAt: string; stamp: string } => ({
  expiresAt: new Date(now.getTime() + SESSION_DAYS * DAY_MS).toISOString(),
  stamp: now.toISOString(),
})

export function createSession(
  userId: string,
  now: Date = new Date(),
  client: Partial<ClientInfo> = {},
): UserSession {
  const token = Buffer.from(
    crypto.getRandomValues(new Uint8Array(32)),
  ).toString('base64url')
  const { expiresAt, stamp } = sessionExpiry(now)

  db().run(
    `INSERT INTO user_sessions (token_hash, user_id, created_at, expires_at, last_seen, browser, os, country)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sha256(token),
      userId,
      stamp,
      expiresAt,
      stamp,
      client.browser ?? '',
      client.os ?? '',
      client.country ?? '',
    ],
  )
  return { token, expiresAt }
}

/**
 * Aprovecha cada visita para sacar lo vencido y, si la sesión viene usándose,
 * correrle el vencimiento para adelante. Devuelve null para una sesión que no
 * vale, para una cuenta suspendida y para una que ya no existe.
 */
export function sessionUser(
  token: string | undefined,
  now: Date = new Date(),
): User | null {
  if (!token) return null
  const stamp = now.toISOString()
  db().run('DELETE FROM user_sessions WHERE expires_at <= ?', [stamp])

  const row = db()
    .query<UserRow & { last_seen: string }, [string, string]>(
      `SELECT ${READ_COLUMNS.split(', ')
        .map((column) => `u.${column}`)
        .join(', ')}, s.last_seen
         FROM user_sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(sha256(token), stamp)

  if (!row || row.status !== 'active') return null

  const lastSeen = Date.parse(row.last_seen)
  if (!Number.isNaN(lastSeen) && now.getTime() - lastSeen >= RENEW_AFTER_MS) {
    const { expiresAt } = sessionExpiry(now)
    db().run(
      'UPDATE user_sessions SET last_seen = ?, expires_at = ? WHERE token_hash = ?',
      [stamp, expiresAt, sha256(token)],
    )
  }

  const { last_seen: _lastSeen, ...user } = row
  return hydrate(user)
}

export function destroySession(token: string | undefined): void {
  if (!token) return
  db().run('DELETE FROM user_sessions WHERE token_hash = ?', [sha256(token)])
}

/* --- Dispositivos ----------------------------------------------------------- */

/** El id público de una sesión: un prefijo del sha256 del token, que no sirve
 * para entrar con él pero alcanza para señalar una fila sin ambigüedad. */
const DEVICE_ID_LENGTH = 16

export interface Device {
  id: string
  browser: string
  os: string
  country: string
  /** El nombre que le puso la persona; vacío si no le puso. */
  label: string
  created_at: string
  last_seen: string
  /** La sesión desde la que se está mirando la lista. */
  current: boolean
}

export function listDevices(
  userId: string,
  currentToken: string | undefined,
  now: Date = new Date(),
): Device[] {
  db().run('DELETE FROM user_sessions WHERE expires_at <= ?', [
    now.toISOString(),
  ])
  const own = currentToken ? sha256(currentToken) : ''

  return db()
    .query<
      {
        token_hash: string
        browser: string
        os: string
        country: string
        label: string
        created_at: string
        last_seen: string
      },
      [string]
    >(
      `SELECT token_hash, browser, os, country, label, created_at, last_seen
         FROM user_sessions WHERE user_id = ? ORDER BY last_seen DESC`,
    )
    .all(userId)
    .map((row) => ({
      id: row.token_hash.slice(0, DEVICE_ID_LENGTH),
      browser: row.browser,
      os: row.os,
      country: row.country,
      label: row.label,
      created_at: row.created_at,
      last_seen: row.last_seen,
      current: row.token_hash === own,
    }))
}

export function labelDevice(
  userId: string,
  deviceId: string,
  raw: string,
): boolean {
  return (
    db().run(
      'UPDATE user_sessions SET label = ? WHERE user_id = ? AND substr(token_hash, 1, ?) = ?',
      [cleanLabel(raw), userId, DEVICE_ID_LENGTH, deviceId],
    ).changes > 0
  )
}

/** Cerrar la sesión de un dispositivo. Devuelve si había algo que cerrar. */
export function revokeDevice(userId: string, deviceId: string): boolean {
  return (
    db().run(
      'DELETE FROM user_sessions WHERE user_id = ? AND substr(token_hash, 1, ?) = ?',
      [userId, DEVICE_ID_LENGTH, deviceId],
    ).changes > 0
  )
}

/** Cierra todas menos la que está mirando. Devuelve cuántas cerró. */
export function revokeOtherDevices(
  userId: string,
  currentToken: string | undefined,
): number {
  return db().run(
    'DELETE FROM user_sessions WHERE user_id = ? AND token_hash != ?',
    [userId, currentToken ? sha256(currentToken) : ''],
  ).changes
}

export function destroyAllSessions(userId: string): void {
  db().run('DELETE FROM user_sessions WHERE user_id = ?', [userId])
}

/** Borrado real. Las dependencias (sesiones, códigos y, cuando existan, los
 * servicios) se van con la fila por las claves foráneas en cascada. */
export function remove(userId: string): boolean {
  return db().run('DELETE FROM users WHERE id = ?', [userId]).changes > 0
}

export interface PublicUser {
  id: string
  handle: string
  display_name: string
  has_email: boolean
  /** El correo guardado ya se confirmó con un código. */
  email_verified: boolean
  /** Hay un correo esperando su código. */
  email_pending: boolean
  totp_enabled: boolean
  recovery_codes_left: number
  created_at: string
}

export const publicUser = (user: User): PublicUser => ({
  id: user.id,
  handle: user.handle,
  display_name: user.display_name,
  has_email: user.email_enc !== null,
  email_verified: user.email_enc !== null && user.email_verified_at !== '',
  email_pending: user.email_pending_enc !== null,
  totp_enabled: user.totp_enabled,
  recovery_codes_left: recoveryCodesLeft(user.id),
  created_at: user.created_at,
})
