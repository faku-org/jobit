export const FEEDBACK_KINDS = ['bug', 'idea', 'other', 'report'] as const
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]

export interface FeedbackElement {
  selector: string
  element?: string
  role?: string
  tag?: string
  text?: string
  rect?: string
}

export interface FeedbackPayload {
  kind: FeedbackKind
  message: string
  contact?: string
  url: string
  element?: FeedbackElement
}

/**
 * Manda el feedback a la API. Es una acción explícita de la persona: viaja
 * solo lo que escribió y, si marcó un elemento, su selector y su posición.
 */
export async function sendFeedback(input: FeedbackPayload): Promise<void> {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(body?.error ?? `La API respondió ${response.status}`)
  }
}
