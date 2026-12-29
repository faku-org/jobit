import { decrypt, encrypt } from './crypto.ts'
import { db } from './db.ts'
import type { Result } from './types.ts'

/**
 * Llevar lo que alguien eligió de un navegador a otro.
 *
 * El servidor no interpreta el contenido: recibe un JSON, lo cifra en reposo
 * con la misma clave que el email y el TOTP, y lo devuelve tal cual. Sin esa
 * clave configurada el sync queda apagado, igual que el 2FA.
 */
const MAX_BYTES = 512 * 1024

export interface SyncedPayload {
  payload: string
  updatedAt: string
}

export async function pull(
  userId: string,
): Promise<Result<SyncedPayload | null>> {
  const row = db()
    .query<{ payload_enc: string; updated_at: string }, [string]>(
      'SELECT payload_enc, updated_at FROM user_sync WHERE user_id = ?',
    )
    .get(userId)

  if (!row) return { ok: true, value: null }

  const plain = await decrypt(row.payload_enc, 'sync')
  if (!plain.ok) return plain
  return {
    ok: true,
    value: { payload: plain.value, updatedAt: row.updated_at },
  }
}

/** Pisa el anterior: el navegador manda el estado entero en cada cambio. */
export async function push(
  userId: string,
  payload: string,
  now: Date = new Date(),
): Promise<Result<string>> {
  if (payload.length > MAX_BYTES) {
    return { ok: false, error: 'lo que querés sincronizar es demasiado grande' }
  }

  const encrypted = await encrypt(payload)
  if (!encrypted.ok) return encrypted

  const stamp = now.toISOString()
  db().run(
    `INSERT INTO user_sync (user_id, payload_enc, updated_at) VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET payload_enc = excluded.payload_enc, updated_at = excluded.updated_at`,
    [userId, encrypted.value, stamp],
  )
  return { ok: true, value: stamp }
}

/** Apagar el sync es olvidar lo guardado, no dejar de mirarlo. */
export function clear(userId: string): void {
  db().run('DELETE FROM user_sync WHERE user_id = ?', [userId])
}

/**
 * Sincronizar dispositivos sin cuenta (ver `docs/sync-dispositivos.md`).
 *
 * Nada de lo de arriba se mezcla con esto: otras tablas, otras rutas y ninguna
 * identidad. Acá el servidor ni siquiera cifra, porque lo que recibe ya llegó
 * cifrado del navegador con una clave que no conoce. Guarda `sha256(token)` y
 * el blob opaco; el código de emparejamiento no llega nunca, solo un `lookup`
 * derivado de él, y la fila se borra al usarse o al vencer.
 */
export const PAIRING_TTL_MS = 5 * 60_000
export const MAX_PENDING_PAIRINGS = 1000
export const MAX_DEVICE_LINKS = 20_000
export const STALE_LINK_DAYS = 90
const MAX_BLOB_CHARS = 768 * 1024

const sha256 = (value: string): string =>
  new Bun.CryptoHasher('sha256').update(value).digest('hex')

/** Los tokens y el lookup son 32 bytes en base64url sin relleno. */
export const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/
const WRAPPED_PATTERN = /^[A-Za-z0-9_-]{16,256}$/
const BLOB_PATTERN = /^[A-Za-z0-9_.-]+$/

export type LinkFailure = 'invalid' | 'full' | 'taken' | 'missing'

export interface DeviceBlob {
  version: number
  blob: string | null
}

const day = (now: Date): string => now.toISOString().slice(0, 10)

/** Lo vencido se borra cada vez que alguien toca la tabla: no hay historial. */
function purgePairings(now: number): void {
  db().run('DELETE FROM device_pairings WHERE expires_at <= ?', [now])
}

export function createPairing(
  lookup: string,
  wrapped: string,
  now: Date = new Date(),
): Result<{ ttlSeconds: number }, LinkFailure> {
  if (!TOKEN_PATTERN.test(lookup) || !WRAPPED_PATTERN.test(wrapped)) {
    return { ok: false, error: 'invalid' }
  }

  const stamp = now.getTime()
  purgePairings(stamp)

  const pending = db()
    .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM device_pairings')
    .get()
  if ((pending?.n ?? 0) >= MAX_PENDING_PAIRINGS) {
    return { ok: false, error: 'full' }
  }

  const hash = sha256(lookup)
  const taken = db()
    .query<{ n: number }, [string]>(
      'SELECT 1 AS n FROM device_pairings WHERE lookup_hash = ?',
    )
    .get(hash)
  if (taken) return { ok: false, error: 'taken' }

  db().run(
    'INSERT INTO device_pairings (lookup_hash, wrapped, expires_at) VALUES (?, ?, ?)',
    [hash, wrapped, stamp + PAIRING_TTL_MS],
  )
  return { ok: true, value: { ttlSeconds: PAIRING_TTL_MS / 1000 } }
}

/**
 * Un solo uso: la fila se borra en el mismo statement que la devuelve, así dos
 * pedidos a la vez no pueden llevarse el mismo código. Inexistente, vencido y
 * ya usado son lo mismo desde afuera.
 */
export function claimPairing(
  lookup: string,
  now: Date = new Date(),
): Result<string, LinkFailure> {
  if (!TOKEN_PATTERN.test(lookup)) return { ok: false, error: 'invalid' }

  const stamp = now.getTime()
  purgePairings(stamp)

  const row = db()
    .query<{ wrapped: string }, [string, number]>(
      'DELETE FROM device_pairings WHERE lookup_hash = ? AND expires_at > ? RETURNING wrapped',
    )
    .get(sha256(lookup), stamp)

  return row
    ? { ok: true, value: row.wrapped }
    : { ok: false, error: 'missing' }
}

/** Cancelar el código: quien lo creó puede retirarlo antes de que venza. */
export function cancelPairing(lookup: string): void {
  if (!TOKEN_PATTERN.test(lookup)) return
  db().run('DELETE FROM device_pairings WHERE lookup_hash = ?', [
    sha256(lookup),
  ])
}

export function pullLinked(token: string): Result<DeviceBlob, LinkFailure> {
  if (!TOKEN_PATTERN.test(token)) return { ok: false, error: 'invalid' }

  const row = db()
    .query<{ blob: string; version: number }, [string]>(
      'SELECT blob, version FROM device_sync WHERE token_hash = ?',
    )
    .get(sha256(token))

  return {
    ok: true,
    value: row
      ? { blob: row.blob, version: row.version }
      : { blob: null, version: 0 },
  }
}

/** Pisa el anterior y suma una versión: la PC se entera por ahí de que el otro
 * equipo subió algo, sin un endpoint que diga si el código se usó. */
export function pushLinked(
  token: string,
  blob: string,
  now: Date = new Date(),
): Result<number, LinkFailure> {
  if (!TOKEN_PATTERN.test(token) || !BLOB_PATTERN.test(blob)) {
    return { ok: false, error: 'invalid' }
  }
  if (blob.length > MAX_BLOB_CHARS) return { ok: false, error: 'invalid' }

  const hash = sha256(token)
  const today = day(now)

  const existing = db()
    .query<{ n: number }, [string]>(
      'SELECT 1 AS n FROM device_sync WHERE token_hash = ?',
    )
    .get(hash)

  if (!existing) {
    db().run('DELETE FROM device_sync WHERE day < ?', [
      day(new Date(now.getTime() - STALE_LINK_DAYS * 86_400_000)),
    ])
    const links = db()
      .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM device_sync')
      .get()
    if ((links?.n ?? 0) >= MAX_DEVICE_LINKS) return { ok: false, error: 'full' }
  }

  const row = db()
    .query<{ version: number }, [string, string, string]>(
      `INSERT INTO device_sync (token_hash, blob, version, day) VALUES (?, ?, 1, ?)
       ON CONFLICT(token_hash) DO UPDATE
         SET blob = excluded.blob, version = device_sync.version + 1, day = excluded.day
       RETURNING version`,
    )
    .get(hash, blob, today)

  return { ok: true, value: row?.version ?? 1 }
}

export function clearLinked(token: string): void {
  if (!TOKEN_PATTERN.test(token)) return
  db().run('DELETE FROM device_sync WHERE token_hash = ?', [sha256(token)])
}
