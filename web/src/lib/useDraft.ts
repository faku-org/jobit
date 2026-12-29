import { useEffect, useRef } from 'react'

/**
 * Borradores en este navegador: lo que se escribió en un formulario sobrevive
 * a una recarga, por formulario y sin secretos. Contraseñas, códigos (TOTP,
 * de respaldo, de correo) y tokens nunca se guardan, ni aunque el formulario
 * los pase por acá: la lista de claves prohibidas se aplica al guardar y al
 * restaurar.
 */
const PREFIX = 'jobit:draft:'

const FORBIDDEN = new Set([
  'password',
  'repeat',
  'current_password',
  'new_password',
  'code',
  'totp_code',
  'totpCode',
  'secret',
  'token',
  'recovery_code',
  'recovery_codes',
  'codes',
])

export type DraftData = Record<string, string>

/** Saca las claves prohibidas; lo demás queda tal cual. */
export function stripDraftSecrets(data: DraftData): DraftData {
  const out: DraftData = {}
  for (const [key, value] of Object.entries(data)) {
    if (!FORBIDDEN.has(key) && typeof value === 'string') out[key] = value
  }
  return out
}

export function loadDraft(key: string): DraftData | null {
  try {
    const raw = window.localStorage.getItem(`${PREFIX}${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return null
    return stripDraftSecrets(parsed as DraftData)
  } catch {
    return null
  }
}

export function saveDraft(key: string, data: DraftData): void {
  try {
    const clean = stripDraftSecrets(data)
    // Los secretos se sacan antes de guardar; solo quedan campos comunes.
    // codeql[js/clear-text-storage-of-sensitive-data]
    window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(clean))
  } catch {
    /** Sin espacio o sin permiso: el borrador es una comodidad, no un error. */
  }
}

export function clearDraft(key: string): void {
  try {
    window.localStorage.removeItem(`${PREFIX}${key}`)
  } catch {
    /** Igual que arriba. */
  }
}

/**
 * Persiste `data` bajo `key` en cada cambio y lo restaura una sola vez al
 * montar (con `onRestore`). Devolver el borrador restaurado no hace falta:
 * quien llama guarda lo que sobrevive en su propio estado.
 */
export function useDraftForm(
  key: string,
  data: DraftData,
  onRestore: (draft: DraftData) => void,
  enabled = true,
): { clear: () => void } {
  const restored = useRef(false)
  const first = useRef(true)

  useEffect(() => {
    if (!enabled || restored.current) return
    restored.current = true
    const draft = loadDraft(key)
    if (draft && Object.keys(draft).length > 0) onRestore(draft)
    // Solo al montar: restaurar en cada cambio pisaría lo que se escribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled])

  useEffect(() => {
    if (!enabled || !restored.current) return
    if (first.current) {
      first.current = false
      return
    }
    saveDraft(key, data)
  }, [key, data, enabled])

  return {
    clear: () => {
      clearDraft(key)
      first.current = true
    },
  }
}
