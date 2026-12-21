import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  BYOK_EVENT,
  BYOK_STORAGE_KEY,
  type AiKeys,
  type AiProvider,
  aiKeyFor,
  loadAiKeys,
} from '../lib/byok.ts'

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BYOK_STORAGE_KEY) onChange()
  }
  window.addEventListener(BYOK_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(BYOK_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** La clave propia de un proveedor en este navegador, reactiva al guardarla. */
export function useAiKey(provider: AiProvider): string {
  return useSyncExternalStore(
    subscribe,
    () => aiKeyFor(provider),
    () => '',
  )
}

/** Todas las claves del navegador; se refresca al guardar o quitar una. */
export function useAiKeys(): AiKeys {
  const [keys, setKeys] = useState<AiKeys>(() => loadAiKeys())
  useEffect(() => subscribe(() => setKeys(loadAiKeys())), [])
  return keys
}
