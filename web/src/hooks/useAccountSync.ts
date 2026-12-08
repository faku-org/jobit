import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react'
import { type Privacy, allows } from '../lib/privacy.ts'
import type { SessionUser } from '../lib/session.ts'
import { disableSync, mergeSynced, pullSync, pushSync } from '../lib/sync.ts'
import { type JobPrefs, readSynced } from './useJobPrefs.ts'

export interface AccountSync {
  /** Si la cuenta tiene el sync prendido. */
  enabled: boolean
  /** Si ya se preguntó: hasta entonces el interruptor no miente. */
  known: boolean
  /** Privacidad apaga el sync en este navegador: el interruptor de la cuenta
   * cuenta lo que la cuenta tiene, no lo que este navegador puede mandar. */
  blocked: boolean
  busy: boolean
  error: string
  enable: () => Promise<void>
  disable: () => Promise<void>
}

/** Lo que se espera después del último cambio antes de mandarlo: escribir en
 * cada tecla sería un viaje por letra. */
const DEBOUNCE_MS = 1500

/**
 * Llevar los datos de la persona entre navegadores, atado a la cuenta.
 *
 * Es opt-in: si la cuenta no tiene nada guardado, no se manda nada hasta que
 * alguien lo prenda. Al entrar, si ya estaba prendido, se baja, se mezcla con
 * lo de este navegador y se vuelve a subir lo mezclado.
 */
export function useAccountSync(
  prefs: JobPrefs,
  user: SessionUser | null,
  ready: boolean,
  privacy: Privacy,
): AccountSync {
  const { synced, applySynced } = prefs
  const [enabled, setEnabled] = useState(false)
  const [known, setKnown] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lastSent = useRef('')
  /** Solo el id: la identidad del objeto cambia al editar la cuenta y no hay
   * que volver a bajar por eso. */
  const userId = user?.id ?? null
  /** Sin permiso de privacidad no hay ni bajada ni subida: la cuenta puede
   * tenerlo prendido y este navegador no mandar nada igual. */
  const allowed = allows(privacy, 'sync')

  /** Se lee el estado más nuevo sin que el efecto dependa de él: si no, cada
   * cambio dispararía otra bajada. */
  const mergeRemote = useEffectEvent((payload: unknown) => {
    if (payload) applySynced(mergeSynced(synced, readSynced(payload)))
    setEnabled(true)
  })

  /** `privacy` se recalcula cuando cambia el perfil, y bajar mezcla y reescribe
   * el perfil: si el efecto dependiera del objeto, cada bajada pediría la
   * siguiente sin parar hasta el 429. Alcanza con `allowed`, que es lo único que
   * decide si se baja. */
  const pull = useEffectEvent(() => pullSync(privacy))

  useEffect(() => {
    if (!ready) return
    if (!userId || !allowed) {
      setEnabled(false)
      setKnown(true)
      lastSent.current = ''
      return
    }

    let alive = true
    setKnown(false)
    void pull().then((result) => {
      if (!alive) return
      setKnown(true)
      if (!result.ok) {
        setError(result.error)
        return
      }
      if (!result.value.enabled) return
      mergeRemote(result.value.payload)
    })

    return () => {
      alive = false
    }
  }, [ready, userId, allowed])

  /** Mientras está prendido, cada cambio se manda con una pausa. */
  useEffect(() => {
    if (!allowed || !enabled || !known || !user) return
    const payload = JSON.stringify(synced)
    if (payload === lastSent.current) return

    const timer = setTimeout(() => {
      lastSent.current = payload
      void pushSync(synced, privacy).then((sent) => {
        if (sent.ok) {
          setError('')
          return
        }
        /** Que el cambio no haya viajado se dice: antes fallaba en silencio y
         * el otro navegador nunca se enteraba. */
        lastSent.current = ''
        setError(sent.error)
      })
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [allowed, enabled, known, user, synced, privacy])

  const enable = useCallback(async () => {
    if (!allows(privacy, 'sync')) return
    setBusy(true)
    setError('')
    try {
      const remote = await pullSync(privacy)
      if (!remote.ok) {
        setError(remote.error)
        return
      }
      const merged = remote.value.payload
        ? mergeSynced(synced, readSynced(remote.value.payload))
        : synced
      applySynced(merged)
      lastSent.current = JSON.stringify(merged)

      const sent = await pushSync(merged, privacy)
      if (!sent.ok) {
        setError(sent.error)
        return
      }
      setKnown(true)
      setEnabled(true)
    } finally {
      setBusy(false)
    }
  }, [synced, applySynced, privacy])

  const disable = useCallback(async () => {
    setBusy(true)
    setError('')
    try {
      const result = await disableSync()
      if (!result.ok) {
        setError(result.error)
        return
      }
      lastSent.current = ''
      setEnabled(false)
    } finally {
      setBusy(false)
    }
  }, [])

  return { enabled, known, blocked: !allowed, busy, error, enable, disable }
}
