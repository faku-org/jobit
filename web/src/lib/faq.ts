/**
 * Cliente del asistente de preguntas de una oferta (/api/ai/offers/:id/faq).
 * La pregunta viaja en el cuerpo del POST y no se guarda en ningún lado del
 * navegador: ni historial, ni almacenamiento local, ni eventos.
 *
 * La clave propia de quien consulta (BYOK del navegador) viaja en el header
 * `x-ai-key` de ese pedido y la API la usa solo para esa llamada: no se
 * guarda ni se registra en logs. El resultado de `getFaqInfo` es público y se
 * comparte/cachea por oferta (`aiTasks.ts`), así abrir la misma ficha dos
 * veces no pide de nuevo.
 */
import { runAiTask } from './aiTasks.ts'
import { AI_KEY_HEADER } from './byok.ts'

export interface FaqInfo {
  available: boolean
  company: string
  provider: string | null
  model: string | null
  /** Proveedor/modelo para quien trae su propia clave (mismo aviso público). */
  own: { provider: string; model: string } | null
  max_question: number
  min_question: number
}

export interface FaqAnswer {
  answer: string
  known: boolean
  sources: { id: string; title: string }[]
  provider: string
  model: string
}

export class FaqError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const path = (offerId: string): string =>
  `/api/ai/offers/${encodeURIComponent(offerId)}/faq`

/** Si la oferta ofrece el asistente y quién procesaría la pregunta. Cualquier
 * falla se lee como "no ofrece": el asistente es un extra, nunca un bloqueo. */
export async function getFaqInfo(
  offerId: string,
  signal?: AbortSignal,
): Promise<FaqInfo | null> {
  if (signal?.aborted) return null
  return runAiTask(
    'faq-info',
    offerId,
    async () => {
      try {
        const response = await fetch(path(offerId))
        if (!response.ok) return null
        return (await response.json()) as FaqInfo
      } catch {
        return null
      }
    },
    { cacheIf: (value) => value !== null },
  )
}

export async function askFaq(
  offerId: string,
  question: string,
  options: { key?: string } = {},
): Promise<FaqAnswer> {
  const key = options.key?.trim()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (key) headers[AI_KEY_HEADER] = key
  const response = await fetch(path(offerId), {
    method: 'POST',
    headers,
    // `accepted` lo manda la web recién cuando la persona tildó el aviso.
    body: JSON.stringify({ question, accepted: true }),
  })

  const body = (await response.json().catch(() => null)) as
    | (FaqAnswer & { error?: string })
    | { error?: string }
    | null
  if (!response.ok) {
    const message =
      body && 'error' in body && typeof body.error === 'string'
        ? body.error
        : 'no se pudo responder ahora'
    throw new FaqError(message, response.status)
  }
  return body as FaqAnswer
}
