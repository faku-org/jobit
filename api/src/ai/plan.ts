import * as companies from '../companies.ts'
import type { Result } from '../types.ts'
import { aiDb } from './schema.ts'

/**
 * El plan de IA de una empresa: una fecha de vencimiento, igual que los
 * destacados (boosts.ts). Las herramientas cuestan por token y por minuto de
 * voz, así que van detrás de un plan y no en el panel gratuito.
 *
 * - Hasta que exista el cobro (`PaymentProvider`, payments.ts) lo otorga el
 *   admin a mano. Cuando haya cobro, lo que otorga es un pago confirmado y nada
 *   de lo que hay acá cambia.
 * - Vence solo, por fecha: no hay trabajo en segundo plano que se tenga que
 *   acordar de apagarlo. `until` es inclusive.
 * - Extender suma al final del plan vigente, no desde hoy.
 */
export const MAX_GRANT_DAYS = 90
export const MAX_TOTAL_DAYS = 365

const DAY_MS = 86_400_000

const day = (now: Date): string => now.toISOString().slice(0, 10)

const addDays = (from: string, days: number): string =>
  day(new Date(new Date(`${from}T00:00:00Z`).getTime() + days * DAY_MS))

export function planUntil(companyId: string): string {
  return (
    aiDb()
      .query<{ plan_until: string }, [string]>(
        'SELECT plan_until FROM company_ai WHERE company_id = ?',
      )
      .get(companyId)?.plan_until ?? ''
  )
}

export const planActive = (
  companyId: string,
  now: Date = new Date(),
): boolean => {
  const until = planUntil(companyId)
  return until !== '' && until >= day(now)
}

export interface Plan {
  company_id: string
  until: string
}

export function grantPlan(
  companyId: string,
  days: number,
  now: Date = new Date(),
): Result<Plan> {
  if (!Number.isInteger(days) || days < 1 || days > MAX_GRANT_DAYS) {
    return { ok: false, error: `los días van de 1 a ${MAX_GRANT_DAYS}` }
  }
  if (!companies.byId(companyId)) {
    return { ok: false, error: 'esa empresa no existe' }
  }

  const today = day(now)
  const current = planUntil(companyId)
  const base = current >= today ? current : addDays(today, -1)
  const until = addDays(base, days)

  if (until > addDays(today, MAX_TOTAL_DAYS)) {
    return {
      ok: false,
      error: `un plan no puede pasar de ${MAX_TOTAL_DAYS} días acumulados`,
    }
  }

  aiDb().run(
    `INSERT INTO company_ai (company_id, plan_until, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(company_id) DO UPDATE SET
       plan_until = excluded.plan_until,
       updated_at = excluded.updated_at`,
    [companyId, until, now.toISOString()],
  )
  return { ok: true, value: { company_id: companyId, until } }
}

/** Apagarlo no toca las claves propias: solo vacía el vencimiento. */
export const revokePlan = (companyId: string): boolean =>
  aiDb().run(
    "UPDATE company_ai SET plan_until = '', updated_at = ? WHERE company_id = ?",
    [new Date().toISOString(), companyId],
  ).changes > 0

export interface PlanRow {
  company_id: string
  name: string
  until: string
  active: boolean
}

/** Las empresas con plan vigente o vencido, para el panel del admin. */
export function listPlans(now: Date = new Date()): PlanRow[] {
  const today = day(now)
  return aiDb()
    .query<{ company_id: string; name: string; until: string }, []>(
      `SELECT a.company_id AS company_id, c.name AS name, a.plan_until AS until
         FROM company_ai a JOIN companies c ON c.id = a.company_id
        WHERE a.plan_until != ''
        ORDER BY a.plan_until DESC, c.name`,
    )
    .all()
    .map((row) => ({ ...row, active: row.until >= today }))
}
