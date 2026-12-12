import { Unauthorized } from './api.ts'
import type { MessageKey } from '../lib/i18n.ts'

/** El fallo de la API de IA con su código, para mostrarlo en el idioma de
 * quien mira en vez del mensaje del servidor. */
export class AiApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** Qué clave de diccionario corresponde a un fallo conocido, o null para
 * mostrar el mensaje tal cual vino. */
export function aiErrorKey(cause: unknown): MessageKey | null {
  if (!(cause instanceof AiApiError)) return null
  if (cause.status === 503) return 'ai.error.notConfigured'
  if (cause.status === 403) return 'ai.error.noPlan'
  if (cause.status === 429) return 'ai.error.dailyLimit'
  if (cause.status === 502 || cause.status === 504)
    return 'ai.error.providerFailed'
  if (cause.message.includes('clave de cifrado'))
    return 'ai.error.keyNoEncryption'
  if (cause.message.includes('formato válido')) return 'ai.error.keyInvalid'
  return null
}

/**
 * Cliente de las herramientas de IA de la empresa (/api/empresas/ai). Vive
 * aparte de api.ts: es un bloque propio y no depende de que ese archivo cambie.
 */
export interface AiTool {
  available: boolean
  provider: string | null
  model: string | null
  /** La empresa usa su propia clave y no la de JobIt. */
  byok: boolean
}

export interface AiStatus {
  plan: { active: boolean; until: string }
  text: AiTool
  voice: AiTool
  keys: { text: boolean; voice: boolean }
  limits: Record<string, number>
}

export interface DraftFields {
  title: string
  category?: string
  department?: string
  city?: string
  level?: string
  remote?: string
  job_type?: string
  no_experience?: boolean
  notes?: string
}

export interface Draft {
  text: string
  model: string
  provider: string
  truncated: boolean
  cached: boolean
}

export interface SuggestionSource {
  id: string
  title: string
  company: string | null
}

export interface Suggestion extends Draft {
  sources: SuggestionSource[]
  mode: 'semantic' | 'lexical'
  empty: boolean
}

async function send<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/empresas/ai${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })

  if (response.status === 401) throw new Unauthorized('sesión vencida')

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new AiApiError(
      body?.error ?? `La API respondió ${response.status}`,
      response.status,
    )
  }

  return (await response.json()) as T
}

export const getAiStatus = (): Promise<AiStatus> => send('/status')

export const draftDescription = (fields: DraftFields): Promise<Draft> =>
  send('/description', { method: 'POST', body: JSON.stringify(fields) })

export const suggestRequirements = (
  fields: DraftFields & { description?: string; exclude_id?: string },
): Promise<Suggestion> =>
  send('/requirements', { method: 'POST', body: JSON.stringify(fields) })

export const saveAiKey = (
  kind: 'text' | 'voice',
  key: string,
): Promise<{ status: string }> =>
  send(`/key/${kind}`, { method: 'PUT', body: JSON.stringify({ key }) })

export const removeAiKey = (
  kind: 'text' | 'voice',
): Promise<{ status: string }> => send(`/key/${kind}`, { method: 'DELETE' })

// -- Video del puesto --------------------------------------------------------
//
// El flujo es guion → revisión → voz → publicación. Editar una narración
// invalida el audio (y despublica): la respuesta ya viene con
// `has_audio: false` y `published: false`.

export type VideoSceneKind = 'intro' | 'about' | 'requirements' | 'close'

export interface VideoScene {
  kind: VideoSceneKind
  title: string
  caption: string
  narration: string
}

/** Sin video todavía la API contesta solo `{ offer_id, scenes: [] }`. */
export interface OfferVideo {
  offer_id: string
  scenes: VideoScene[]
  has_audio?: boolean
  published?: boolean
  text_model?: string
  voice_model?: string
  updated_at?: string
  published_at?: string
  audio_url?: string | null
}

const videoPath = (offerId: string, suffix = ''): string =>
  `/offers/${encodeURIComponent(offerId)}/video${suffix}`

export const getOfferVideo = (offerId: string): Promise<OfferVideo> =>
  send(videoPath(offerId))

export const generateVideoScript = (offerId: string): Promise<OfferVideo> =>
  send(videoPath(offerId, '/script'), { method: 'POST' })

export const editVideoScript = (
  offerId: string,
  narration: string[],
): Promise<OfferVideo> =>
  send(videoPath(offerId, '/script'), {
    method: 'PUT',
    body: JSON.stringify({ narration }),
  })

export const generateVideoAudio = (offerId: string): Promise<OfferVideo> =>
  send(videoPath(offerId, '/audio'), { method: 'POST' })

export const publishOfferVideo = (offerId: string): Promise<OfferVideo> =>
  send(videoPath(offerId, '/publish'), { method: 'POST' })

export const unpublishOfferVideo = (offerId: string): Promise<OfferVideo> =>
  send(videoPath(offerId, '/unpublish'), { method: 'POST' })

export const removeOfferVideo = (
  offerId: string,
): Promise<{ status: string }> => send(videoPath(offerId), { method: 'DELETE' })
