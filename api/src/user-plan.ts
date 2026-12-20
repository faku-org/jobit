import * as users from './users.ts'
import type { Result } from './types.ts'
import { db } from './db.ts'

/**
 * El plan premium de una cuenta de usuario: una fecha de vencimiento, igual
 * que el plan de IA de una empresa (`api/src/ai/plan.ts`).
 *
 * - Es el gancho comercial para la clave compartida de Treg (#265): una cuenta
 *   con plan vigente usa el cupo premium de la clave por defecto. Todavía no
 *   hay cobro; cuando lo haya, un pago confirmado llamará a `grantUserPlan` y
 *   nada de lo que hay acá cambia.
 * - Vence solo, por fecha: no hay trabajo en segundo plano que se tenga que
 *   acordar de apagarlo. `until` es inclusive.
 * - Extender suma al final del plan vigente, no desde hoy.
 * - Es de la identidad de usuario (`users`), nunca de una empresa ni del panel
 *   del admin. El admin solo lo otorga desde una ruta autenticada del panel.
 */
export const MAX_GRANT_DAYS = 90
export const MAX_TOTAL_DAYS = 365

const DAY_MS = 86_400_000

const day = (now: Date): string => now.toISOString().slice(0, 10)

const addDays = (from: string, days: number): string =>
  day(new Date(new Date(`${from}T00:00:00Z`).getTime() + days * DAY_MS))

export function userPlanUntil(userId: string): string {
  return (
    db()
      .query<{ plan_until: string }, [string]>(
        'SELECT plan_until FROM user_plans WHERE user_id = ?',
      )
      .get(userId)?.plan_until ?? ''
  )
}

export const userPlanActive = (
  userId: string,
  now: Date = new Date(),
): boolean => {
  const until = userPlanUntil(userId)
  return until !== '' && until >= day(now)
}

export interface UserPlan {
  user_id: string
  until: string
}

export function grantUserPlan(
  userId: string,
  days: number,
  now: Date = new Date(),
): Result<UserPlan> {
  if (!Number.isInteger(days) || days < 1 || days > MAX_GRANT_DAYS) {
    return { ok: false, error: `los días van de 1 a ${MAX_GRANT_DAYS}` }
  }
  if (!users.byId(userId)) {
    return { ok: false, error: 'esa cuenta no existe' }
  }

  const today = day(now)
  const current = userPlanUntil(userId)
  const base = current >= today ? current : addDays(today, -1)
  const until = addDays(base, days)

  if (until > addDays(today, MAX_TOTAL_DAYS)) {
    return {
      ok: false,
      error: `un plan no puede pasar de ${MAX_TOTAL_DAYS} días acumulados`,
    }
  }

  db().run(
    `INSERT INTO user_plans (user_id, plan_until, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       plan_until = excluded.plan_until,
       updated_at = excluded.updated_at`,
    [userId, until, now.toISOString()],
  )
  return { ok: true, value: { user_id: userId, until } }
}

/** Apagarlo no borra la fila: solo vacía el vencimiento. */
export const revokeUserPlan = (userId: string): boolean =>
  db().run(
    "UPDATE user_plans SET plan_until = '', updated_at = ? WHERE user_id = ?",
    [new Date().toISOString(), userId],
  ).changes > 0

export interface UserPlanRow {
  user_id: string
  handle: string
  display_name: string
  until: string
  active: boolean
}

/** Las cuentas con plan vigente o vencido, para el panel del admin. */
export function listUserPlans(now: Date = new Date()): UserPlanRow[] {
  const today = day(now)
  return db()
    .query<
      {
        user_id: string
        handle: string
        display_name: string
        until: string
      },
      []
    >(
      `SELECT p.user_id AS user_id, u.handle AS handle,
              u.display_name AS display_name, p.plan_until AS until
         FROM user_plans p JOIN users u ON u.id = p.user_id
        WHERE p.plan_until != ''
        ORDER BY p.plan_until DESC, u.handle`,
    )
    .all()
    .map((row) => ({ ...row, active: row.until >= today }))
}
