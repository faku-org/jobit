/**
 * Claves propias de IA en el navegador (BYOK de quien busca trabajo).
 *
 * - Viven solo en `localStorage`, una por proveedor. No se mandan a la cuenta,
 *   no entran al sync ni a los eventos, y nunca se guardan en el servidor.
 * - En cada pedido que use un modelo viajan en un header (`x-ai-key`) y se usan
 *   para esa llamada; la API no las guarda ni las loguea.
 * - Sin clave se sigue usando el proveedor de la oferta cuando lo tiene.
 */
export const BYOK_STORAGE_KEY = 'jobit.byok.v1'
/** Evento local para que otras partes de la app se enteren al guardar/quitarla. */
export const BYOK_EVENT = 'jobit:byok'
export const AI_KEY_HEADER = 'x-ai-key'

export const AI_PROVIDERS = ['anthropic', 'elevenlabs'] as const
export type AiProvider = (typeof AI_PROVIDERS)[number]
export type AiKeys = Partial<Record<AiProvider, string>>

const MIN_KEY = 8
const MAX_KEY = 300

const isProvider = (value: string): value is AiProvider =>
  (AI_PROVIDERS as readonly string[]).includes(value)

/** Mismo formato que acepta la API: sin espacios y de largo acotado. */
export function isValidAiKey(raw: string): boolean {
  const key = raw.trim()
  return key.length >= MIN_KEY && key.length <= MAX_KEY && !/\s/.test(key)
}

export function readAiKeys(raw: string | null): AiKeys {
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return {}
    const keys: AiKeys = {}
    for (const provider of AI_PROVIDERS) {
      const value = (parsed as Record<string, unknown>)[provider]
      if (typeof value !== 'string') continue
      const key = value.trim()
      if (isValidAiKey(key)) keys[provider] = key
    }
    return keys
  } catch {
    return {}
  }
}

function storageOrNull(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

function notify(): void {
  if (
    typeof window === 'undefined' ||
    typeof window.dispatchEvent !== 'function'
  )
    return
  try {
    window.dispatchEvent(new Event(BYOK_EVENT))
  } catch {
    /** Un navegador sin eventos no deja de ser un navegador. */
  }
}

export function loadAiKeys(
  storage: Pick<Storage, 'getItem'> | null = storageOrNull(),
): AiKeys {
  if (!storage) return {}
  try {
    return readAiKeys(storage.getItem(BYOK_STORAGE_KEY))
  } catch {
    return {}
  }
}

export function aiKeyFor(
  provider: AiProvider,
  storage: Pick<Storage, 'getItem'> | null = storageOrNull(),
): string {
  return loadAiKeys(storage)[provider] ?? ''
}

/** Guarda la clave de un proveedor en este navegador. `false` si no se pudo. */
export function saveAiKey(
  provider: AiProvider,
  raw: string,
  storage: Pick<Storage, 'setItem' | 'getItem'> | null = storageOrNull(),
): boolean {
  const key = raw.trim()
  if (!isProvider(provider) || !isValidAiKey(key) || !storage) return false
  try {
    const next = { ...loadAiKeys(storage), [provider]: key }
    storage.setItem(BYOK_STORAGE_KEY, JSON.stringify(next))
    notify()
    return true
  } catch {
    return false
  }
}

export function removeAiKey(
  provider: AiProvider,
  storage: Pick<
    Storage,
    'setItem' | 'getItem' | 'removeItem'
  > | null = storageOrNull(),
): boolean {
  if (!isProvider(provider) || !storage) return false
  try {
    const next = { ...loadAiKeys(storage) }
    delete next[provider]
    if (Object.keys(next).length === 0) {
      storage.removeItem(BYOK_STORAGE_KEY)
    } else {
      storage.setItem(BYOK_STORAGE_KEY, JSON.stringify(next))
    }
    notify()
    return true
  } catch {
    return false
  }
}
