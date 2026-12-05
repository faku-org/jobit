/**
 * Contratos de las herramientas de IA para empresas.
 *
 * Dos interfaces, una por capacidad: texto y voz. Las rutas y los módulos de
 * negocio (borradores, FAQ, video) solo conocen estas interfaces; qué proveedor
 * hay detrás (Anthropic, ElevenLabs, un falso en los tests) se decide en
 * `providers.ts`.
 */

/** Un pasaje que el modelo puede citar. El id viaja de vuelta en `cited`. */
export interface TextSource {
  id: string
  title: string
  text: string
}

export interface TextRequest {
  system: string
  prompt: string
  /** Lo único de lo que el modelo puede sacar datos, si el caso lo pide. */
  sources?: TextSource[]
  maxTokens?: number
}

export interface TextResult {
  text: string
  /** Ids de `sources` que el texto cita con marcas `[n]`. */
  cited: string[]
  model: string
  provider: string
  /** El modelo cortó por largo: el texto puede venir incompleto. */
  truncated: boolean
}

export interface TextProvider {
  readonly name: string
  readonly model: string
  generate(request: TextRequest): Promise<TextResult>
}

export interface VoiceRequest {
  text: string
}

export interface VoiceResult {
  audio: Uint8Array
  contentType: string
  model: string
  provider: string
}

export interface VoiceProvider {
  readonly name: string
  readonly model: string
  synthesize(request: VoiceRequest): Promise<VoiceResult>
}

/**
 * Por qué falló un proveedor. La ruta decide el código HTTP según esto; el
 * mensaje nunca lleva la clave ni lo que el proveedor devolvió.
 */
export type AiErrorKind =
  | 'unconfigured'
  | 'auth'
  | 'rate'
  | 'unavailable'
  | 'timeout'
  | 'status'
  | 'refused'
  | 'malformed'
  | 'empty'

export class AiError extends Error {
  readonly kind: AiErrorKind
  readonly status: number | null

  constructor(
    kind: AiErrorKind,
    message: string,
    status: number | null = null,
  ) {
    super(message)
    this.name = 'AiError'
    this.kind = kind
    this.status = status
  }
}
