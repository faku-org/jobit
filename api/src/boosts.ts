import { db } from './db.ts'
import type { Result } from './types.ts'

/**
 * Visibilidad destacada, de servicios y de ofertas de empleo. Publicar es gratis y va a seguir siéndolo: lo que
 * eventualmente se cobra es aparecer antes en la lista.
 *
 * Reglas que este archivo sostiene, y que los tests fijan:
 *
 * - Un destacado nunca va camuflado. `featured` viaja en la respuesta pública
 *   y la web lo dice con la palabra "Destacado" en la tarjeta y en la ficha.
 * - Pagar mueve a un servicio de grupo, no lo mejora dentro del grupo: el
 *   orden dentro de destacados y dentro de no destacados es el mismo de
 *   siempre. Un destacado malo no le gana a un buen servicio por pagar, solo
 *   aparece antes.
 * - Un destacado vence solo, por fecha. No hay trabajo en segundo plano que
 *   tenga que acordarse de apagarlo.
 *
 * Quién otorga: por ahora el admin, a mano. No hay cobro todavía; cuando lo
 * haya, el que otorga será un pago confirmado (ver payments.ts) y no cambia
 * nada de lo que hay acá.
 */
export const BOOST_KINDS = ['featured'] as const
export type BoostKind = (typeof BOOST_KINDS)[number]

/** Cuánto se puede otorgar de una vez y cuánto puede quedar acumulado. */
export const MAX_GRANT_DAYS = 90
export const MAX_TOTAL_DAYS = 365

const DAY_MS = 86_400_000

const day = (now: Date): string => now.toISOString().slice(0, 10)

const addDays = (from: string, days: number): string =>
  day(new Date(new Date(`${from}T00:00:00Z`).getTime() + days * DAY_MS))

/**
 * Los días son YYYY-MM-DD y se comparan como texto, igual que en el resto de
 * las tablas. `until` es inclusive: un destacado hasta el 10 se ve todo el 10.
 */
export const isBoosted = (
  boost: { boost_until: string; status: string },
  now: Date = new Date(),
): boolean => boost.status === 'published' && boost.boost_until >= day(now)

export interface Boost {
  service_id: string
  kind: BoostKind
  until: string
}

const TARGETS = {
  services: {
    missing: 'ese servicio no existe',
    capped: 'un servicio no puede estar destacado',
  },
  offers: {
    missing: 'esa oferta no existe',
    capped: 'una oferta no puede estar destacada',
  },
} as const

type Target = keyof typeof TARGETS

/**
 * Suma `days` días. Si ya hay uno vigente, se suma al final y no desde hoy:
 * quien extiende no pierde lo que le quedaba. Hoy cuenta como el primer día.
 */
function extend(
  table: Target,
  id: string,
  kind: BoostKind,
  days: number,
  now: Date,
): Result<string> {
  if (!Number.isInteger(days) || days < 1 || days > MAX_GRANT_DAYS) {
    return { ok: false, error: `los días van de 1 a ${MAX_GRANT_DAYS}` }
  }

  const current = db()
    .query<{ boost_until: string }, [string]>(
      `SELECT boost_until FROM ${table} WHERE id = ?`,
    )
    .get(id)
  if (!current) return { ok: false, error: TARGETS[table].missing }

  const today = day(now)
  const base =
    current.boost_until >= today ? current.boost_until : addDays(today, -1)
  const until = addDays(base, days)

  if (until > addDays(today, MAX_TOTAL_DAYS)) {
    return {
      ok: false,
      error: `${TARGETS[table].capped} más de ${MAX_TOTAL_DAYS} días`,
    }
  }

  db().run(`UPDATE ${table} SET boost_until = ?, boost_kind = ? WHERE id = ?`, [
    until,
    kind,
    id,
  ])
  return { ok: true, value: until }
}

export function grant(
  serviceId: string,
  kind: BoostKind,
  days: number,
  now: Date = new Date(),
): Result<Boost> {
  const extended = extend('services', serviceId, kind, days, now)
  return extended.ok
    ? {
        ok: true,
        value: { service_id: serviceId, kind, until: extended.value },
      }
    : extended
}

export function grantOffer(
  offerId: string,
  kind: BoostKind,
  days: number,
  now: Date = new Date(),
): Result<{ offer_id: string; kind: BoostKind; until: string }> {
  const extended = extend('offers', offerId, kind, days, now)
  return extended.ok
    ? { ok: true, value: { offer_id: offerId, kind, until: extended.value } }
    : extended
}

/** Apagarlo no deja rastro: sin fecha y sin clase es "no destacado". */
const clear = (table: Target, id: string): boolean =>
  db().run(
    `UPDATE ${table} SET boost_until = '', boost_kind = '' WHERE id = ?`,
    [id],
  ).changes > 0

export const revoke = (serviceId: string): boolean =>
  clear('services', serviceId)

export const revokeOffer = (offerId: string): boolean =>
  clear('offers', offerId)

/** Los vigentes ahora, para que el admin vea qué está sonando como destacado. */
export function active(now: Date = new Date()): Boost[] {
  return db()
    .query<{ service_id: string; kind: BoostKind; until: string }, [string]>(
      `SELECT id AS service_id, boost_kind AS kind, boost_until AS until
         FROM services
        WHERE status = 'published' AND boost_until >= ?
        ORDER BY boost_until, id`,
    )
    .all(day(now))
}
