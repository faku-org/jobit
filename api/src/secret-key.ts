import { createDecipheriv, randomBytes } from 'node:crypto'
import {
  chmodSync,
  existsSync,
  linkSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { askClaves, decodeSecretKey, resetSecretKey } from './crypto.ts'
import { IN_MEMORY, db, dbFilePath } from './db.ts'

/**
 * La clave de cifrado en reposo, resuelta al arrancar (ver `crypto.ts` para
 * el formato: 32 bytes en base64, base64url o hex de 64 caracteres).
 *
 * Al arrancar la API, si la clave vive en un archivo configurado (o en el
 * default junto a la base) y falta, se genera sola — pero solo cuando la
 * base no tiene ningún dato cifrado todavía. Si ya hay ciphertext y la clave
 * falta, es inválida o no descifra una muestra, el arranque se niega: generar
 * una clave nueva dejaría esos datos ilegibles para siempre. Una clave
 * existente nunca se sobrescribe.
 */

export interface EncryptedSample {
  table: string
  column: string
  sample: string
}

/** Toda tabla/columna que guarda ciphertext de `crypto.ts` (encrypt/decrypt). */
export const ENCRYPTED_COLUMNS: readonly { table: string; column: string }[] = [
  { table: 'admins', column: 'totp_secret_enc' },
  { table: 'users', column: 'email_enc' },
  { table: 'users', column: 'totp_secret_enc' },
  { table: 'users', column: 'email_pending_enc' },
  { table: 'user_sync', column: 'payload_enc' },
  { table: 'company_accounts', column: 'totp_secret_enc' },
  { table: 'company_accounts', column: 'totp_pending_enc' },
  { table: 'company_ai', column: 'byok_text_enc' },
  { table: 'company_ai', column: 'byok_voice_enc' },
  { table: 'applications', column: 'answers' },
  { table: 'applications', column: 'message' },
  { table: 'application_messages', column: 'body' },
]

export type SecretKeyResolution =
  | { mode: 'file'; path: string; explicit: boolean }
  | { mode: 'inline'; value: string }
  | { mode: 'memory' }

export const resolveSecretKey = (): SecretKeyResolution => {
  const file = (process.env.JOBIT_SECRET_KEY_FILE ?? '').trim()
  // Absoluta siempre: una ruta relativa con `..` (p. ej. `../data/secret.key`
  // con cwd en `api/`) hace que el `mkdir` recursivo tire EEXIST en Windows
  // cuando la carpeta ya existe.
  if (file) return { mode: 'file', path: resolve(file), explicit: true }

  const inline = (process.env.JOBIT_SECRET_KEY ?? '').trim()
  if (inline) return { mode: 'inline', value: inline }

  if (dbFilePath() === IN_MEMORY) return { mode: 'memory' }

  return {
    mode: 'file',
    path: resolve(join(dirname(dbFilePath()), 'secret.key')),
    explicit: false,
  }
}

/** Una muestra por columna poblada; tabla/columna ausente = nada que perder. */
export function encryptedSamples(database = db()): EncryptedSample[] {
  const samples: EncryptedSample[] = []
  for (const { table, column } of ENCRYPTED_COLUMNS) {
    const hasTable = database
      .query<{ n: number }, [string]>(
        "SELECT COUNT(*) AS n FROM sqlite_master WHERE type = 'table' AND name = ?",
      )
      .get(table)?.n
    if (!hasTable) continue
    const hasColumn = database
      .query<{ name: string }, []>(`PRAGMA table_info(${table})`)
      .all()
      .some((row) => row.name === column)
    if (!hasColumn) continue
    const row = database
      .query<{ value: string }, []>(
        `SELECT ${column} AS value FROM ${table} WHERE ${column} IS NOT NULL AND ${column} <> '' LIMIT 1`,
      )
      .get()
    if (row?.value) samples.push({ table, column, sample: row.value })
  }
  return samples
}

/** AES-256-GCM sincrónico solo para probar una muestra: el formato es el de
 * `crypto.ts` (iv de 12 bytes + ciphertext, base64url). */
function decryptsWith(raw: Uint8Array, payload: string): boolean {
  try {
    const bytes = Buffer.from(payload, 'base64url')
    if (bytes.length <= 12 + 16) return false
    const decipher = createDecipheriv(
      'aes-256-gcm',
      Buffer.from(raw),
      bytes.subarray(0, 12),
      { authTagLength: 16 },
    )
    decipher.setAuthTag(bytes.subarray(bytes.length - 16))
    decipher.update(bytes.subarray(12, bytes.length - 16))
    decipher.final()
    return true
  } catch {
    return false
  }
}

const BACKUP_HINT =
  'Restaurá `secret.key` desde el respaldo hecho junto con la base (ver docs/database.md#respaldo) y volvé a arrancar.'

export interface SecretKeyCheck {
  ok: boolean
  mode: SecretKeyResolution['mode']
  path?: string
  generated: boolean
  encryptedColumns: string[]
  error?: string
}

function checkDecryption(
  raw: Uint8Array | null,
  samples: EncryptedSample[],
  origin: string,
): SecretKeyCheck {
  const columns = samples.map((s) => `${s.table}.${s.column}`)
  if (samples.length === 0) {
    return {
      ok: raw !== null,
      mode: 'file',
      generated: false,
      encryptedColumns: columns,
      ...(raw === null
        ? {
            error: `${origin} no es una clave válida (debe decodificar a 32 bytes en base64, base64url o hex de 64 caracteres) y no se sobrescribe. Si la base está vacía, borrá ese archivo y reiniciá para generarlo de nuevo.`,
          }
        : {}),
    }
  }
  if (raw === null || samples.some((s) => !decryptsWith(raw, s.sample))) {
    return {
      ok: false,
      mode: 'file',
      generated: false,
      encryptedColumns: columns,
      error: `${origin} no descifra los datos cifrados existentes (${columns.join(', ')}). ${BACKUP_HINT}`,
    }
  }
  return { ok: true, mode: 'file', generated: false, encryptedColumns: columns }
}

/** Verifica sin generar nada: la usa `key:check` y, de paso, `/ready`. */
export function verifySecretKey(
  database = db(),
): SecretKeyCheck & { resolution: SecretKeyResolution } {
  const resolution = resolveSecretKey()
  const samples = encryptedSamples(database)

  if (resolution.mode === 'memory') {
    return {
      ok: samples.length === 0,
      mode: 'memory',
      resolution,
      generated: false,
      encryptedColumns: samples.map((s) => `${s.table}.${s.column}`),
      ...(samples.length > 0
        ? {
            error: `la base en memoria tiene datos cifrados y no hay clave. ${BACKUP_HINT}`,
          }
        : {}),
    }
  }

  if (resolution.mode === 'inline') {
    const raw = decodeSecretKey(resolution.value)
    const checked = checkDecryption(raw, samples, 'JOBIT_SECRET_KEY')
    return { ...checked, mode: 'inline', resolution }
  }

  if (!existsSync(resolution.path)) {
    return {
      ok: samples.length === 0,
      mode: 'file',
      path: resolution.path,
      resolution,
      generated: false,
      encryptedColumns: samples.map((s) => `${s.table}.${s.column}`),
      ...(samples.length > 0
        ? {
            error: `falta la clave de cifrado en ${resolution.path} y la base ya tiene datos cifrados (${samples.map((s) => `${s.table}.${s.column}`).join(', ')}); no se genera una nueva porque dejaría esos datos ilegibles. ${BACKUP_HINT}`,
          }
        : {}),
    }
  }

  const raw = decodeSecretKey(readFileSync(resolution.path, 'utf8'))
  const checked = checkDecryption(
    raw,
    samples,
    `la clave en ${resolution.path}`,
  )
  return { ...checked, path: resolution.path, resolution }
}

/** True si `/ready` puede anunciar la clave lista: hay una clave válida y,
 * cuando ya hay ciphertext, esa clave lo descifra. */
export const secretKeyReady = (database = db()): boolean =>
  verifySecretKey(database).ok

/** Crea la carpeta solo si falta; si otro proceso la creó en el medio
 * (EEXIST) y ya existe, no es un error. */
function ensureDir(dir: string): void {
  if (existsSync(dir)) return
  try {
    mkdirSync(dir, { recursive: true })
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code === 'EEXIST' && existsSync(dir)) {
      return
    }
    throw cause
  }
}

/**
 * Escritura atómica sin pisar a nadie: temporal en el mismo directorio con
 * 0600 y `link` al nombre final, que falla si el archivo ya existe (otro
 * proceso lo ganó o apareció entre el chequeo y la escritura).
 */
function writeKeyAtomically(rawPath: string, text: string): boolean {
  const path = resolve(rawPath)
  ensureDir(dirname(path))
  const temp = `${path}.tmp-${process.pid}-${randomBytes(6).toString('hex')}`
  writeFileSync(temp, text, { mode: 0o600 })
  try {
    chmodSync(temp, 0o600)
  } catch {
    /** Windows no tiene modos POSIX: el dueño del proceso es el límite. */
  }
  try {
    linkSync(temp, path)
    return true
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code === 'EEXIST') return false
    throw cause
  } finally {
    try {
      unlinkSync(temp)
    } catch {
      /** Ya no está (lo movió el link en otra implementación). */
    }
  }
}

export interface EnsureResult extends SecretKeyCheck {
  resolution: SecretKeyResolution
}

/**
 * Lo único que corre al arrancar la API de verdad (nunca al importar la app
 * en un test). Genera la clave si falta y la base está vacía de ciphertext;
 * en cualquier otro caso dudoso, tira un error y el proceso no arranca.
 */
export function ensureSecretKeyOnStart(
  log: (line: string) => void = (line) => console.log(line),
  database = db(),
): EnsureResult {
  const resolution = resolveSecretKey()
  if (resolution.mode !== 'file') {
    const checked = verifySecretKey(database)
    if (!checked.ok) throw new Error(checked.error)
    return checked
  }

  // Desde acá `crypto.ts` lee del archivo resuelto (explícito o default).
  process.env.JOBIT_SECRET_KEY_FILE = resolution.path
  resetSecretKey()

  if (!existsSync(resolution.path)) {
    const samples = encryptedSamples(database)
    if (samples.length > 0) {
      const checked = verifySecretKey(database)
      throw new Error(checked.error)
    }
    const text = `${Buffer.from(randomBytes(32)).toString('base64url')}\n`
    const written = writeKeyAtomically(resolution.path, text)
    resetSecretKey()
    if (written) {
      log(
        `[jobit] clave de cifrado generada en ${resolution.path} (respaldala junto con la base)`,
      )
      return {
        ok: true,
        mode: 'file',
        path: resolution.path,
        resolution,
        generated: true,
        encryptedColumns: [],
      }
    }
    // Otro proceso la generó primero: se usa esa, jamás se pisa.
  }

  const checked = verifySecretKey(database)
  if (!checked.ok) throw new Error(checked.error)
  return checked
}

/**
 * Con `jobit-claves` la API no tiene la clave: le pregunta si lo guardado abre,
 * sin traerlo y sin gastar tope. `all` revisa cada valor; sin él, una muestra
 * por columna.
 */
export async function checkWithClaves(
  database = db(),
  all = false,
): Promise<{ ok: boolean; checked: number; failed: string[] }> {
  let checked = 0
  const failed: string[] = []
  for (const { table, column, sample } of encryptedSamples(database)) {
    const values = all
      ? database
          .query<{ value: string }, []>(
            `SELECT ${column} AS value FROM ${table} WHERE ${column} IS NOT NULL AND ${column} <> ''`,
          )
          .all()
          .map((row) => row.value)
      : [sample]
    let bad = 0
    for (const value of values) {
      const out = await askClaves('/comprobar', { dato: value })
      checked += 1
      if (out.status !== 200 || !out.ok) bad += 1
    }
    if (bad > 0) failed.push(`${table}.${column} (${bad})`)
  }
  return { ok: failed.length === 0, checked, failed }
}
