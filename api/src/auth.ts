import { readFileSync } from 'node:fs'
import { db } from './db.ts'

/**
 * Las sesiones del panel de administración y la credencial heredada.
 *
 * El panel tiene cuentas (`admins.ts`): usuario, contraseña y un segundo paso
 * obligatorio. Lo que sigue de la época de la clave única en el entorno
 * (`ADMIN_PASSWORD_HASH` / `ADMIN_PASSWORD_HASH_FILE`) ya no inicia sesión: sirve
 * solo para probar que quien reclama la primera configuración tiene el servidor
 * en la mano, y solo mientras no exista ningún admin.
 *
 * Se genera con:
 *   bun -e 'console.log(await Bun.password.hash(prompt("clave: ")))'
 */
/**
 * El hash argon2id trae varios `$`, y casi todo lo que lo lleva a un proceso
 * los interpola: el shell expande `$argon2id`, y el parser de .env de Bun
 * también lo hace, con comillas simples o sin ellas. El resultado es una clave
 * que deja de coincidir sin un solo error que lo explique.
 *
 * Por eso ADMIN_PASSWORD_HASH_FILE gana: un archivo con el hash y nada más,
 * que nadie interpola en el camino. La variable directa sigue andando para
 * desarrollo, escapando cada `$` como `\$`.
 */
export function adminPasswordHash(): string {
  const path = process.env.ADMIN_PASSWORD_HASH_FILE
  if (path) {
    try {
      return readFileSync(path, 'utf8').trim()
    } catch {
      // Un archivo ilegible no es una credencial, que es como tiene que fallar.
      return ''
    }
  }
  return (process.env.ADMIN_PASSWORD_HASH ?? '').trim()
}

export const legacyPasswordConfigured = (): boolean =>
  adminPasswordHash().length > 0

const SESSION_HOURS = 12
const HOUR_MS = 3_600_000

export const SESSION_COOKIE = 'jobit_admin'

export const sha256 = (value: string): string =>
  new Bun.CryptoHasher('sha256').update(value).digest('hex')

/**
 * Compara contra el hash heredado del entorno. argon2id ya es lento y de
 * tiempo constante, que es justo lo que hace falta acá. Solo lo usa la primera
 * configuración.
 */
export async function verifyLegacyPassword(password: string): Promise<boolean> {
  const hash = adminPasswordHash()
  if (!hash) return false

  try {
    return await Bun.password.verify(password, hash)
  } catch {
    // Un hash mal escrito en el entorno no es una credencial válida.
    return false
  }
}

export interface Session {
  token: string
  expiresAt: string
}

export function createSession(
  adminId: string,
  now: Date = new Date(),
): Session {
  const token = Buffer.from(
    crypto.getRandomValues(new Uint8Array(32)),
  ).toString('base64url')
  const expiresAt = new Date(
    now.getTime() + SESSION_HOURS * HOUR_MS,
  ).toISOString()
  const stamp = now.toISOString()

  db().run(
    `INSERT INTO admin_sessions (token_hash, admin_id, created_at, expires_at, last_seen)
     VALUES (?, ?, ?, ?, ?)`,
    [sha256(token), adminId, stamp, expiresAt, stamp],
  )

  return { token, expiresAt }
}

/**
 * A quién pertenece la sesión, o `null` si no vale. Una cuenta revocada no
 * tiene sesión aunque la fila siga ahí. Aprovecha cada visita para sacar las
 * sesiones que ya vencieron.
 */
export function sessionAdminId(
  token: string | undefined,
  now: Date = new Date(),
): string | null {
  if (!token) return null

  const stamp = now.toISOString()
  db().run('DELETE FROM admin_sessions WHERE expires_at <= ?', [stamp])

  const row = db()
    .query<{ admin_id: string }, [string, string]>(
      `SELECT s.admin_id AS admin_id
         FROM admin_sessions s
         JOIN admins a ON a.id = s.admin_id
        WHERE s.token_hash = ? AND s.expires_at > ? AND a.revoked_at IS NULL`,
    )
    .get(sha256(token), stamp)

  if (!row) return null

  db().run('UPDATE admin_sessions SET last_seen = ? WHERE token_hash = ?', [
    stamp,
    sha256(token),
  ])
  return row.admin_id
}

export const sessionValid = (
  token: string | undefined,
  now: Date = new Date(),
): boolean => sessionAdminId(token, now) !== null

export function destroySession(token: string | undefined): void {
  if (!token) return
  db().run('DELETE FROM admin_sessions WHERE token_hash = ?', [sha256(token)])
}

/** Todo lo abierto de una cuenta: lo usa la revocación. */
export function destroySessionsOf(adminId: string): void {
  db().run('DELETE FROM admin_sessions WHERE admin_id = ?', [adminId])
}

/** Cierra todo lo abierto: sirve si se sospecha una fuga. */
export function destroyAllSessions(): void {
  db().run('DELETE FROM admin_sessions')
}
