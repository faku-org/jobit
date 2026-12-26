/**
 * Configuración de las herramientas de IA, toda desde el entorno.
 *
 * Cada proveedor está activo solo si su clave está: sin `ANTHROPIC_API_KEY` no
 * hay texto y sin `ELEVENLABS_API_KEY` no hay voz. Las rutas contestan 503 y
 * la web no muestra las herramientas. Las claves no se leen acá: las lee
 * `providers.ts` y no salen de ahí.
 */
const envString = (name: string): string | undefined => {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

const envInt = (name: string, fallback: number, max: number): number => {
  const configured = Number(envString(name))
  return Number.isInteger(configured) && configured > 0
    ? Math.min(configured, max)
    : fallback
}

export const DEFAULT_TEXT_MODEL = 'claude-haiku-5-5'
export const DEFAULT_ANTHROPIC_URL = 'https://api.anthropic.com'
export const DEFAULT_ELEVENLABS_URL = 'https://api.elevenlabs.io'
export const DEFAULT_VOICE_MODEL = 'eleven_multilingual_v2'
/** Una voz de la biblioteca de ElevenLabs; se cambia con ELEVENLABS_VOICE_ID. */
export const DEFAULT_VOICE_ID = 'JBFqnCBsd6RMkjVDRZzb'

export const textModel = (): string =>
  envString('AI_MODEL') ?? DEFAULT_TEXT_MODEL
export const anthropicUrl = (): string =>
  (envString('ANTHROPIC_BASE_URL') ?? DEFAULT_ANTHROPIC_URL).replace(/\/+$/, '')
export const elevenLabsUrl = (): string =>
  (envString('ELEVENLABS_BASE_URL') ?? DEFAULT_ELEVENLABS_URL).replace(
    /\/+$/,
    '',
  )
export const voiceModel = (): string =>
  envString('ELEVENLABS_MODEL') ?? DEFAULT_VOICE_MODEL
export const voiceId = (): string =>
  envString('ELEVENLABS_VOICE_ID') ?? DEFAULT_VOICE_ID

export const platformTextKey = (): string | undefined =>
  envString('ANTHROPIC_API_KEY')
export const platformVoiceKey = (): string | undefined =>
  envString('ELEVENLABS_API_KEY')

/** Tiempo máximo de espera al proveedor, en ms. */
export const aiTimeout = (): number => envInt('AI_TIMEOUT_MS', 45_000, 120_000)

/** Tope diario por empresa y por herramienta. Se cuentan los pedidos que
 * llegan al proveedor: lo que sale de la caché no gasta. */
export const AI_KINDS = ['draft', 'faq', 'voice'] as const
export type AiKind = (typeof AI_KINDS)[number]

const DEFAULT_DAILY: Record<AiKind, number> = { draft: 40, faq: 300, voice: 6 }
const DAILY_ENV: Record<AiKind, string> = {
  draft: 'AI_DAILY_DRAFTS',
  faq: 'AI_DAILY_FAQ',
  voice: 'AI_DAILY_VOICE',
}

export const dailyLimit = (kind: AiKind): number =>
  envInt(DAILY_ENV[kind], DEFAULT_DAILY[kind], 100_000)

/** Tope diario por cuenta de usuario para el asistente Ether (#270). */
export const etherDailyLimit = (): number => envInt('AI_DAILY_ETHER', 20, 1_000)

export const cacheTtlMs = (): number =>
  envInt('AI_CACHE_TTL_MS', 60 * 60_000, 24 * 60 * 60_000)
