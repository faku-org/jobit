import { timingSafeEqual } from 'node:crypto'
import type {
  Amount,
  CheckoutSession,
  Jurisdiction,
  Order,
  PaymentEvent,
  PaymentProvider,
  Payout,
} from '../payments.ts'
import type { Result } from '../types.ts'

/**
 * dLocal Go, primer `PaymentProvider` real (#33). Sandbox-ready y apagado por
 * defecto: el registro en el proceso solo ocurre con credenciales, precio y
 * URL pública configurados (ver payments-routes.ts). En vivo sigue apagado
 * hasta resolver CFE y Formulario 5000 (docs/destacados-y-apoyo.md).
 *
 * Contrato con la API (docs.dlocalgo.com, Integration API):
 *
 * - `POST /v1/payments` con `Authorization: Bearer <apiKey>:<secretKey>`,
 *   `amount`/`currency`/`country`/`order_id`/`notification_url`/`success_url`/
 *   `description`. La respuesta trae `id` y `redirect_url` (hosted checkout).
 * - La notificación solo trae el id del pago (`{"payment_id": "..."}`): hay
 *   que hacer `GET /v1/payments/:id` y leer el estado de ahí, nunca del cuerpo.
 * - La firma es `HMAC-SHA256(apiKey + cuerpoCrudo)` con la clave secreta, y
 *   llega en `Authorization: V2-HMAC-SHA256, Signature: <hex>`.
 * - Estados del pago: `PENDING`, `PAID`, `REJECTED`, `CANCELLED`, `EXPIRED`.
 *   Ojo: **no hay estado `REFUNDED` en el objeto pago**; los reembolsos son
 *   objetos aparte en dLocal. Acá `REFUNDED` se mapea igual, defensivo, por si
 *   el objeto recuperado alguna vez lo trae, y documentado como desvío.
 * - `amount`/`currency` del pago recuperado son los pedidos al crearlo
 *   ("as requested"): si la moneda pedida no matchea el país del pagador,
 *   dLocal convierte al cobrar, pero lo que vuelve sigue siendo lo pedido.
 *   Por eso el evento lleva la moneda de la orden y nunca una convertida.
 * - El split nativo existe vía `split_code` + collaborations (un colaborador
 *   cobra en nombre de un vendedor). Eso justifica `nativeSplit: true` a nivel
 *   capacidad, pero una venta de destacado es de la plataforma misma: no hay
 *   vendedor que repartir, así que no se manda `split_code` y `splitPayout`
 *   devuelve el total a la plataforma sin llamar a la API.
 *
 * Los secretos nunca salen en un error: los mensajes son genéricos y el
 * `Authorization` no se incluye en ninguno.
 */

/** Países donde dLocal Go acepta pagadores (documentación de Create a payment:
 * tipos de documento por país AR BO BR CL CO CR EC GT ID KE MY MX NG PA PE PY UY,
 * más DO de la lista LATAM pedida para este proveedor). Estados Unidos y la UE
 * quedan afuera a propósito: ni el prestador ni el cliente de JobIt operan ahí. */
export const DLOCAL_COVERED_COUNTRIES = [
  'AR',
  'BO',
  'BR',
  'CL',
  'CO',
  'CR',
  'DO',
  'EC',
  'GT',
  'ID',
  'KE',
  'MX',
  'MY',
  'NG',
  'PA',
  'PE',
  'PY',
  'UY',
] as const

const COVERED = new Set<string>(DLOCAL_COVERED_COUNTRIES)

/** Error estable: el webhook lo reconoce para contestar 401 sin reintentar. */
export const DLOCAL_BAD_SIGNATURE = 'firma inválida'
/** Error estable: pago todavía no terminal; el webhook contesta 200 y espera.
 * `PENDING` no es `paid` ni `failed`: mapearlo a alguno inventaría un hecho. */
export const DLOCAL_PENDING = 'el pago sigue pendiente'

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>

export interface DlocalOptions {
  apiKey: string
  secretKey: string
  baseUrl?: string
  /** URL pública del sitio, sin barra final. De ahí salen notification_url y
   * success_url. Sin ella las notificaciones no llegan: es obligatoria para
   * registrar el proveedor (lo exige payments-routes.ts). */
  publicUrl: string
  /** Solo capacidad: hoy ninguna orden de destacado usa split (ver arriba). */
  splitCode?: string
  fetchFn?: FetchFn
}

export const DLOCAL_SANDBOX_BASE_URL = 'https://api-sbx.dlocalgo.com'

const trimSlash = (value: string): string => value.replace(/\/+$/, '')

interface DlocalPayment {
  id?: unknown
  amount?: unknown
  currency?: unknown
  status?: unknown
  order_id?: unknown
  redirect_url?: unknown
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** `PAID` pagó; `REJECTED`/`CANCELLED`/`EXPIRED` no. `PENDING` y cualquier
 * estado desconocido son error, no un evento: el que llama decide si reintentar. */
export const mapDlocalStatus = (
  status: unknown,
): Result<PaymentEvent['type']> => {
  switch (status) {
    case 'PAID':
      return { ok: true, value: 'paid' }
    case 'REJECTED':
    case 'CANCELLED':
    case 'EXPIRED':
      return { ok: true, value: 'failed' }
    case 'REFUNDED':
      return { ok: true, value: 'refunded' }
    case 'PENDING':
      return { ok: false, error: DLOCAL_PENDING }
    default:
      return {
        ok: false,
        error: `estado de pago desconocido: ${String(status)}`,
      }
  }
}

export function createDlocalProvider(opts: DlocalOptions): PaymentProvider {
  const baseUrl = trimSlash(opts.baseUrl ?? DLOCAL_SANDBOX_BASE_URL)
  const publicUrl = trimSlash(opts.publicUrl)
  const fetchFn: FetchFn = opts.fetchFn ?? ((url, init) => fetch(url, init))
  const auth = `Bearer ${opts.apiKey}:${opts.secretKey}`

  const createCheckout = async (
    order: Order,
  ): Promise<Result<CheckoutSession>> => {
    let response: Response
    try {
      response = await fetchFn(`${baseUrl}/v1/payments`, {
        method: 'POST',
        headers: { Authorization: auth, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: order.amount.value,
          currency: order.amount.currency,
          country: order.jurisdiction.customer_country,
          order_id: order.id,
          description: `Destacado JobIt: ${order.item.days} días`,
          notification_url: `${publicUrl}/api/webhooks/dlocalgo`,
          /* La empresa vuelve a su panel; quien publica un servicio, al inicio. */
          success_url:
            order.item.kind === 'offer'
              ? `${publicUrl}/empresas/entrar`
              : `${publicUrl}/`,
          // Sin split_code a propósito: la venta es de la plataforma (ver arriba).
        }),
      })
    } catch {
      return { ok: false, error: 'no se pudo contactar a dLocal Go' }
    }

    if (!response.ok)
      return { ok: false, error: `dLocal Go respondió ${response.status}` }

    const body: unknown = await response.json().catch(() => null)
    if (!isRecord(body) || typeof body.id !== 'string' || body.id === '')
      return { ok: false, error: 'dLocal Go no devolvió el id del pago' }
    if (typeof body.redirect_url !== 'string' || body.redirect_url === '')
      return { ok: false, error: 'dLocal Go no devolvió la URL de pago' }

    return {
      ok: true,
      value: {
        ref: { provider: 'dlocalgo', external_id: body.id },
        url: body.redirect_url,
      },
    }
  }

  const verifyWebhook = async (req: Request): Promise<Result<PaymentEvent>> => {
    const rawBody = await req.text()
    const header = req.headers.get('authorization') ?? ''
    const signature = /signature:\s*([0-9a-fA-F]+)/i.exec(header)?.[1] ?? ''
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(opts.secretKey),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    )
    const want = new Uint8Array(
      await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(opts.apiKey + rawBody),
      ),
    )
    const given = Buffer.from(signature.toLowerCase(), 'hex')
    if (given.length !== want.length || !timingSafeEqual(given, want))
      return { ok: false, error: DLOCAL_BAD_SIGNATURE }

    let parsed: unknown
    try {
      parsed = JSON.parse(rawBody)
    } catch {
      return { ok: false, error: 'el cuerpo de la notificación no es JSON' }
    }
    const paymentId = isRecord(parsed)
      ? typeof parsed.payment_id === 'string'
        ? parsed.payment_id
        : typeof parsed.id === 'string'
          ? parsed.id
          : ''
      : ''
    if (!paymentId)
      return { ok: false, error: 'la notificación no trae el id del pago' }

    let response: Response
    try {
      response = await fetchFn(
        `${baseUrl}/v1/payments/${encodeURIComponent(paymentId)}`,
        { method: 'GET', headers: { Authorization: auth } },
      )
    } catch {
      return { ok: false, error: 'no se pudo contactar a dLocal Go' }
    }
    if (!response.ok)
      return { ok: false, error: `dLocal Go respondió ${response.status}` }

    const payment = (await response
      .json()
      .catch(() => null)) as DlocalPayment | null
    if (!payment || typeof payment.id !== 'string')
      return { ok: false, error: 'dLocal Go no devolvió el pago' }

    const mapped = mapDlocalStatus(payment.status)
    if (!mapped.ok) return mapped

    // `amount`/`currency` son los pedidos al crear (ver encabezado): la moneda
    // del evento es la de la orden, nunca moneda/pago convertido.
    const currency =
      payment.currency === 'UYU' || payment.currency === 'USD'
        ? payment.currency
        : null
    if (
      currency === null ||
      typeof payment.amount !== 'number' ||
      !Number.isInteger(payment.amount)
    )
      return {
        ok: false,
        error: 'el pago recuperado no trae monto entero en UYU/USD',
      }

    const amount: Amount = { value: payment.amount, currency, rate: null }
    return {
      ok: true,
      value: {
        ref: { provider: 'dlocalgo', external_id: payment.id },
        order_id: typeof payment.order_id === 'string' ? payment.order_id : '',
        type: mapped.value,
        amount,
      },
    }
  }

  return {
    id: 'dlocalgo',
    nativeSplit: true,
    supports: (jurisdiction: Jurisdiction) =>
      COVERED.has(jurisdiction.provider_country) &&
      COVERED.has(jurisdiction.customer_country),
    createCheckout,
    /**
     * Plataforma-vendedora: el total queda en la plataforma y no hay llamada
     * de payout por orden (la liquidación es saldo/settlement de dLocal). El
     * `external_id` es el id de la orden, provisorio y local: cuando exista
     * liquidación por orden, este ref es el que hay que reemplazar.
     */
    async splitPayout(order: Order): Promise<Result<Payout>> {
      return {
        ok: true,
        value: {
          ref: { provider: 'dlocalgo', external_id: order.id },
          amount: order.amount,
        },
      }
    },
    verifyWebhook,
  }
}
