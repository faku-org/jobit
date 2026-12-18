import { useCallback, useEffect, useRef, useState } from 'react'
import { submitWithRetry } from './offlineSubmit.ts'

export type SaveState = 'idle' | 'saving' | 'saved' | 'pending' | 'error'

export interface AutosaveOptions<T> {
  /** El valor actual del formulario o área. Se compara por JSON. */
  value: T
  /** Guardado real; puede fallar por red (se reintenta solo) o por servidor. */
  save: (value: T) => Promise<void>
  /** Espera corta después del último cambio antes de guardar. */
  delay?: number
  /** Si es `false` no se guarda todavía (campos inválidos a medio escribir). */
  enabled?: boolean
  /** Se llama cuando el servidor rechaza el guardado (sesión vencida, etc.). */
  onError?: (cause: unknown) => void
}

/**
 * Guardado automático de un área: espera corta tras el último cambio, estado
 * visible, reintento y cola sin conexión (`submitWithRetry`). Al salir de la
 * sección con cambios sin guardar, los manda igual: cambiar de sección no
 * pierde lo editado.
 */
export function useAutosave<T>({
  value,
  save,
  delay = 700,
  enabled = true,
  onError,
}: AutosaveOptions<T>): { state: SaveState; retry: () => void } {
  const serialized = JSON.stringify(value)
  const [state, setState] = useState<SaveState>('idle')
  const savedRef = useRef(serialized)
  const valueRef = useRef(value)
  const saveRef = useRef(save)
  const errorRef = useRef(onError)
  const enabledRef = useRef(enabled)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const runIdRef = useRef(0)
  const queueRef = useRef<Promise<void>>(Promise.resolve())

  useEffect(() => {
    valueRef.current = value
  }, [value])
  useEffect(() => {
    saveRef.current = save
  }, [save])
  useEffect(() => {
    errorRef.current = onError
  }, [onError])
  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  /** Los guardados van en fila: uno lento no pisa al siguiente. */
  const run = useCallback((next: T, snapshot: string) => {
    const id = ++runIdRef.current
    setState('saving')
    const call = () =>
      submitWithRetry(() => saveRef.current(next), {
        onPending: (pending) => {
          if (runIdRef.current === id) setState(pending ? 'pending' : 'saving')
        },
      })
    queueRef.current = queueRef.current.catch(() => {}).then(call)
    queueRef.current.then(
      () => {
        savedRef.current = snapshot
        if (runIdRef.current === id) setState('saved')
      },
      (cause: unknown) => {
        if (runIdRef.current === id) setState('error')
        errorRef.current?.(cause)
      },
    )
  }, [])

  useEffect(() => {
    if (!enabled) {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      return
    }
    if (serialized === savedRef.current) return
    setState('saving')
    if (timerRef.current) clearTimeout(timerRef.current)
    const snapshot = serialized
    timerRef.current = setTimeout(() => {
      timerRef.current = null
      run(valueRef.current, snapshot)
    }, delay)
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [serialized, enabled, delay, run])

  useEffect(
    () => () => {
      const snapshot = JSON.stringify(valueRef.current)
      if (!enabledRef.current || snapshot === savedRef.current) return
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
      run(valueRef.current, snapshot)
    },
    [run],
  )

  const retry = useCallback(() => {
    const snapshot = JSON.stringify(valueRef.current)
    if (!enabledRef.current || snapshot === savedRef.current) return
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    run(valueRef.current, snapshot)
  }, [run])

  return { state, retry }
}
