import { createHmac } from 'node:crypto'
import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { EMPTY_RANKING } from './rank.ts'

process.env.DB_FILE = ':memory:'
process.env.DLOCALGO_API_KEY = 'api-key'
process.env.DLOCALGO_SECRET_KEY = 'secret-key'
process.env.PAYMENTS_PUBLIC_URL = 'https://jobit.example'
process.env.BOOST_PRICE_PER_DAY_UYU = '100'

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const accounts = await import('./company-accounts.ts')
const companies = await import('./companies.ts')
const offers = await import('./offers.ts')
const orders = await import('./orders.ts')
const { filterJobs } = await import('./filter.ts')

const realFetch = globalThis.fetch

beforeEach(() => {
  closeDb()
  resetLimits()
  globalThis.fetch = (async (url: string | URL | Request) => {
    const paid = String(url).endsWith('/v1/payments/DP-9')
    return Response.json(
      paid
        ? { id: 'DP-9', amount: 700, currency: 'UYU', status: 'PAID' }
        : { id: 'DP-9', redirect_url: 'https://checkout.example/pagar' },
    )
  }) as typeof fetch
})

afterAll(() => {
  globalThis.fetch = realFetch
  delete process.env.DLOCALGO_API_KEY
  delete process.env.DLOCALGO_SECRET_KEY
  delete process.env.PAYMENTS_PUBLIC_URL
  delete process.env.BOOST_PRICE_PER_DAY_UYU
})

/** Una empresa aprobada con sesión y, si se pide, una oferta publicada. */
function company(name: string) {
  const created = companies.create({ name })
  if (!created.ok) throw new Error(created.error)
  db().run("UPDATE companies SET status = 'approved' WHERE id = ?", [
    created.value.id,
  ])
  const session = accounts.createSession(created.value.id)
  return { id: created.value.id, cookie: `jobit_company=${session.token}` }
}

function offer(companyId: string, title: string) {
  const created = offers.create({
    company_id: companyId,
    title,
    status: 'published',
  })
  if (!created.ok) throw new Error(created.error)
  return created.value.id
}

const checkout = (id: string, cookie: string) =>
  app.handle(
    new Request(`http://localhost/api/empresas/offers/${id}/boost/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ days: 7 }),
    }),
  )

const pay = () => {
  const body = '{"payment_id":"DP-9"}'
  const signature = createHmac('sha256', 'secret-key')
    .update('api-key' + body)
    .digest('hex')
  return app.handle(
    new Request('http://localhost/api/webhooks/dlocalgo', {
      method: 'POST',
      headers: { Authorization: `V2-HMAC-SHA256, Signature: ${signature}` },
      body,
    }),
  )
}

describe('destacado de una oferta de empleo', () => {
  test('solo su empresa puede pagarlo, y el webhook lo otorga una vez', async () => {
    const owner = company('Panadería Sol')
    const id = offer(owner.id, 'Cajera')

    expect((await checkout(id, '')).status).toBe(401)
    expect((await checkout(id, company('Otra').cookie)).status).toBe(404)

    const response = await checkout(id, owner.cookie)
    expect(response.status).toBe(200)
    const { order_id } = (await response.json()) as { order_id: string }
    expect(orders.getById(order_id)).toMatchObject({
      item_kind: 'offer',
      offer_id: id,
      status: 'pending',
    })
    expect(offers.byId(id)?.featured).toBe(false)

    expect((await pay()).status).toBe(200)
    const until = offers.byId(id)?.boost_until
    expect(offers.byId(id)?.featured).toBe(true)
    expect((await pay()).status).toBe(200)
    expect(offers.byId(id)?.boost_until).toBe(until ?? '')

    /* Editar la oferta no borra lo pagado. */
    offers.update(id, { title: 'Cajera de tarde' })
    expect(offers.byId(id)?.boost_until).toBe(until ?? '')
  })

  test('un borrador no se cobra', async () => {
    const owner = company('Panadería Sol')
    const id = offer(owner.id, 'Cajera')
    offers.update(id, { status: 'draft' })
    expect((await checkout(id, owner.cookie)).status).toBe(422)
  })

  test('una oferta cerrada no se cobra', async () => {
    const owner = company('Panadería Sol')
    const id = offer(owner.id, 'Cajera')
    offers.update(id, { closes_at: '2020-01-01' })
    expect((await checkout(id, owner.cookie)).status).toBe(422)
  })

  test('la destacada sale primero en el tablero', async () => {
    const owner = company('Panadería Sol')
    const first = offer(owner.id, 'Cajera')
    offer(owner.id, 'Repartidor')
    await checkout(first, owner.cookie)
    await pay()

    const jobs = [...offers.publishedJobs()].sort((a, b) =>
      a.id === first ? 1 : b.id === first ? -1 : 0,
    )
    const [top] = filterJobs(jobs, { limit: 10, offset: 0 } as Parameters<
      typeof filterJobs
    >[1]).jobs
    expect(top).toMatchObject({ id: first, featured: true })
  })
})

test('una destacada solo se promueve a quien encaja; sin perfil, a todos', () => {
  const base = {
    department: 'Montevideo',
    remote: null,
    level: null,
    job_type: null,
  }
  const jobs = [
    { ...base, id: 'a', category: 'ventas' },
    { ...base, id: 'b', category: 'gastronomia', featured: true },
  ] as unknown as Parameters<typeof filterJobs>[0]
  const run = (categories?: string[]) =>
    filterJobs(jobs, {
      limit: 10,
      offset: 0,
      audience: categories && { ...EMPTY_RANKING, categories },
    }).jobs.map((job) => [job.id, job.featured ?? false])

  expect(run()).toEqual([
    ['b', true],
    ['a', false],
  ])
  expect(run(['gastronomia'])).toEqual([
    ['b', true],
    ['a', false],
  ])
  expect(run(['ventas'])).toEqual([
    ['a', false],
    ['b', false],
  ])
})
