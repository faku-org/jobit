import { db } from './db.ts'
import type {
  Amount,
  Jurisdiction,
  Order,
  PaymentCurrency,
  ProviderId,
} from './payments.ts'
/**
 *Persistencia de órdenes de pago (#33). Una fila por intento de cobro del
 * destacado: qué se compró (`service_id`, días), por cuánto y en qué moneda,
 * y la jurisdicción completa al momento de la operación. Nada de quién paga:
 * eso lo sabe la pasarela.
 *
 * El estado lo mueve el webhook y solo hacia adelante desde `pending`:
 * `markPaidIfPending` gana una sola vez, y recién ahí se otorga el destacado.
 * dLocal reintenta la notificación por hasta 30 días, así que la idempotencia
 * vive acá y no en "que no llegue dos veces".
 */
export const ORDER_STATUSES = ['pending', 'paid', 'failed', 'refunded'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface PaymentOrder {
  id: string
  provider: ProviderId
  /** El id en la pasarela; null hasta que el checkout se crea. */
  external_id: string | null
  service_id: string
  item_kind: 'boost'
  days: number
  amount: Amount
  jurisdiction: Jurisdiction
  status: OrderStatus
  /** El día, nunca la hora. */
  day: string
}

interface OrderRow {
  id: string
  provider: ProviderId
  external_id: string | null
  service_id: string
  item_kind: string
  days: number
  amount_value: number
  currency: PaymentCurrency
  rate_pair: string | null
  rate_value: number | null
  rate_day: string | null
  provider_country: string
  customer_country: string
  regime: string
  tax_rate: number
  status: OrderStatus
  day: string
}

const hydrate = (row: OrderRow): PaymentOrder => ({
  id: row.id,
  provider: row.provider,
  external_id: row.external_id,
  service_id: row.service_id,
  item_kind: 'boost',
  days: row.days,
  amount: {
    value: row.amount_value,
    currency: row.currency,
    rate:
      row.rate_pair === null || row.rate_value === null || row.rate_day === null
        ? null
        : {
            pair: row.rate_pair as 'USD/UYU',
            rate: row.rate_value,
            day: row.rate_day,
          },
  },
  jurisdiction: {
    provider_country: row.provider_country,
    customer_country: row.customer_country,
    regime: row.regime,
    tax_rate: row.tax_rate,
  },
  status: row.status,
  day: row.day,
})

const COLUMNS = `id, provider, external_id, service_id, item_kind, days,
  amount_value, currency, rate_pair, rate_value, rate_day,
  provider_country, customer_country, regime, tax_rate, status, day`

export interface CreateOrderInput {
  provider: ProviderId
  service_id: string
  days: number
  amount: Amount
  jurisdiction: Jurisdiction
}

export function createOrder(
  input: CreateOrderInput,
  now: Date = new Date(),
): PaymentOrder {
  const order: PaymentOrder = {
    id: crypto.randomUUID(),
    provider: input.provider,
    external_id: null,
    service_id: input.service_id,
    item_kind: 'boost',
    days: input.days,
    amount: input.amount,
    jurisdiction: input.jurisdiction,
    status: 'pending',
    day: now.toISOString().slice(0, 10),
  }
  db().run(
    `INSERT INTO payment_orders (${COLUMNS})
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.provider,
      order.external_id,
      order.service_id,
      order.item_kind,
      order.days,
      order.amount.value,
      order.amount.currency,
      order.amount.rate?.pair ?? null,
      order.amount.rate?.rate ?? null,
      order.amount.rate?.day ?? null,
      order.jurisdiction.provider_country,
      order.jurisdiction.customer_country,
      order.jurisdiction.regime,
      order.jurisdiction.tax_rate,
      order.status,
      order.day,
    ],
  )
  return order
}

export const attachExternalId = (id: string, externalId: string): boolean =>
  db().run('UPDATE payment_orders SET external_id = ? WHERE id = ?', [
    externalId,
    id,
  ]).changes > 0

export const getById = (id: string): PaymentOrder | null => {
  const row = db()
    .query<OrderRow, [string]>(
      `SELECT ${COLUMNS} FROM payment_orders WHERE id = ?`,
    )
    .get(id)
  return row ? hydrate(row) : null
}

export const getByExternalId = (
  provider: ProviderId,
  externalId: string,
): PaymentOrder | null => {
  const row = db()
    .query<OrderRow, [ProviderId, string]>(
      `SELECT ${COLUMNS} FROM payment_orders WHERE provider = ? AND external_id = ?`,
    )
    .get(provider, externalId)
  return row ? hydrate(row) : null
}

/**
 * La transición que otorga el destacado. Solo gana la primera: el webhook
 * puede llegar N veces y el destacado se otorga una.
 */
export const markPaidIfPending = (id: string): boolean =>
  db().run(
    "UPDATE payment_orders SET status = 'paid' WHERE id = ? AND status = 'pending'",
    [id],
  ).changes > 0

export const markFailedIfPending = (id: string): boolean =>
  db().run(
    "UPDATE payment_orders SET status = 'failed' WHERE id = ? AND status = 'pending'",
    [id],
  ).changes > 0

/** Un reembolso no revoca el destacado en v1 (ver payments-routes.ts). */
export const markRefundedIfPaid = (id: string): boolean =>
  db().run(
    "UPDATE payment_orders SET status = 'refunded' WHERE id = ? AND status = 'paid'",
    [id],
  ).changes > 0

/** La `Order` que ve el proveedor: sin estado ni quién paga, como en payments.ts. */
export const toOrder = (stored: PaymentOrder): Order => ({
  id: stored.id,
  item: { kind: 'boost', service_id: stored.service_id, days: stored.days },
  amount: stored.amount,
  jurisdiction: stored.jurisdiction,
  day: stored.day,
})
