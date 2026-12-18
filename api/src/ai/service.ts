import { take } from '../limit.ts'
import { cacheGet, cacheKey, cacheSet } from './cache.ts'
import { type AiKind, dailyLimit } from './config.ts'
import { planActive } from './plan.ts'
import {
  textProviderFor,
  visitorTextProvider,
  voiceProviderFor,
} from './providers.ts'
import {
  AiError,
  type TextRequest,
  type TextResult,
  type VoiceResult,
} from './types.ts'

/**
 * La puerta de todo pedido a un proveedor de IA. Las rutas no hablan con
 * `providers.ts` directo: pasan por acá, y acá se aplican, en este orden:
 *
 * 1. 503 si no hay proveedor configurado (ni clave de JobIt ni clave propia).
 * 2. 403 si la empresa no tiene un plan vigente.
 * 3. La caché: lo que ya se respondió no gasta ni cuenta contra el tope.
 * 4. 429 si la empresa llegó al tope diario de esa herramienta.
 * 5. El proveedor. Sus fallos se traducen a un código y un mensaje propios; ni
 *    la clave ni lo que el proveedor devolvió salen de acá.
 */
export interface Failure {
  ok: false
  status: 403 | 422 | 429 | 502 | 503 | 504
  error: string
  retryAfter?: number
}

export type Outcome<T> = { ok: true; value: T } | Failure

const DAY_MS = 86_400_000

export const NOT_CONFIGURED = 'las herramientas de IA no están configuradas'
export const NO_PLAN = 'tu empresa no tiene un plan de IA vigente'

const fail = (
  status: Failure['status'],
  error: string,
  retryAfter?: number,
): Failure => ({
  ok: false,
  status,
  error,
  ...(retryAfter === undefined ? {} : { retryAfter }),
})

/** Traduce el fallo del proveedor. `byok`: la clave que falló es la de la
 * empresa, y es ella quien la tiene que revisar. */
export function describeFailure(
  cause: unknown,
  byok: boolean,
  visitor = false,
): Failure {
  if (!(cause instanceof AiError)) {
    return fail(502, 'falló la herramienta de IA')
  }

  switch (cause.kind) {
    case 'auth':
      return fail(
        502,
        visitor
          ? 'el proveedor rechazó tu clave propia'
          : byok
            ? 'el proveedor rechazó la clave propia de tu empresa'
            : 'el proveedor de IA rechazó la configuración del servicio',
      )
    case 'rate':
      return fail(429, 'el proveedor de IA pidió esperar, probá en un rato', 60)
    case 'timeout':
      return fail(504, 'el proveedor de IA tardó demasiado')
    case 'unavailable':
      return fail(502, 'no se pudo hablar con el proveedor de IA')
    case 'refused':
      return fail(422, 'el proveedor de IA no quiso responder a este pedido')
    case 'unconfigured':
      return fail(503, NOT_CONFIGURED)
    default:
      return fail(502, 'el proveedor de IA devolvió una respuesta inválida')
  }
}

/** Cuenta un pedido contra el tope diario. 24 horas desde el primero, en
 * memoria: reiniciar el servicio lo vuelve a cero (ver docs/ia-empresas.md). */
function spend(companyId: string, kind: AiKind): Failure | null {
  const allowance = take(`ai:${kind}:${companyId}`, {
    windowMs: DAY_MS,
    max: dailyLimit(kind),
  })
  return allowance.ok
    ? null
    : fail(
        429,
        'tu empresa llegó al tope diario de esta herramienta',
        allowance.retryAfter,
      )
}

export interface TextCall {
  companyId: string
  kind: Exclude<AiKind, 'voice'>
  request: TextRequest
  /** Partes que identifican el pedido para la caché. Sin esto no se cachea. */
  cacheParts?: string[]
  /** Clave propia de quien visita, solo para esta llamada. Reemplaza a la de
   * JobIt y a la empresa, y no exige plan ni gasta el tope diario. */
  visitorKey?: string
}

export interface TextAnswer extends TextResult {
  cached: boolean
}

/** Los pasos 1 y 2 sin gastar nada: para las rutas que pueden contestar sin
 * llamar al proveedor y aun así tienen que respetar la configuración y el plan. */
export async function textGate(companyId: string): Promise<Failure | null> {
  if (!(await textProviderFor(companyId))) return fail(503, NOT_CONFIGURED)
  if (!planActive(companyId)) return fail(403, NO_PLAN)
  return null
}

/** Pedidos idénticos que ya están en vuelo: el segundo espera al primero en
 * vez de mandar otra request al proveedor. */
const inflight = new Map<string, Promise<Outcome<TextAnswer>>>()

export async function generateText(
  call: TextCall,
): Promise<Outcome<TextAnswer>> {
  const visitor = call.visitorKey !== undefined
  const resolved = visitor
    ? visitorTextProvider(call.visitorKey as string)
    : await textProviderFor(call.companyId)
  if (!resolved) return fail(503, NOT_CONFIGURED)
  if (!visitor && !planActive(call.companyId)) return fail(403, NO_PLAN)

  const key = call.cacheParts
    ? cacheKey(
        call.kind,
        call.companyId,
        resolved.provider.model,
        ...call.cacheParts,
      )
    : null
  if (key) {
    const hit = cacheGet<TextResult>(key)
    if (hit) return { ok: true, value: { ...hit, cached: true } }

    const pending = inflight.get(key)
    if (pending) {
      const shared = await pending
      return shared.ok
        ? { ok: true, value: { ...shared.value, cached: true } }
        : shared
    }
  }

  if (!visitor) {
    const over = spend(call.companyId, call.kind)
    if (over) return over
  }

  const run = (async (): Promise<Outcome<TextAnswer>> => {
    try {
      const result = await resolved.provider.generate(call.request)
      if (key) cacheSet(key, result)
      return { ok: true, value: { ...result, cached: false } }
    } catch (cause) {
      return describeFailure(cause, resolved.byok, visitor)
    }
  })()

  if (key) {
    inflight.set(key, run)
    void run.finally(() => {
      if (inflight.get(key) === run) inflight.delete(key)
    })
  }
  return run
}

export async function generateVoice(
  companyId: string,
  text: string,
): Promise<Outcome<VoiceResult>> {
  const resolved = await voiceProviderFor(companyId)
  if (!resolved) return fail(503, NOT_CONFIGURED)
  if (!planActive(companyId)) return fail(403, NO_PLAN)

  const over = spend(companyId, 'voice')
  if (over) return over

  try {
    return { ok: true, value: await resolved.provider.synthesize({ text }) }
  } catch (cause) {
    return describeFailure(cause, resolved.byok)
  }
}
