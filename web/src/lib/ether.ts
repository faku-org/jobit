import type { MessageKey } from './i18n.ts'

/**
 * Ether, el asistente de JobIt para cuentas con plan premium (#270). Acá vive
 * lo que no habla por red: tipos, la puerta de la interfaz, el aviso de
 * consentimiento y la traducción de errores a claves del diccionario.
 */
export const ETHER_MAX_MESSAGE = 1_000
export const ETHER_CONSENT_KEY = 'jobit.ether.consent.v1'

export interface EtherStatus {
  signedIn: boolean
  premium: boolean
  /** Hay proveedor de texto de plataforma configurado. */
  available: boolean
  dailyLimit: number
  used: number
  remaining: number
}

export interface EtherAnswer {
  answer: string
  remaining: number
}

export type EtherStatusState = 'loading' | 'ready' | 'error'

export type EtherGate =
  | 'loading'
  | 'error'
  | 'anonymous'
  | 'needsPremium'
  | 'unavailable'
  | 'limit'
  | 'ready'

/** Lo que la interfaz puede mostrar de la puerta de Ether, en un solo lugar. */
export function etherGate(
  status: EtherStatus | null,
  state: EtherStatusState,
): EtherGate {
  if (!status) return state === 'error' ? 'error' : 'loading'
  if (!status.signedIn) return 'anonymous'
  if (!status.premium) return 'needsPremium'
  if (!status.available) return 'unavailable'
  if (status.remaining <= 0) return 'limit'
  return 'ready'
}

export class EtherRequestError extends Error {
  status: number
  code: string
  retryAfter: number | null

  constructor(status: number, code = '', retryAfter: number | null = null) {
    super(code || `ether:${status}`)
    this.name = 'EtherRequestError'
    this.status = status
    this.code = code
    this.retryAfter = retryAfter
  }
}

export type EtherErrorKind =
  | 'signedOut'
  | 'premium'
  | 'limit'
  | 'invalid'
  | 'unavailable'
  | 'provider'
  | 'timeout'
  | 'generic'

const ERROR_KEYS: Record<EtherErrorKind, MessageKey> = {
  signedOut: 'ether.chat.error.signedOut',
  premium: 'ether.chat.error.premium',
  limit: 'ether.chat.error.limit',
  invalid: 'ether.chat.error.invalid',
  unavailable: 'ether.chat.error.unavailable',
  provider: 'ether.chat.error.provider',
  timeout: 'ether.chat.error.timeout',
  generic: 'ether.chat.error.generic',
}

export function etherErrorKind(error: unknown): EtherErrorKind {
  if (!(error instanceof EtherRequestError)) return 'generic'
  switch (error.status) {
    case 401:
      return 'signedOut'
    case 403:
      return 'premium'
    case 422:
      return 'invalid'
    case 429:
      return 'limit'
    case 502:
      return 'provider'
    case 503:
      return 'unavailable'
    case 504:
      return 'timeout'
    default:
      return 'generic'
  }
}

/** Clave del diccionario para un fallo de `/api/ether/ask`. */
export const etherErrorKey = (error: unknown): MessageKey =>
  ERROR_KEYS[etherErrorKind(error)]

export interface SendGate {
  accepted: boolean
  sending: boolean
  remaining: number
}

/** Un mensaje se puede mandar solo si hay consentimiento, cupo y texto útil. */
export function canSendEther(text: string, gate: SendGate): boolean {
  const clean = text.trim()
  return (
    gate.accepted &&
    !gate.sending &&
    gate.remaining > 0 &&
    clean.length >= 1 &&
    clean.length <= ETHER_MAX_MESSAGE
  )
}

/**
 * El consentimiento se recuerda como un booleano local, nada más: no hay
 * mensajes, historial ni identificadores en el navegador.
 */
export function readEtherConsent(): boolean {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage
    return storage?.getItem(ETHER_CONSENT_KEY) === '1'
  } catch {
    return false
  }
}

export function writeEtherConsent(accepted: boolean): void {
  try {
    const storage = (globalThis as { localStorage?: Storage }).localStorage
    if (!storage) return
    if (accepted) storage.setItem(ETHER_CONSENT_KEY, '1')
    else storage.removeItem(ETHER_CONSENT_KEY)
  } catch {
    /* Sin almacenamiento, el consentimiento vale solo para esta apertura. */
  }
}
