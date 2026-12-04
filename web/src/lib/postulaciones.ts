import type { Question } from './questions.ts'

/**
 * El cliente de las postulaciones propias (las ofertas de JobIt). Habla con
 * `/api/offers/:id/...` y `/api/me/applications`: la sesión de quien se postula
 * es la cookie de siempre, acá no se guarda nada.
 */

/** Las preguntas de una oferta publicada. Se leen sin cuenta. */
export async function fetchOfferQuestions(
  offerId: string,
  signal?: AbortSignal,
): Promise<Question[]> {
  const response = await fetch(
    `/api/offers/${encodeURIComponent(offerId)}/questions`,
    { signal },
  )
  if (!response.ok) return []
  const body = (await response.json().catch(() => null)) as {
    questions?: Question[]
  } | null
  return Array.isArray(body?.questions) ? body.questions : []
}

export type Outcome<T> = { ok: true; value: T } | { ok: false; error: string }

async function send<T>(path: string, init: RequestInit): Promise<Outcome<T>> {
  try {
    const response = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    })
    const body = (await response.json().catch(() => null)) as
      | (Record<string, unknown> & { error?: string })
      | null
    if (!response.ok) {
      return {
        ok: false,
        error:
          typeof body?.error === 'string'
            ? body.error
            : `La API respondió ${response.status}`,
      }
    }
    return { ok: true, value: body as T }
  } catch {
    return { ok: false, error: 'No se pudo conectar con la API' }
  }
}

/** Postularse a una oferta de JobIt con sus respuestas. Pide cuenta. */
export const applyToOffer = (
  offerId: string,
  input: { answers: Record<string, string>; message: string },
): Promise<Outcome<{ id: string; unmet: string[] }>> =>
  send(`/api/offers/${encodeURIComponent(offerId)}/apply`, {
    method: 'POST',
    body: JSON.stringify(input),
  })

export interface MyApplication {
  id: string
  offer_id: string
  offer_title: string
  company_name: string
  created_on: string
  /** Hasta cuándo se conserva; null mientras la oferta sigue abierta. */
  retained_until: string | null
  kept: boolean
}

export interface ApplicationNotice {
  id: string
  offer_id: string
  offer_title: string
  kind: string
  created_on: string
}

export interface MyApplications {
  applications: MyApplication[]
  notices: ApplicationNotice[]
}

export const fetchMyApplications = (): Promise<Outcome<MyApplications>> =>
  send('/api/me/applications', { method: 'GET' })

export const withdrawApplication = (id: string): Promise<Outcome<unknown>> =>
  send(`/api/me/applications/${encodeURIComponent(id)}`, { method: 'DELETE' })

export const dismissNotice = (id: string): Promise<Outcome<unknown>> =>
  send(`/api/me/application-notices/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
