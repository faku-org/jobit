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
 * destacado, de un servicio (`payment_orders`) o de una oferta de empleo
 * (`offer_orders`, #399): qué se compró, por cuántos días, por cuánto y en qué moneda,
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

/** Qué se destaca. */
export type OrderItem =
  | { item_kind: 'boost'; service_id: string }
  | { item_kind: 'offer'; offer_id: string; company_id: string }

export type PaymentOrder = OrderItem & {
  id: string
  provider: ProviderId
  /** El id en la pasarela; null hasta que el checkout se crea. */
  external_id: string | null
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
  service_id?: string
  offer_id?: string
  company_id?: string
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
  ...(row.offer_id === undefined
    ? { item_kind: 'boost', service_id: row.service_id ?? '' }
    : {
        item_kind: 'offer',
        offer_id: row.offer_id,
        company_id: row.company_id ?? '',
      }),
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

const COLUMNS = `id, provider, external_id, item_kind, days,
  amount_value, currency, rate_pair, rate_value, rate_day,
  provider_country, customer_country, regime, tax_rate, status, day`

const TABLES = [
  { table: 'payment_orders', item: 'service_id' },
  { table: 'offer_orders', item: 'offer_id, company_id' },
] as const

export type CreateOrderInput = (
  | { service_id: string }
  | { offer_id: string; company_id: string }
) & {
  provider: ProviderId
  days: number
  amount: Amount
  jurisdiction: Jurisdiction
}

export function createOrder(
  input: CreateOrderInput,
  now: Date = new Date(),
): PaymentOrder {
  const item: OrderItem =
    'offer_id' in input
      ? {
          item_kind: 'offer',
          offer_id: input.offer_id,
          company_id: input.company_id,
        }
      : { item_kind: 'boost', service_id: input.service_id }
  const order: PaymentOrder = {
    ...item,
    id: crypto.randomUUID(),
    provider: input.provider,
    external_id: null,
    days: input.days,
    amount: input.amount,
    jurisdiction: input.jurisdiction,
    status: 'pending',
    day: now.toISOString().slice(0, 10),
  }
  const owner =
    item.item_kind === 'offer'
      ? [item.offer_id, item.company_id]
      : [item.service_id]
  const table = TABLES[item.item_kind === 'offer' ? 1 : 0]
  db().run(
    `INSERT INTO ${table.table} (${table.item}, ${COLUMNS})
     VALUES (${owner.map(() => '?').join(', ')}, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ...owner,
      order.id,
      order.provider,
      order.external_id,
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

/** Cambia la orden en la tabla donde esté: los ids son UUID, no se cruzan. */
const change = (set: string, params: string[]): boolean =>
  TABLES.some(
    ({ table }) => db().run(`UPDATE ${table} SET ${set}`, params).changes > 0,
  )

const find = (where: string, params: string[]): PaymentOrder | null => {
  for (const { table, item } of TABLES) {
    const row = db()
      .query<OrderRow, string[]>(
        `SELECT ${item}, ${COLUMNS} FROM ${table} WHERE ${where}`,
      )
      .get(...params)
    if (row) return hydrate(row)
  }
  return null
}

export const attachExternalId = (id: string, externalId: string): boolean =>
  change('external_id = ? WHERE id = ?', [externalId, id])

export const getById = (id: string): PaymentOrder | null => find('id = ?', [id])

export const getByExternalId = (
  provider: ProviderId,
  externalId: string,
): PaymentOrder | null =>
  find('provider = ? AND external_id = ?', [provider, externalId])

/**
 * La transición que otorga el destacado. Solo gana la primera: el webhook
 * puede llegar N veces y el destacado se otorga una.
 */
export const markPaidIfPending = (id: string): boolean =>
  change("status = 'paid' WHERE id = ? AND status = 'pending'", [id])

export const markFailedIfPending = (id: string): boolean =>
  change("status = 'failed' WHERE id = ? AND status = 'pending'", [id])

/** Un reembolso no revoca el destacado en v1 (ver payments-routes.ts). */
export const markRefundedIfPaid = (id: string): boolean =>
  change("status = 'refunded' WHERE id = ? AND status = 'paid'", [id])

/** La \`Order\` que ve el proveedor: sin estado ni quién paga, como en payments.ts. */
export const toOrder = (stored: PaymentOrder): Order => ({
  id: stored.id,
  item:
    stored.item_kind === 'offer'
      ? { kind: 'offer', offer_id: stored.offer_id, days: stored.days }
      : { kind: 'boost', service_id: stored.service_id, days: stored.days },
  amount: stored.amount,
  jurisdiction: stored.jurisdiction,
  day: stored.day,
})
