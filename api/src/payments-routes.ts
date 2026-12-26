import { Elysia, t } from 'elysia'
import * as boosts from './boosts.ts'
import * as orders from './orders.ts'
import { payments, type Jurisdiction } from './payments.ts'
import {
  DLOCAL_BAD_SIGNATURE,
  DLOCAL_PENDING,
  DLOCAL_SANDBOX_BASE_URL,
  createDlocalProvider,
} from './payments/dlocal.ts'
import * as services from './services.ts'
import { type CookieJar, sessionToken } from './session.ts'
import * as users from './users.ts'

/**
 * Cobro del destacado (#33): checkout, webhook y precio público.
 *
 * Apagado por defecto. El proveedor solo se registra si están **todas** las
 * variables: `DLOCALGO_API_KEY`, `DLOCALGO_SECRET_KEY`, `PAYMENTS_PUBLIC_URL`
 * y `BOOST_PRICE_PER_DAY_UYU` (entero, unidad mayor). `DLOCALGO_BASE_URL`
 * default sandbox, `DLOCALGO_SPLIT_CODE` opcional y hoy sin uso (las ventas
 * de destacado son de la plataforma; ver payments/dlocal.ts).
 *
 * En vivo no se prende todavía: faltan CFE (DGI) y Formulario 5000 para
 * persona física, la decisión de precio y reescribir terminos.html antes del
 * primer cobro (docs/destacados-y-apoyo.md). Nada de esto se inventa acá.
 *
 * Defaults provisorios de jurisdicción hasta el CFE: prestador `UY`,
 * régimen `iva-basico` y tasa 0.22. El día que el CFE defina otro régimen,
 * cambia acá y las órdenes nuevas ya lo llevan guardado.
 */

/** Precio por día en UYU, entero (unidad mayor, como `Amount`). Null = sin precio. */
export function boostPricePerDayUyu(
  env: NodeJS.ProcessEnv = process.env,
): number | null {
  const raw = env.BOOST_PRICE_PER_DAY_UYU?.trim()
  if (!raw || !/^-?\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) && value > 0 ? value : null
}

export interface DlocalEnvConfig {
  apiKey: string
  secretKey: string
  baseUrl: string
  publicUrl: string
  splitCode?: string
}

/** La configuración completa o nada: sin las cuatro, no hay proveedor. */
export function dlocalConfigFromEnv(
  env: NodeJS.ProcessEnv = process.env,
): DlocalEnvConfig | null {
  const apiKey = env.DLOCALGO_API_KEY?.trim()
  const secretKey = env.DLOCALGO_SECRET_KEY?.trim()
  const publicUrl = env.PAYMENTS_PUBLIC_URL?.trim().replace(/\/+$/, '')
  if (!apiKey || !secretKey || !publicUrl) return null
  if (boostPricePerDayUyu(env) === null) return null
  return {
    apiKey,
    secretKey,
    baseUrl: env.DLOCALGO_BASE_URL?.trim() || DLOCAL_SANDBOX_BASE_URL,
    publicUrl,
    splitCode: env.DLOCALGO_SPLIT_CODE?.trim() || undefined,
  }
}

/**
 * Registra dLocal Go en el registro del proceso si el entorno está completo.
 * Idempotente: si ya está, no lo registra de nuevo. Devuelve si quedó registrado.
 */
export function registerEnvPayments(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  if (payments.byId('dlocalgo')) return true
  const config = dlocalConfigFromEnv(env)
  if (!config) return false
  return payments.register(createDlocalProvider(config)).ok
}

const DEFAULT_JURISDICTION_COUNTRY = 'UY'

const jurisdictionFor = (customerCountry: string): Jurisdiction => ({
  provider_country: DEFAULT_JURISDICTION_COUNTRY,
  customer_country: customerCountry,
  regime: 'iva-basico',
  tax_rate: 0.22,
})

/** Precio público: sin configuración contesta que no está disponible, y la
 * web no muestra nada. Es el mismo patrón que el apoyo voluntario. */
export const paymentsRoutes = new Elysia().get('/api/payments/boost', () => {
  registerEnvPayments()
  const pricePerDayUyu = boostPricePerDayUyu()
  if (!pricePerDayUyu || !payments.byId('dlocalgo'))
    return { available: false as const }
  return {
    available: true as const,
    pricePerDayUyu,
    currency: 'UYU' as const,
  }
})

export type Checkout =
  | { ok: true; url: string; order_id: string }
  | { ok: false; code: 422 | 502 | 503; error: string }

/** Crea la orden y el pago en la pasarela. Lo comparten servicios y ofertas;
 * cada ruta ya verificó que lo que se destaca es de quien pide. */
export async function startCheckout(
  item: { service_id: string } | { offer_id: string; company_id: string },
  days: number,
  customerCountry = 'UY',
): Promise<Checkout> {
  registerEnvPayments()
  const pricePerDayUyu = boostPricePerDayUyu()
  const provider = payments.byId('dlocalgo')
  if (!pricePerDayUyu || !provider)
    return {
      ok: false,
      code: 503,
      error: 'los pagos todavía no están configurados',
    }

  const jurisdiction = jurisdictionFor(customerCountry.toUpperCase())
  if (!provider.supports(jurisdiction))
    return {
      ok: false,
      code: 422,
      error: 'ese país no está cubierto por el procesador de pago',
    }

  const stored = orders.createOrder({
    ...item,
    provider: 'dlocalgo',
    days,
    amount: { value: days * pricePerDayUyu, currency: 'UYU', rate: null },
    jurisdiction,
  })

  const session = await provider.createCheckout(orders.toOrder(stored))
  if (!session.ok) {
    orders.markFailedIfPending(stored.id)
    return { ok: false, code: 502, error: 'no se pudo iniciar el pago' }
  }

  orders.attachExternalId(stored.id, session.value.ref.external_id)
  return { ok: true, url: session.value.url, order_id: stored.id }
}

/** Checkout del destacado, detrás de la sesión de quien publica, como el resto
 * de `mine` en publish.ts: ajeno e inexistente contestan lo mismo (404). */
export const boostCheckout = new Elysia()
  .guard({
    beforeHandle({ cookie, status }) {
      if (!users.sessionUser(sessionToken(cookie as CookieJar)))
        return status(401, { error: 'no hay sesión' })
    },
  })
  .derive(({ cookie }) => ({
    /** El guard de arriba ya se aseguró de que exista. */
    me: users.sessionUser(sessionToken(cookie as CookieJar)) as users.User,
  }))
  .post(
    '/api/services/mine/:id/boost/checkout',
    async ({ body, me, params, status }) => {
      const service = services.byId(params.id)
      if (!service || service.user_id !== me.id)
        return status(404, { error: 'ese servicio no existe' })

      if (body.currency && body.currency !== 'UYU')
        return status(422, {
          error: 'el destacado se cobra en UYU por ahora',
        })

      const started = await startCheckout(
        { service_id: service.id },
        body.days,
        body.customer_country,
      )
      return started.ok
        ? { url: started.url, order_id: started.order_id }
        : status(started.code, { error: started.error })
    },
    {
      body: t.Object({
        days: t.Integer({
          minimum: 1,
          maximum: boosts.MAX_GRANT_DAYS,
        }),
        currency: t.Optional(t.Union([t.Literal('UYU'), t.Literal('USD')])),
        customer_country: t.Optional(t.String({ minLength: 2, maxLength: 2 })),
      }),
    },
  )

/**
 * Webhook público de dLocal Go. La firma se verifica sobre el cuerpo crudo
 * y el estado se lee del pago recuperado, nunca de la notificación.
 *
 * Respuestas: 200 tras procesar (incluido "ya estaba", "sigue pendiente" y
 * "no conozco esa orden": reintentar no cambia nada). 401 solo si la firma
 * no valida. 502 si dLocal no contestó al recuperar el pago, para que
 * reintente (cada 10 minutos por hasta 30 días, según la documentación).
 *
 * Un `paid` otorga el destacado solo si ganó la transición desde `pending`.
 * Un `refunded` marca la orden pero **no revoca** el destacado en v1: lo
 * revoca el admin a mano (DELETE /api/admin/{services,offers}/:id/boost).
 */
export const dlocalWebhook = new Elysia().post(
  '/api/webhooks/dlocalgo',
  async ({ request, status }) => {
    registerEnvPayments()
    const provider = payments.byId('dlocalgo')
    if (!provider) return status(404, { error: 'proveedor no registrado' })

    const event = await provider.verifyWebhook(request)
    if (!event.ok) {
      if (event.error === DLOCAL_BAD_SIGNATURE)
        return status(401, { error: 'firma inválida' })
      if (
        event.error === DLOCAL_PENDING ||
        event.error.startsWith('estado de pago desconocido')
      )
        return { status: 'ignored' }
      console.error(`[jobit] webhook dlocalgo: ${event.error}`)
      return status(502, { error: 'no se pudo procesar la notificación' })
    }

    const stored = orders.getByExternalId(
      'dlocalgo',
      event.value.ref.external_id,
    )
    if (!stored) {
      console.error('[jobit] webhook dlocalgo: orden desconocida')
      return { status: 'ignored' }
    }
    if (event.value.order_id && event.value.order_id !== stored.id)
      console.error(
        '[jobit] webhook dlocalgo: order_id recuperado no coincide con la orden',
      )

    if (event.value.type === 'paid') {
      if (orders.markPaidIfPending(stored.id)) {
        const granted =
          stored.item_kind === 'offer'
            ? boosts.grantOffer(stored.offer_id, 'featured', stored.days)
            : boosts.grant(stored.service_id, 'featured', stored.days)
        if (!granted.ok)
          console.error(
            `[jobit] pago confirmado sin destacar: ${granted.error}`,
          )
      }
    } else if (event.value.type === 'failed') {
      orders.markFailedIfPending(stored.id)
    } else {
      orders.markRefundedIfPaid(stored.id)
    }
    return { status: 'ok' }
  },
)
