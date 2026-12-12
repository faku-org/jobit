import { fromBase64Url, PBKDF2_ITERATIONS, toBase64Url } from './deviceSync.ts'
import { type Answers, answerLabel, type Question } from './questions.ts'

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

/** Una postulación propia con lo que se escribió: para exportársela uno mismo. */
export interface MyApplicationDetail extends MyApplication {
  questions: Question[]
  answers: Answers
  message: string
}

export const fetchMyApplicationDetail = (
  id: string,
): Promise<Outcome<MyApplicationDetail>> =>
  send(`/api/me/applications/${encodeURIComponent(id)}`, { method: 'GET' })

/* --- Conversación --------------------------------------------------------- */

export interface ChatMessage {
  id: number
  side: 'company' | 'applicant'
  body: string
  sent_on: string
}

export interface ConversationThread {
  messages: ChatMessage[]
  proposed_by: '' | 'company' | 'applicant'
  kept: boolean
  blocked_by: '' | 'company' | 'applicant'
}

export type ConversationAction = 'propose' | 'accept' | 'decline' | 'cut'

export const fetchConversation = (
  applicationId: string,
): Promise<Outcome<ConversationThread>> =>
  send(
    `/api/me/applications/${encodeURIComponent(applicationId)}/conversation`,
    { method: 'GET' },
  )

export const sendConversationMessage = (
  applicationId: string,
  body: string,
): Promise<Outcome<ChatMessage>> =>
  send(
    `/api/me/applications/${encodeURIComponent(applicationId)}/conversation/messages`,
    { method: 'POST', body: JSON.stringify({ body }) },
  )

export const conversationAction = (
  applicationId: string,
  action: ConversationAction,
  block = false,
): Promise<Outcome<ConversationThread>> =>
  send(
    `/api/me/applications/${encodeURIComponent(applicationId)}/conversation/${action}`,
    { method: 'POST', body: JSON.stringify({ block }) },
  )

/* --- Copia local cifrada (este dispositivo) --------------------------------
 *
 * Una copia de las propias respuestas, cifrada con una frase que elige la
 * persona (PBKDF2 + AES-GCM, WebCrypto). La frase NO se guarda en ningún lado:
 * sin ella la copia no se abre. No es la contraseña de la cuenta: la app solo
 * conserva la cookie de sesión después del login, así que la contraseña no
 * está disponible para esto. Si la frase no abre la copia que ya hay, no se
 * toca nada: el sobre anterior queda intacto.
 */

export interface LocalApplicationCopy {
  offer_id: string
  application_id: string
  offer_title: string | null
  questions: Question[]
  answers: Answers
  message: string
  saved_on: string
}

export type LocalCopyErrorKind =
  | 'wrong-passphrase'
  | 'empty-passphrase'
  | 'unavailable'
  | 'corrupt'

export class LocalCopyError extends Error {
  readonly kind: LocalCopyErrorKind
  constructor(kind: LocalCopyErrorKind) {
    super(kind)
    this.kind = kind
  }
}

export const LOCAL_COPY_KEY = 'jobit.postulaciones.local.v1'

type CopyStorage = Pick<Storage, 'getItem' | 'setItem'>

const defaultStorage = (): CopyStorage => globalThis.localStorage

interface CopyEnvelope {
  v: 1
  salt: string
  iv: string
  ct: string
}

const subtle = (): SubtleCrypto => {
  const found = globalThis.crypto?.subtle
  if (!found) throw new LocalCopyError('unavailable')
  return found
}

const copyKey = async (
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> => {
  const base = await subtle().importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return subtle().deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

const openEnvelope = async (
  envelope: CopyEnvelope,
  passphrase: string,
): Promise<LocalApplicationCopy[]> => {
  const salt = fromBase64Url(envelope.salt)
  const iv = fromBase64Url(envelope.iv)
  const ct = fromBase64Url(envelope.ct)
  if (!salt || !iv || !ct) throw new LocalCopyError('corrupt')
  let plain: ArrayBuffer
  try {
    plain = await subtle().decrypt(
      { name: 'AES-GCM', iv },
      await copyKey(passphrase, salt),
      ct,
    )
  } catch {
    throw new LocalCopyError('wrong-passphrase')
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(new TextDecoder().decode(plain))
  } catch {
    throw new LocalCopyError('corrupt')
  }
  if (!Array.isArray(parsed)) throw new LocalCopyError('corrupt')
  return parsed as LocalApplicationCopy[]
}

const readEnvelope = (storage: CopyStorage): CopyEnvelope | null => {
  const raw = storage.getItem(LOCAL_COPY_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as CopyEnvelope
    return parsed.v === 1 ? parsed : null
  } catch {
    return null
  }
}

/** ¿Hay una copia guardada en este dispositivo? */
export const hasLocalCopy = (
  storage: CopyStorage = defaultStorage(),
): boolean => readEnvelope(storage) !== null

/** Abre la copia local. Falla con `LocalCopyError` si la frase no sirve. */
export async function loadLocalCopy(
  passphrase: string,
  storage: CopyStorage = defaultStorage(),
): Promise<LocalApplicationCopy[]> {
  if (passphrase === '') throw new LocalCopyError('empty-passphrase')
  const envelope = readEnvelope(storage)
  if (!envelope) return []
  return openEnvelope(envelope, passphrase)
}

/**
 * Guarda (o suma) una copia. Si ya hay una, primero la abre con la frase: si
 * no abre, no escribe nada y la anterior queda intacta.
 */
export async function saveLocalCopy(
  passphrase: string,
  entry: LocalApplicationCopy,
  storage: CopyStorage = defaultStorage(),
): Promise<void> {
  if (passphrase === '') throw new LocalCopyError('empty-passphrase')
  const existing = readEnvelope(storage)
  const prior = existing ? await openEnvelope(existing, passphrase) : []
  const entries = [
    ...prior.filter((item) => item.application_id !== entry.application_id),
    entry,
  ]

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ct = await subtle().encrypt(
    { name: 'AES-GCM', iv },
    await copyKey(passphrase, salt),
    new TextEncoder().encode(JSON.stringify(entries)),
  )
  storage.setItem(
    LOCAL_COPY_KEY,
    JSON.stringify({
      v: 1,
      salt: toBase64Url(salt),
      iv: toBase64Url(iv),
      ct: toBase64Url(new Uint8Array(ct)),
    } satisfies CopyEnvelope),
  )
}

/* --- Exportación en Markdown ---------------------------------------------- */

/** El texto de una postulación propia, para guardar fuera de JobIt. */
export function buildApplicationMarkdown(
  detail: MyApplicationDetail,
  labels: {
    sentText: string
    stateText: string
    messageText: string
    questionsText: string
  },
): string {
  const lines = [
    `# ${detail.offer_title}`,
    '',
    `- ${detail.company_name}`,
    `- ${labels.sentText}`,
    `- ${labels.stateText}`,
    '',
    `## ${labels.questionsText}`,
    '',
  ]
  for (const question of detail.questions) {
    lines.push(
      `- **${question.label}**: ${answerLabel(question, detail.answers[question.id])}`,
    )
  }
  if (detail.message) {
    lines.push('', `## ${labels.messageText}`, '', detail.message)
  }
  return `${lines.join('\n')}\n`
}
