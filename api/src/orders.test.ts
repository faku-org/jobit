import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'

const { closeDb } = await import('./db.ts')
const orders = await import('./orders.ts')
const services = await import('./services.ts')
const users = await import('./users.ts')

let serviceId = ''

beforeEach(async () => {
  closeDb()
  const created = await users.create({
    handle: 'juana',
    display_name: 'Juana Pérez',
    password: 'una clave larga',
  })
  if (!created.ok) throw new Error(created.error)
  const service = services.create(created.value.user.id, {
    title: 'Electricista',
    category: 'oficios',
  } as Parameters<typeof services.create>[1])
  if (!service.ok) throw new Error(service.error)
  serviceId = service.value.id
})

const create = () =>
  orders.createOrder({
    provider: 'dlocalgo',
    service_id: serviceId,
    days: 7,
    amount: { value: 700, currency: 'UYU', rate: null },
    jurisdiction: {
      provider_country: 'UY',
      customer_country: 'AR',
      regime: 'iva-basico',
      tax_rate: 0.22,
    },
  })

describe('órdenes de pago', () => {
  test('se crea pendiente, con la jurisdicción y el monto en su moneda', () => {
    const order = create()
    expect(order.status).toBe('pending')
    expect(order.external_id).toBeNull()
    expect(orders.getById(order.id)).toEqual(order)
    expect(orders.toOrder(order)).toEqual({
      id: order.id,
      item: { kind: 'boost', service_id: serviceId, days: 7 },
      amount: { value: 700, currency: 'UYU', rate: null },
      jurisdiction: order.jurisdiction,
      day: order.day,
    })
  })

  test('el external_id se adjunta y se busca con su proveedor', () => {
    const order = create()
    expect(orders.attachExternalId(order.id, 'DP-1')).toBe(true)
    expect(orders.getByExternalId('dlocalgo', 'DP-1')?.id).toBe(order.id)
    expect(orders.getByExternalId('stripe', 'DP-1')).toBeNull()
    expect(orders.getByExternalId('dlocalgo', 'DP-otro')).toBeNull()
  })

  test('markPaidIfPending gana una sola vez: el webhook reintenta y no re-otorga', () => {
    const order = create()
    expect(orders.markPaidIfPending(order.id)).toBe(true)
    expect(orders.markPaidIfPending(order.id)).toBe(false)
    expect(orders.getById(order.id)?.status).toBe('paid')
  })

  test('fallido solo desde pendiente y reembolsado solo desde pagado', () => {
    const fallida = create()
    expect(orders.markFailedIfPending(fallida.id)).toBe(true)
    expect(orders.markPaidIfPending(fallida.id)).toBe(false)
    expect(orders.markRefundedIfPaid(fallida.id)).toBe(false)

    const pagada = create()
    expect(orders.markRefundedIfPaid(pagada.id)).toBe(false)
    orders.markPaidIfPending(pagada.id)
    expect(orders.markRefundedIfPaid(pagada.id)).toBe(true)
    expect(orders.getById(pagada.id)?.status).toBe('refunded')
  })
})
