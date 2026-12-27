import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
const SECRET = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.JOBIT_SECRET_KEY = SECRET

const { closeDb } = await import('./db.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const { seedAdmin } = await import('./test/admin.ts')
const users = await import('./users.ts')
const plans = await import('./user-plan.ts')

const NOW = new Date('2026-12-20T12:00:00Z')

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = SECRET
  delete process.env.JOBIT_SECRET_KEY_FILE
})

async function createUser(
  handle: string,
): Promise<{ id: string; cookie: string }> {
  const response = await app.handle(
    new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        handle,
        display_name: handle,
        password: 'una-clave-larga',
        accept_terms: true,
      }),
    }),
  )
  const body = (await response.json()) as { user: { id: string } }
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[]
  }
  const raw =
    headers.getSetCookie?.()[0] ?? response.headers.get('set-cookie') ?? ''
  const cookie = raw.split(';')[0] ?? ''
  return { id: body.user.id, cookie }
}

describe('plan premium de una cuenta de usuario', () => {
  test('otorgar suma días desde hoy, extender suma al final y vence por fecha', async () => {
    const user = await users.create({
      handle: 'faku',
      display_name: 'Facu',
      password: 'una-clave-larga',
    })
    if (!user.ok) throw new Error(user.error)
    const id = user.value.user.id

    expect(plans.userPlanUntil(id)).toBe('')
    expect(plans.userPlanActive(id, NOW)).toBe(false)

    const first = plans.grantUserPlan(id, 10, NOW)
    expect(first).toEqual({
      ok: true,
      value: { user_id: id, until: '2026-12-29' },
    })
    expect(plans.userPlanActive(id, new Date('2026-12-29T23:59:59Z'))).toBe(
      true,
    )
    expect(plans.userPlanActive(id, new Date('2026-12-30T00:00:00Z'))).toBe(
      false,
    )

    const extended = plans.grantUserPlan(id, 5, NOW)
    expect(extended).toEqual({
      ok: true,
      value: { user_id: id, until: '2027-01-03' },
    })
  })

  test('rechaza días fuera de rango y cuentas inexistentes', async () => {
    const user = await users.create({
      handle: 'otro',
      display_name: 'Otro',
      password: 'una-clave-larga',
    })
    if (!user.ok) throw new Error(user.error)
    const id = user.value.user.id

    expect(plans.grantUserPlan(id, 0, NOW).ok).toBe(false)
    expect(plans.grantUserPlan(id, 91, NOW).ok).toBe(false)
    expect(plans.grantUserPlan('no-existe', 5, NOW)).toEqual({
      ok: false,
      error: 'esa cuenta no existe',
    })
    expect(plans.grantUserPlan(id, 365, NOW).ok).toBe(false)
  })

  test('revocar vacía el vencimiento y la lista marca vigentes y vencidos', async () => {
    const a = await users.create({
      handle: 'activa',
      display_name: 'Activa',
      password: 'una-clave-larga',
    })
    const b = await users.create({
      handle: 'vieja',
      display_name: 'Vieja',
      password: 'una-clave-larga',
    })
    if (!a.ok || !b.ok) throw new Error('sin cuenta')

    plans.grantUserPlan(a.value.user.id, 10, NOW)
    plans.grantUserPlan(b.value.user.id, 2, NOW)

    const later = new Date('2026-12-25T00:00:00Z')
    const rows = plans.listUserPlans(later)
    expect(rows).toHaveLength(2)
    expect(rows.find((row) => row.handle === 'activa')?.active).toBe(true)
    expect(rows.find((row) => row.handle === 'vieja')?.active).toBe(false)

    expect(plans.revokeUserPlan(a.value.user.id)).toBe(true)
    expect(plans.userPlanActive(a.value.user.id, NOW)).toBe(false)
    expect(plans.userPlanUntil(a.value.user.id)).toBe('')
    expect(plans.listUserPlans(NOW).map((row) => row.handle)).toEqual(['vieja'])
  })
})

describe('rutas del admin para el plan premium de usuarios', () => {
  test('sin sesión de admin es 401 y la sesión de usuario no sirve', async () => {
    const user = await createUser('faku')
    const anonymous = await app.handle(
      new Request('http://localhost/api/admin/user-plans'),
    )
    expect(anonymous.status).toBe(401)

    const withUserCookie = await app.handle(
      new Request('http://localhost/api/admin/user-plans', {
        headers: { cookie: user.cookie },
      }),
    )
    expect(withUserCookie.status).toBe(401)

    const grant = await app.handle(
      new Request('http://localhost/api/admin/users/faku/plan', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          cookie: user.cookie,
        },
        body: JSON.stringify({ days: 10 }),
      }),
    )
    expect(grant.status).toBe(401)
    expect(plans.userPlanActive(user.id)).toBe(false)
  })

  test('el admin otorga, lista y revoca por handle o por id', async () => {
    const user = await createUser('faku')
    const admin = seedAdmin()
    const headers = {
      'content-type': 'application/json',
      cookie: admin.cookie,
    }

    const empty = await app.handle(
      new Request('http://localhost/api/admin/user-plans', {
        headers: { cookie: admin.cookie },
      }),
    )
    expect(empty.status).toBe(200)
    expect(await empty.json()).toEqual({ plans: [], max_days: 90 })

    const granted = await app.handle(
      new Request('http://localhost/api/admin/users/faku/plan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ days: 10 }),
      }),
    )
    expect(granted.status).toBe(200)
    const body = (await granted.json()) as {
      user_id: string
      until: string
    }
    expect(body.user_id).toBe(user.id)
    expect(plans.userPlanActive(user.id)).toBe(true)

    const listed = await app.handle(
      new Request('http://localhost/api/admin/user-plans', {
        headers: { cookie: admin.cookie },
      }),
    )
    const report = (await listed.json()) as {
      plans: { handle: string; active: boolean }[]
    }
    expect(report.plans).toHaveLength(1)
    expect(report.plans[0]?.handle).toBe('faku')
    expect(report.plans[0]?.active).toBe(true)

    const revoked = await app.handle(
      new Request(`http://localhost/api/admin/users/${user.id}/plan`, {
        method: 'DELETE',
        headers: { cookie: admin.cookie },
      }),
    )
    expect(revoked.status).toBe(200)
    expect(plans.userPlanActive(user.id)).toBe(false)

    const missing = await app.handle(
      new Request('http://localhost/api/admin/users/nadie/plan', {
        method: 'POST',
        headers,
        body: JSON.stringify({ days: 10 }),
      }),
    )
    expect(missing.status).toBe(404)
  })
})
