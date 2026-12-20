import { AnthropicText } from './anthropic.ts'
import { platformTextKey, platformVoiceKey } from './config.ts'
import { ElevenLabsVoice } from './elevenlabs.ts'
import { hasKeys, loadKey } from './keys.ts'
import type { TextProvider, VoiceProvider } from './types.ts'

/**
 * Qué proveedor atiende a cada empresa.
 *
 * - Con clave propia (BYOK) cargada, se usa esa y no la de JobIt. Si no se
 *   puede descifrar, no hay proveedor: no se cae a la clave de JobIt en
 *   silencio, porque el cobro lo pagaría quien no lo pidió.
 * - Sin clave propia, la de JobIt (`ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`).
 * - Sin ninguna, no hay proveedor y las rutas contestan 503.
 */
export interface Resolved<T> {
  provider: T
  /** Si se usa la clave de la propia empresa y no la de JobIt. */
  byok: boolean
}

interface Override {
  text?: TextProvider
  voice?: VoiceProvider
}

/** Solo los tests: reemplaza a los proveedores reales por falsos. */
let override: Override | null = null

export function useProviders(next: Override): void {
  override = next
}

export function resetProviders(): void {
  override = null
}

export async function textProviderFor(
  companyId: string,
): Promise<Resolved<TextProvider> | null> {
  if (override) {
    return override.text ? { provider: override.text, byok: false } : null
  }

  if (hasKeys(companyId).text) {
    const own = await loadKey(companyId, 'text')
    return own ? { provider: new AnthropicText(own), byok: true } : null
  }

  const shared = platformTextKey()
  return shared ? { provider: new AnthropicText(shared), byok: false } : null
}

/**
 * Proveedor de texto de plataforma para funciones que no son de una empresa
 * (el asistente Ether de cuentas de usuario): solo la clave de JobIt, sin BYOK
 * de empresa. Respeta el override de los tests igual que el resto.
 */
export function platformTextProvider(): Resolved<TextProvider> | null {
  if (override) {
    return override.text ? { provider: override.text, byok: false } : null
  }

  const shared = platformTextKey()
  return shared ? { provider: new AnthropicText(shared), byok: false } : null
}

/**
 * Proveedor de texto para la clave propia de quien visita: viaja en el pedido,
 * se usa para esa llamada y no se guarda ni se loguea. No toca la base ni la
 * clave de JobIt.
 */
export function visitorTextProvider(key: string): Resolved<TextProvider> {
  return { provider: new AnthropicText(key), byok: true }
}

export async function voiceProviderFor(
  companyId: string,
): Promise<Resolved<VoiceProvider> | null> {
  if (override) {
    return override.voice ? { provider: override.voice, byok: false } : null
  }

  if (hasKeys(companyId).voice) {
    const own = await loadKey(companyId, 'voice')
    return own ? { provider: new ElevenLabsVoice(own), byok: true } : null
  }

  const shared = platformVoiceKey()
  return shared ? { provider: new ElevenLabsVoice(shared), byok: false } : null
}

/** Qué hay disponible para esa empresa, sin armar ningún cliente. */
export async function availability(
  companyId: string,
): Promise<{ text: boolean; voice: boolean }> {
  const [text, voice] = await Promise.all([
    textProviderFor(companyId),
    voiceProviderFor(companyId),
  ])
  return { text: text !== null, voice: voice !== null }
}
