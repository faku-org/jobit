import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  BLOCKED,
  cancelPairing,
  claimPairing,
  clearLink,
  createPairing,
  loadLink,
  newCode,
  newLinkKey,
  normalizeCode,
  pullLinked,
  pushLinked,
  saveLink,
  unlinkRemote,
} from '../lib/deviceSync.ts'
import { type Privacy, allows } from '../lib/privacy.ts'
import { type Outcome, mergeSynced } from '../lib/sync.ts'
import { useT } from './useLocale.ts'
import { type JobPrefs, readSynced } from './useJobPrefs.ts'

/** Un código que se está mostrando en la PC. */
export interface ActivePairing {
  code: string
  /** Epoch en ms, solo para la cuenta regresiva: el que vence es el servidor. */
  expiresAt: number
}

/** Lo último que pasó y la persona tiene que saber. */
export type DeviceNotice = '' | 'joined' | 'claimed' | 'expired'

export interface DeviceSync {
  linked: boolean
  /** Privacidad apaga la sincronización: no sale nada y no se puede iniciar. */
  blocked: boolean
  busy: boolean
  error: string
  pairing: ActivePairing | null
  notice: DeviceNotice
  startPairing: () => Promise<void>
  cancelPairing: () => Promise<void>
  claim: (raw: string) => Promise<boolean>
  unlink: () => Promise<void>
}

/** Lo que se espera después del último cambio antes de mandarlo. */
const DEBOUNCE_MS = 1500
/** Cada cuánto la PC mira si el celular ya canjeó el código. */
const POLL_MS = 4000

const failure = (result: Outcome<unknown>, fallback: string): string =>
  result.ok ? '' : result.error === BLOCKED ? fallback : result.error

/**
 * Llevar los datos entre dispositivos sin cuenta (`docs/sync-dispositivos.md`).
 *
 * Es opt-in: no hay enlace hasta que alguien muestra un código en un equipo o
 * tipea el de otro. Con enlace, al abrir y al volver a la pestaña se baja, se
 * mezcla con `mergeSynced` y, mientras haya cambios, se sube con una pausa.
 * Sin permiso de privacidad no se manda nada: el enlace queda dormido.
 */
export function useDeviceSync(prefs: JobPrefs, privacy: Privacy): DeviceSync {
  const t = useT()
  const { synced, applySynced } = prefs
  const [linkKey, setLinkKey] = useState<string | null>(() => loadLink())
  const [pairing, setPairing] = useState<ActivePairing | null>(null)
  const [notice, setNotice] = useState<DeviceNotice>('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [known, setKnown] = useState(false)
  const lastSent = useRef('')
  /** La versión del blob cuando se creó el código: si cambia, lo usaron. */
  const baseVersion = useRef(0)
  const allowed = allows(privacy, 'sync')

  /** Baja, mezcla y aplica. Devuelve la versión, o `null` si no pudo. Lo que
   * no descifra no se aplica: nunca se pisa lo local con algo sin validar. */
  const pull = useEffectEvent(async (key: string): Promise<number | null> => {
    const result = await pullLinked(privacy, key, {
      unreadable: t('deviceSync.error.unreadable'),
    })
    if (!result.ok) {
      setError(failure(result, t('deviceSync.blocked')))
      return null
    }
    if (result.value.state !== null) {
      const remote = readSynced(result.value.state)
      const merged = mergeSynced(synced, remote)
      applySynced(merged)
      if (JSON.stringify(merged) === JSON.stringify(remote)) {
        lastSent.current = JSON.stringify(merged)
      }
    }
    return result.value.version
  })

  /** Al abrir y al volver a la pestaña. */
  useEffect(() => {
    if (!linkKey || !allowed) {
      setKnown(false)
      return
    }
    let alive = true
    const refresh = () => {
      void pull(linkKey).then((version) => {
        if (alive && version !== null) setKnown(true)
      })
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [linkKey, allowed])

  /** Mientras hay enlace, cada cambio se manda con una pausa. */
  useEffect(() => {
    if (!linkKey || !allowed || !known) return
    const payload = JSON.stringify(synced)
    if (payload === lastSent.current) return

    const timer = setTimeout(() => {
      lastSent.current = payload
      void pushLinked(privacy, linkKey, synced).then((result) => {
        if (!result.ok) lastSent.current = ''
      })
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [linkKey, allowed, known, synced, privacy])

  const expire = useEffectEvent(() => {
    setPairing(null)
    setNotice('expired')
  })

  const claimed = useEffectEvent(async (key: string) => {
    await pull(key)
    setPairing(null)
    setNotice('claimed')
  })

  /** Mientras el código está a la vista: lo usaron, o venció. */
  useEffect(() => {
    if (!pairing || !linkKey || !allowed) return
    const timeout = setTimeout(
      () => expire(),
      Math.max(0, pairing.expiresAt - Date.now()),
    )
    const poll = setInterval(() => {
      void pullLinked(privacy, linkKey, {
        unreadable: t('deviceSync.error.unreadable'),
      }).then((result) => {
        if (result.ok && result.value.version > baseVersion.current) {
          void claimed(linkKey)
        }
      })
    }, POLL_MS)

    return () => {
      clearTimeout(timeout)
      clearInterval(poll)
    }
  }, [pairing, linkKey, allowed, privacy, t])

  const startPairing = useCallback(async () => {
    if (!allowed) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const key = linkKey ?? newLinkKey()
      const code = newCode()

      /* Primero el estado, para que el celular tenga algo que bajar. */
      const sent = await pushLinked(privacy, key, synced)
      if (!sent.ok) {
        setError(failure(sent, t('deviceSync.blocked')))
        return
      }
      const created = await createPairing(privacy, key, code)
      if (!created.ok) {
        setError(failure(created, t('deviceSync.blocked')))
        return
      }

      if (!linkKey) {
        saveLink(key)
        setLinkKey(key)
      }
      lastSent.current = JSON.stringify(synced)
      baseVersion.current = sent.value.version
      setKnown(true)
      setPairing({
        code,
        expiresAt: Date.now() + created.value.ttl_seconds * 1000,
      })
    } catch {
      setError(t('deviceSync.error.network'))
    } finally {
      setBusy(false)
    }
  }, [allowed, linkKey, privacy, synced, t])

  const cancel = useCallback(async () => {
    const current = pairing
    setPairing(null)
    if (current) await cancelPairing(privacy, current.code).catch(() => {})
  }, [pairing, privacy])

  const claim = useCallback(
    async (raw: string): Promise<boolean> => {
      if (!allowed) return false
      setError('')
      setNotice('')
      const code = normalizeCode(raw)
      if (!code) {
        setError(t('deviceSync.error.format'))
        return false
      }

      setBusy(true)
      try {
        const result = await claimPairing(privacy, code, {
          invalid: t('deviceSync.error.claim'),
        })
        if (!result.ok) {
          setError(
            result.error === BLOCKED
              ? t('deviceSync.blocked')
              : t('deviceSync.error.claim'),
          )
          return false
        }

        saveLink(result.value)
        setLinkKey(result.value)
        setNotice('joined')
        return true
      } catch {
        setError(t('deviceSync.error.network'))
        return false
      } finally {
        setBusy(false)
      }
    },
    [allowed, privacy, t],
  )

  /** Borra la clave siempre; el blob del servidor, solo si privacidad deja. */
  const unlink = useCallback(async () => {
    const key = linkKey
    setBusy(true)
    setError('')
    try {
      clearLink()
      setLinkKey(null)
      setKnown(false)
      setPairing(null)
      setNotice('')
      lastSent.current = ''
      if (key) await unlinkRemote(privacy, key).catch(() => {})
    } finally {
      setBusy(false)
    }
  }, [linkKey, privacy])

  return {
    linked: linkKey !== null,
    blocked: !allowed,
    busy,
    error,
    pairing,
    notice,
    startPairing,
    cancelPairing: cancel,
    claim,
    unlink,
  }
}
