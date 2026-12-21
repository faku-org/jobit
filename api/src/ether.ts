import { Elysia, t } from 'elysia'
import { etherDailyLimit } from './ai/config.ts'
import { platformTextProvider } from './ai/providers.ts'
import { NOT_CONFIGURED, describeFailure } from './ai/service.ts'
import { type Limit, quotaOf, take } from './limit.ts'
import { type CookieJar, sessionToken } from './session.ts'
import { userPlanActive } from './user-plan.ts'
import * as users from './users.ts'

/**
 * Ether, el asistente de JobIt para cuentas de usuario con plan premium (#270).
 * Es la mitad servidor: la paleta Ctrl+K y la interfaz van aparte.
 *
 * - Solo texto de plataforma (`ANTHROPIC_API_KEY`), sin BYOK: una cuenta de
 *   usuario no carga claves de IA y la que paga es JobIt.
 * - Orden de la puerta: 503 sin proveedor, 401 sin sesión `jobit_session`,
 *   403 si el plan premium (`user-plans`) no está vigente, 422 si el mensaje
 *   no va de 1 a `MAX_MESSAGE` letras, 429 si se agotó el tope diario por
 *   cuenta (`AI_DAILY_ETHER`, ventana de 24 h en memoria con `take()`).
 * - Efímero: el mensaje y la respuesta no se guardan ni entran a los eventos,
 *   la caché o los logs. No hay historial en el servidor; cada pedido es una
 *   llamada suelta al proveedor.
 * - Los fallos del proveedor se traducen con `describeFailure` (mismo patrón
 *   que las herramientas de empresa): nunca salen la clave ni la respuesta
 *   cruda del proveedor.
 */
export const MAX_MESSAGE = 1_000

const DAY_MS = 86_400_000
const ETHER_KEY_PREFIX = 'ai:ether:'
const dailyLimit = (): Limit => ({
  windowMs: DAY_MS,
  max: etherDailyLimit(),
})
const quotaKey = (userId: string): string => `${ETHER_KEY_PREFIX}${userId}`

export const ETHER_SYSTEM = [
  'Sos Ether, el asistente de JobIt, un buscador de ofertas de trabajo de Uruguay pensado para el primer empleo.',
  'Ayudás a quien busca trabajo con: cómo usar JobIt (filtros del tablero, búsqueda semántica desde la barra de búsqueda o Ctrl+K, guardar y descartar ofertas, perfil y test de autoconocimiento), cómo armar o mejorar el CV, cómo prepararse para una entrevista y cómo encarar la búsqueda laboral.',
  'Respondé en el mismo idioma en que te escriben (español rioplatense, inglés o portugués), de forma clara, breve y concreta.',
  'Si no sabés algo o depende de datos que no tenés, decilo. No inventes ofertas, empresas, sueldos ni plazos.',
  'No pidas ni repitas datos personales sensibles (documento, contraseñas, claves, datos bancarios, dirección exacta). Si la persona los escribe, no los repitas.',
  'No des asesoramiento legal, médico ni financiero y no prometas conseguir trabajo.',
].join('\n')

export interface EtherStatus {
  signedIn: boolean
  premium: boolean
  /** Hay proveedor de texto de plataforma configurado. */
  available: boolean
  dailyLimit: number
  used: number
  remaining: number
}

/** Estado para la sesión actual (o anónimo), sin datos de nadie más. */
export function etherStatus(
  user: users.User | null,
  now: Date = new Date(),
): EtherStatus {
  const limit = dailyLimit()
  const available = platformTextProvider() !== null
  if (!user) {
    return {
      signedIn: false,
      premium: false,
      available,
      dailyLimit: limit.max,
      used: 0,
      remaining: 0,
    }
  }
  const quota = quotaOf(quotaKey(user.id), limit, now.getTime())
  return {
    signedIn: true,
    premium: userPlanActive(user.id, now),
    available,
    dailyLimit: limit.max,
    used: quota.used,
    remaining: quota.remaining,
  }
}

export interface EtherAnswer {
  answer: string
  remaining: number
}

export type EtherFailure = {
  ok: false
  status: 401 | 403 | 422 | 429 | 502 | 503 | 504
  error: string
  retryAfter?: number
}

export type EtherOutcome = { ok: true; value: EtherAnswer } | EtherFailure

const fail = (
  status: EtherFailure['status'],
  error: string,
  retryAfter?: number,
): EtherFailure => ({
  ok: false,
  status,
  error,
  ...(retryAfter === undefined ? {} : { retryAfter }),
})

export const SIN_SESION = 'iniciá sesión para usar el asistente'
export const SIN_PLAN_PREMIUM = 'sin_plan_premium'

/** Un pedido al asistente. No guarda el mensaje ni la respuesta en ningún lado. */
export async function askEther(
  user: users.User | null,
  rawMessage: unknown,
): Promise<EtherOutcome> {
  const resolved = platformTextProvider()
  if (!resolved) return fail(503, NOT_CONFIGURED)
  if (!user) return fail(401, SIN_SESION)
  if (!userPlanActive(user.id)) return fail(403, SIN_PLAN_PREMIUM)

  const message = typeof rawMessage === 'string' ? rawMessage.trim() : ''
  if (message.length === 0 || message.length > MAX_MESSAGE) {
    return fail(422, `el mensaje va de 1 a ${MAX_MESSAGE} letras`)
  }

  const limit = dailyLimit()
  const key = quotaKey(user.id)
  const allowance = take(key, limit)
  if (!allowance.ok) {
    return fail(
      429,
      'llegaste al tope diario del asistente, probá mañana',
      allowance.retryAfter,
    )
  }

  try {
    const result = await resolved.provider.generate({
      system: ETHER_SYSTEM,
      prompt: message,
      maxTokens: 600,
    })
    const quota = quotaOf(key, limit)
    return {
      ok: true,
      value: { answer: result.text, remaining: quota.remaining },
    }
  } catch (cause) {
    return describeFailure(cause, resolved.byok, false)
  }
}

export const ether = new Elysia()
  .get('/api/ether/status', ({ cookie, set }) => {
    set.headers['cache-control'] = 'no-store'
    const user = users.sessionUser(sessionToken(cookie as CookieJar))
    return etherStatus(user)
  })
  .post(
    '/api/ether/ask',
    async ({ body, cookie, set, status }) => {
      const user = users.sessionUser(sessionToken(cookie as CookieJar))
      const out = await askEther(user, body.message)
      if (out.ok) return out.value
      if (out.retryAfter !== undefined) {
        set.headers['retry-after'] = String(out.retryAfter)
      }
      return status(out.status, { error: out.error })
    },
    { body: t.Object({ message: t.String() }) },
  )
