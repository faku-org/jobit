import {
  type CountryConfig,
  isAllowedCountry,
  parseCountry,
  readCountryConfig,
} from '@jobit/worker/countries'
import { Elysia } from 'elysia'
import { type CookieJar, sessionToken } from './session.ts'
import {
  consumeTregCall,
  defaultDailyLimit,
  refundTregCall,
  tregDefaultToken,
  tregQuota,
} from './treg-quota.ts'
import { userPlanActive } from './user-plan.ts'
import * as users from './users.ts'

/**
 * Proxy de fuentes por API (#128) con clave compartida de Treg (#265).
 *
 * El navegador no puede hablar con el gateway treg.to porque no abre CORS, así
 * que la consulta (y solo la consulta) pasa por acá.
 *
 * Dos formas de autenticarse:
 *
 * - Clave propia (`X-Treg-Token`): se reenvía tal cual, como siempre. No pide
 *   cuenta ni gasta cupo: es la persona quien paga su gateway.
 * - Clave del servidor (`TREG_DEFAULT_TOKEN`, o `JOBIT_TREG_TOKEN` como
 *   alias): solo con sesión de usuario (`jobit_session`) y con cupo diario por
 *   cuenta (`treg-quota.ts`). La clave nunca sale de la API. Sin cuenta y sin
 *   clave propia se responde `sin_clave`, igual que antes.
 *
 * Qué no hace, a propósito:
 *
 * - No guarda la clave propia, ni la consulta, ni la respuesta. De la clave
 *   compartida solo queda el contador diario por cuenta en `treg_usage`.
 * - No registra nada: no hay `console.log`, ni la clave ni el cuerpo llegan
 *   al log. Los errores se devuelven como un código del enum de abajo.
 * - No acepta otra cosa que la búsqueda por país: no es un proxy abierto al
 *   gateway entero, así nadie lo usa para llamar herramientas ajenas a la
 *   cuenta de JobIt.
 */

const TREG_SEARCH = 'https://treg.to/call/treg.companies.jobs.search'
/** El tope de costo lo fija el servidor: la persona no lo elige desde la web. */
const MAX_COST = '0.02'
const TIMEOUT_MS = 12_000
/** Un cuerpo de consulta son unos pocos bytes; más que esto es otra cosa. */
const MAX_REQUEST_BYTES = 2_048
/** Una página del gateway entra holgada; más que esto no es una respuesta suya. */
const MAX_RESPONSE_BYTES = 1_500_000
const MAX_LIMIT = 50
/** Una clave de gateway es un texto opaco sin espacios. */
const KEY_PATTERN = /^[\w.:-]{8,512}$/

interface Query {
  country: string
  limit: number
  cursor?: string
}

/**
 * El cuerpo aceptado, o null cuando no lo es.
 *
 * El país por defecto es el configurado en la instancia (`JOBIT_COUNTRY`, UY
 * si no hay variable). Se puede pedir otro país solo si está en la lista
 * permitida (`JOBIT_COUNTRIES`), chica a propósito: el gateway no es un proxy
 * abierto a cualquier país.
 */
export function readQuery(
  raw: string,
  config: CountryConfig = readCountryConfig(),
): Query | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return null
  }
  const body = parsed as Record<string, unknown>

  const limit =
    typeof body.limit === 'number' && Number.isFinite(body.limit)
      ? Math.min(MAX_LIMIT, Math.max(1, Math.floor(body.limit)))
      : MAX_LIMIT
  const cursor =
    typeof body.cursor === 'string' && body.cursor.trim() !== ''
      ? body.cursor.trim().slice(0, 256)
      : undefined

  let country = config.country
  if (body.country !== undefined) {
    const requested = parseCountry(body.country)
    if (!requested || !isAllowedCountry(config, requested)) return null
    country = requested
  }
  return { country, limit, ...(cursor ? { cursor } : {}) }
}

export const isKey = (value: string | undefined): value is string =>
  value !== undefined && value !== '' && KEY_PATTERN.test(value)

/** El estado del gateway traducido a lo que la web sabe decir. */
export function errorOf(status: number): { status: number; error: string } {
  if (status === 401 || status === 403) {
    return { status: 401, error: 'clave_invalida' }
  }
  if (status === 402) return { status: 402, error: 'sin_cupo' }
  return { status: 502, error: 'sin_respuesta' }
}

export interface TregStatus {
  /** Hay clave del servidor configurada y válida. */
  default_key: boolean
  signed_in: boolean
  premium: boolean
  daily_limit: number
  used: number
  remaining: number
}

/** Lo que la web necesita saber para ofrecer la clave compartida, sin datos personales. */
export function tregStatus(
  user: users.User | null,
  now: Date = new Date(),
): TregStatus {
  const defaultKey = isKey(tregDefaultToken())
  if (!user) {
    return {
      default_key: defaultKey,
      signed_in: false,
      premium: false,
      daily_limit: defaultDailyLimit(),
      used: 0,
      remaining: 0,
    }
  }
  const quota = tregQuota(user.id, now)
  return {
    default_key: defaultKey,
    signed_in: true,
    premium: userPlanActive(user.id, now),
    daily_limit: quota.limit,
    used: quota.used,
    remaining: quota.remaining,
  }
}

export const fuentes = new Elysia()
  .get('/api/fuentes/treg/status', ({ cookie, set }) => {
    set.headers['cache-control'] = 'no-store'
    const user = users.sessionUser(sessionToken(cookie as CookieJar))
    return tregStatus(user)
  })
  .post('/api/fuentes/treg', async ({ request, cookie, status, set }) => {
    const ownKey = request.headers.get('x-treg-token')?.trim() ?? ''
    let key = ''
    /** Cuenta que gasta la clave compartida; vacía si va con clave propia. */
    let sharedUser: string | null = null

    if (ownKey !== '') {
      /** La clave propia se valida igual que siempre y no gasta cupo. */
      if (!isKey(ownKey)) return status(400, { error: 'sin_clave' })
      key = ownKey
    } else {
      const shared = tregDefaultToken()
      if (!isKey(shared)) return status(400, { error: 'sin_clave' })
      const user = users.sessionUser(sessionToken(cookie as CookieJar))
      if (!user) return status(400, { error: 'sin_clave' })
      key = shared
      sharedUser = user.id
    }

    const raw = await request.text()
    if (raw.length > MAX_REQUEST_BYTES) {
      return status(413, { error: 'consulta_muy_grande' })
    }
    const query = readQuery(raw)
    if (!query) return status(422, { error: 'consulta_invalida' })

    /** La reserva se hace recién con una consulta válida. */
    let quotaDay = ''
    let remaining: number | null = null
    if (sharedUser !== null) {
      const consumed = consumeTregCall(sharedUser)
      if (!consumed.ok) {
        set.headers['x-treg-remaining'] = '0'
        return status(429, { error: 'sin_cupo' })
      }
      quotaDay = consumed.value.day
      remaining = consumed.value.remaining
    }

    let response: Response
    try {
      response = await fetch(TREG_SEARCH, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Treg-Token': key,
          'X-Treg-Route-Max-Cost': MAX_COST,
          'X-Treg-Route-Strict-Filters': '1',
        },
        body: JSON.stringify({ title: '*', ...query }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch {
      /** Tiempo agotado o red caída: no consumió cupo y nada de esto se guarda. */
      if (sharedUser !== null) refundTregCall(sharedUser, quotaDay)
      return status(502, { error: 'sin_respuesta' })
    }

    if (!response.ok) {
      /** El gateway no respondió una búsqueda usable: se devuelve el cupo. */
      if (sharedUser !== null) refundTregCall(sharedUser, quotaDay)
      const failure = errorOf(response.status)
      return status(failure.status, { error: failure.error })
    }

    const text = await response.text()
    if (text.length > MAX_RESPONSE_BYTES) {
      if (sharedUser !== null) refundTregCall(sharedUser, quotaDay)
      return status(502, { error: 'sin_respuesta' })
    }

    const headers: Record<string, string> = {
      'content-type': 'application/json',
      'cache-control': 'no-store',
    }
    if (remaining !== null) headers['x-treg-remaining'] = String(remaining)

    return new Response(text, { headers })
  })
