/**
 * Cliente del asistente de preguntas de una oferta (/api/ai/offers/:id/faq).
 * La pregunta viaja en el cuerpo del POST y no se guarda en ningún lado del
 * navegador: ni historial, ni almacenamiento local, ni eventos.
 */
export interface FaqInfo {
  available: boolean
  company: string
  provider: string | null
  model: string | null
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
  try {
    const response = await fetch(path(offerId), { signal })
    if (!response.ok) return null
    return (await response.json()) as FaqInfo
  } catch {
    return null
  }
}

export async function askFaq(
  offerId: string,
  question: string,
): Promise<FaqAnswer> {
  const response = await fetch(path(offerId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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
