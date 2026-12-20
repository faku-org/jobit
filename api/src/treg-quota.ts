import { db } from './db.ts'
import type { Result } from './types.ts'
import { userPlanActive } from './user-plan.ts'

/**
 * Cupo diario de la clave de Treg compartida (#265).
 *
 * La clave por defecto la paga JobIt, así que solo la usan cuentas de usuario
 * con sesión y cada una tiene un tope diario: `TREG_DEFAULT_DAILY_LIMIT`
 * (default 3) para cuentas gratuitas y `TREG_PREMIUM_DAILY_LIMIT` (default 50)
 * mientras el plan premium de la cuenta esté vigente (`user-plan.ts`).
 *
 * - La clave propia de la persona (BYOK) no pasa por acá: no gasta cupo.
 * - Se guarda solo `(user_id, día)` con un contador; nunca la hora ni la
 *   consulta. Los días viejos se borran al reservar el siguiente.
 * - Una búsqueda se reserva antes de llamar al gateway y se devuelve si la
 *   llamada no termina en una respuesta usable (red caída, timeout, error del
 *   gateway o respuesta demasiado grande). Así solo cuenta lo que el gateway
 *   respondió.
 * - `TREG_DEFAULT_TOKEN` es la clave del servidor; si falta, se acepta
 *   `JOBIT_TREG_TOKEN` como alias. Nunca sale al cliente.
 */
export const DEFAULT_DAILY_LIMIT = 3
export const DEFAULT_PREMIUM_DAILY_LIMIT = 50

export const dayOf = (now: Date = new Date()): string =>
  now.toISOString().slice(0, 10)

const readLimit = (raw: string | undefined, fallback: number): number => {
  const text = raw?.trim() ?? ''
  if (!/^\d+$/.test(text)) return fallback
  const value = Number(text)
  return Number.isSafeInteger(value) ? value : fallback
}

export const defaultDailyLimit = (): number =>
  readLimit(process.env.TREG_DEFAULT_DAILY_LIMIT, DEFAULT_DAILY_LIMIT)

export const premiumDailyLimit = (): number =>
  readLimit(process.env.TREG_PREMIUM_DAILY_LIMIT, DEFAULT_PREMIUM_DAILY_LIMIT)

/** Clave del servidor para la búsqueda compartida; vacía si no hay. */
export const tregDefaultToken = (): string =>
  process.env.TREG_DEFAULT_TOKEN?.trim() ||
  process.env.JOBIT_TREG_TOKEN?.trim() ||
  ''

export interface Quota {
  used: number
  limit: number
  remaining: number
}

export interface Consumption extends Quota {
  day: string
}

export const quotaUsed = (userId: string, now: Date = new Date()): number =>
  db()
    .query<{ count: number }, [string, string]>(
      'SELECT count FROM treg_usage WHERE user_id = ? AND day = ?',
    )
    .get(userId, dayOf(now))?.count ?? 0

export function dailyLimitFor(userId: string, now: Date = new Date()): number {
  return userPlanActive(userId, now) ? premiumDailyLimit() : defaultDailyLimit()
}

export function tregQuota(userId: string, now: Date = new Date()): Quota {
  const limit = dailyLimitFor(userId, now)
  const used = quotaUsed(userId, now)
  return { used, limit, remaining: Math.max(0, limit - used) }
}

/** Reserva una búsqueda si queda cupo; sin cupo no toca el contador. */
export function consumeTregCall(
  userId: string,
  now: Date = new Date(),
): Result<Consumption> {
  const today = dayOf(now)
  db().run('DELETE FROM treg_usage WHERE day < ?', [today])

  const limit = dailyLimitFor(userId, now)
  const used = quotaUsed(userId, now)
  if (used >= limit) return { ok: false, error: 'sin_cupo' }

  db().run(
    `INSERT INTO treg_usage (user_id, day, count) VALUES (?, ?, 1)
     ON CONFLICT(user_id, day) DO UPDATE SET count = count + 1`,
    [userId, today],
  )
  const next = used + 1
  return {
    ok: true,
    value: {
      day: today,
      used: next,
      limit,
      remaining: Math.max(0, limit - next),
    },
  }
}

/** Devuelve una reserva cuando la llamada al gateway no dejó respuesta usable. */
export function refundTregCall(userId: string, day: string = dayOf()): void {
  db().run(
    `UPDATE treg_usage SET count = MAX(count - 1, 0)
      WHERE user_id = ? AND day = ?`,
    [userId, day],
  )
}
