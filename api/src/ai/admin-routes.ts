import { Elysia, t } from 'elysia'
import { SESSION_COOKIE, adminEnabled, sessionValid } from '../auth.ts'
import { MAX_GRANT_DAYS, grantPlan, listPlans, revokePlan } from './plan.ts'

/**
 * El plan de IA desde el panel del admin. Hasta que exista el cobro lo otorga
 * una persona, igual que los destacados. Mismas puertas que `admin.ts`: sin
 * credencial en el entorno el panel no existe (404) y sin sesión es 401.
 */
const tokenOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

export const aiAdmin = new Elysia({ prefix: '/api/admin/ai' })
  .guard({
    beforeHandle({ status }) {
      if (!adminEnabled()) return status(404, { error: 'no encontrado' })
    },
  })
  .guard({
    beforeHandle({ cookie, status }) {
      if (!sessionValid(tokenOf(cookie[SESSION_COOKIE]?.value))) {
        return status(401, { error: 'sesión vencida' })
      }
    },
  })
  .get('/plans', () => ({ plans: listPlans(), max_days: MAX_GRANT_DAYS }))
  .post(
    '/companies/:id/plan',
    ({ body, params, status }) => {
      const granted = grantPlan(params.id, body.days)
      if (granted.ok) return granted.value
      return granted.error === 'esa empresa no existe'
        ? status(404, { error: granted.error })
        : status(422, { error: granted.error })
    },
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
      body: t.Object({
        days: t.Integer({ minimum: 1, maximum: MAX_GRANT_DAYS }),
      }),
    },
  )
  .delete(
    '/companies/:id/plan',
    ({ params, status }) =>
      revokePlan(params.id)
        ? { status: 'ok' }
        : status(404, { error: 'esa empresa no tiene plan de IA' }),
    { params: t.Object({ id: t.String({ maxLength: 64 }) }) },
  )
