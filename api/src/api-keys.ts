import { sha256 } from './auth.ts'
import { db } from './db.ts'
import type { Result } from './types.ts'

/**
 * Claves de API pública (#9): identidad opcional para quien consume los
 * endpoints públicos desde afuera del navegador. Sin clave, todo sigue como
 * siempre (balde por dirección en index.ts); con clave válida, el presupuesto
 * es por clave y por plan.
 *
 * La clave en claro se muestra una sola vez, al crearla: en la base queda solo
 * su sha256, igual que el token de una sesión. No se guarda ningún registro de
 * uso por clave ni por persona: los contadores viven en memoria (limit.ts) y
 * se pierden al reiniciar, como los demás baldes.
 *
 * El plan `paid` todavía no se cobra: lo otorga el admin a mano desde el panel
 * (el mismo modelo que el plan de IA y los destacados), hasta que exista el
 * cobro — ver docs/pricing.md y docs/api.md, "Claves de API y planes".
 */

export const API_KEY_PLANS = ['free', 'paid'] as const
export type ApiKeyPlan = (typeof API_KEY_PLANS)[number]

export const isApiKeyPlan = (value: unknown): value is ApiKeyPlan =>
  typeof value === 'string' &&
  (API_KEY_PLANS as readonly string[]).includes(value)

export const API_KEY_PREFIX = 'jobit_'

const MAX_LABEL = 200

export interface ApiKey {
  id: string
  label: string
  plan: ApiKeyPlan
  created_at: string
  /** Vacío es activa. Con fecha, está revocada — mismo criterio que
   * `deactivated_at` en company_accounts. */
  revoked_at: string
}

/** Lo que devuelve la creación: la clave en claro viaja una sola vez. */
export interface CreatedApiKey extends ApiKey {
  key: string
}

interface ApiKeyRow {
  id: string
  label: string
  plan: string
  created_at: string
  revoked_at: string
}

const toApiKey = (row: ApiKeyRow): ApiKey => ({
  id: row.id,
  label: row.label,
  plan: isApiKeyPlan(row.plan) ? row.plan : 'free',
  created_at: row.created_at,
  revoked_at: row.revoked_at,
})

/** `jobit_` + 32 bytes al azar en base64url, como el token del panel. */
export function generateApiKey(): string {
  const secret = Buffer.from(
    crypto.getRandomValues(new Uint8Array(32)),
  ).toString('base64url')
  return `${API_KEY_PREFIX}${secret}`
}

export function createApiKey(input: {
  label: string
  plan?: ApiKeyPlan
}): Result<CreatedApiKey, string> {
  const label = input.label.trim()
  if (!label) return { ok: false, error: 'falta la etiqueta de la clave' }
  if (label.length > MAX_LABEL)
    return { ok: false, error: 'la etiqueta es demasiado larga' }

  const plan = input.plan ?? 'free'
  if (!isApiKeyPlan(plan))
    return { ok: false, error: 'el plan debe ser free o paid' }

  const key = generateApiKey()
  const created: ApiKey = {
    id: crypto.randomUUID(),
    label,
    plan,
    created_at: new Date().toISOString(),
    revoked_at: '',
  }

  db().run(
    `INSERT INTO api_keys (id, key_hash, label, plan, created_at, revoked_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      created.id,
      sha256(key),
      created.label,
      created.plan,
      created.created_at,
      '',
    ],
  )

  return { ok: true, value: { ...created, key } }
}

/** Sin material de clave: ni la clave ni su hash salen por acá. */
export function listApiKeys(): ApiKey[] {
  return db()
    .query<ApiKeyRow, []>(
      `SELECT id, label, plan, created_at, revoked_at
       FROM api_keys ORDER BY created_at DESC, id`,
    )
    .all()
    .map(toApiKey)
}

/**
 * Revocar es poner fecha, no borrar la fila: la lista del panel sigue
 * mostrando que existió. Revocar dos veces deja la primera fecha.
 * Devuelve false solo si la clave no existe.
 */
export function revokeApiKey(id: string): boolean {
  const row = db()
    .query<{ revoked_at: string }, [string]>(
      'SELECT revoked_at FROM api_keys WHERE id = ?',
    )
    .get(id)
  if (!row) return false
  if (!row.revoked_at) {
    db().run('UPDATE api_keys SET revoked_at = ? WHERE id = ?', [
      new Date().toISOString(),
      id,
    ])
  }
  return true
}

/**
 * La clave que presenta la petición, si presentó alguna: `X-Api-Key` manda, y
 * si no está, `Authorization: Bearer <clave>`. Vacío cuenta como no presentado.
 */
export function presentedApiKey(request: Request): string | undefined {
  const header = request.headers.get('x-api-key')?.trim()
  if (header) return header

  const authorization = request.headers.get('authorization')?.trim() ?? ''
  const space = authorization.indexOf(' ')
  if (space < 0) return undefined
  if (authorization.slice(0, space).toLowerCase() !== 'bearer') return undefined
  const token = authorization.slice(space + 1).trim()
  return token || undefined
}

/**
 * Si la clave presentada es de una clave activa, devuelve esa clave (sin
 * material secreto). Inválida o revocada devuelve null: el llamador contesta
 * 401 y no cae en silencio al presupuesto por dirección.
 */
export function resolveApiKey(raw: string): ApiKey | null {
  const row = db()
    .query<ApiKeyRow, [string]>(
      `SELECT id, label, plan, created_at, revoked_at
       FROM api_keys WHERE key_hash = ?`,
    )
    .get(sha256(raw))
  if (!row || row.revoked_at) return null
  return toApiKey(row)
}
