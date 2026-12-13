import { Elysia, t } from 'elysia'
import { SESSION_COOKIE, sessionValid } from '../auth.ts'
import { verifyCfAccess } from '../cf-access.ts'
import { MAX_GRANT_DAYS, grantPlan, listPlans, revokePlan } from './plan.ts'

/**
 * El plan de IA desde el panel del admin. Hasta que exista el cobro lo otorga
 * una persona, igual que los destacados. Mismas puertas que `admin.ts`: sin
 * sesión de una cuenta activa del panel es 401.
 */
const tokenOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

export const aiAdmin = new Elysia({ prefix: '/api/admin/ai' })
  /** Access va antes de la sesión, igual que en `admin.ts`: sin JWT válido
   * de la aplicación, 403 genérico aunque la sesión sea buena. */
  .onBeforeHandle(async ({ request, status }) => {
    const access = await verifyCfAccess(request)
    if (!access.ok) return status(403, { error: 'acceso restringido' })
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
