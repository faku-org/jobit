import {
  type CountryConfig,
  isAllowedCountry,
  parseCountry,
  readCountryConfig,
} from '@jobit/worker/countries'
import { Elysia } from 'elysia'

/**
 * Proxy de fuentes por API (#128): el navegador no puede hablar con el gateway
 * treg.to porque no abre CORS, así que la consulta (y solo la consulta) pasa
 * por acá.
 *
 * Qué hace: reenvía la búsqueda con la clave de la persona al gateway y
 * devuelve su respuesta tal cual.
 *
 * Qué no hace, a propósito:
 *
 * - No guarda nada: ni la clave, ni la consulta, ni la respuesta. Nada de esto
 *   toca el disco.
 * - No registra nada: no hay `console.log`, ni la clave ni el cuerpo llegan
 *   al log. Los errores se devuelven como un código del enum de abajo.
 * - No acepta otra cosa que la búsqueda por país: no es un proxy abierto al
 *   gateway entero, así nadie lo usa para llamar herramientas ajenas a la
 *   cuenta de JobIt.
 *
 * Es un reenvío, no una integración: sin la clave de la persona no hay nada
 * que JobIt pueda pedir por su cuenta.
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

export const fuentes = new Elysia().post(
  '/api/fuentes/treg',
  async ({ request, status }) => {
    const key = request.headers.get('x-treg-token')?.trim() ?? ''
    if (!isKey(key)) return status(400, { error: 'sin_clave' })

    const raw = await request.text()
    if (raw.length > MAX_REQUEST_BYTES) {
      return status(413, { error: 'consulta_muy_grande' })
    }
    const query = readQuery(raw)
    if (!query) return status(422, { error: 'consulta_invalida' })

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
      /** Tiempo agotado o red caída: se dice sin más, y nada de esto se guarda. */
      return status(502, { error: 'sin_respuesta' })
    }

    if (!response.ok) {
      const failure = errorOf(response.status)
      return status(failure.status, { error: failure.error })
    }

    const text = await response.text()
    if (text.length > MAX_RESPONSE_BYTES) {
      return status(502, { error: 'sin_respuesta' })
    }

    return new Response(text, {
      headers: {
        'content-type': 'application/json',
        'cache-control': 'no-store',
      },
    })
  },
)
