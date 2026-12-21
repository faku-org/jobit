import { useEffect, useRef, useState } from 'react'
import { fetchMapJobs, isAbortError, jobsQueryKey } from '../lib/api.ts'
import type { JobsQueryOptions } from '../lib/api.ts'
import type { MapJob } from '../lib/mapSearch.ts'

export type MapJobsStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface MapJobsState {
  jobs: MapJob[]
  total: number
  status: MapJobsStatus
  error: string | null
  retry: () => void
}

interface State {
  key: string
  jobs: MapJob[]
  total: number
  status: MapJobsStatus
  error: string | null
}

/**
 * Trae los puntos del mapa para la consulta del tablero. Una sola respuesta
 * compacta reemplaza la paginación de la lista: el mapa y la lista sincronizada
 * del modo mapa trabajan sobre los mismos puntos y el mismo orden.
 */
export function useMapJobs(
  options: JobsQueryOptions,
  active: boolean,
): MapJobsState {
  const key = jobsQueryKey(options)
  const optionsRef = useRef(options)
  useEffect(() => {
    optionsRef.current = options
  }, [options])
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>(() => ({
    key: '',
    jobs: [],
    total: 0,
    status: 'idle',
    error: null,
  }))

  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    // Refrescar la clave consultada muestra los puntos anteriores como carga.
    // eslint-disable-next-line react/set-state-in-effect
    setState((current) => ({
      ...current,
      key,
      status: 'loading',
      error: null,
    }))
    fetchMapJobs(optionsRef.current, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return
        setState({
          key,
          jobs: response.jobs,
          total: response.total,
          status: 'ready',
          error: null,
        })
      })
      .catch((cause: unknown) => {
        if (isAbortError(cause)) return
        setState((current) => ({
          ...current,
          key,
          status: 'error',
          error: cause instanceof Error ? cause.message : 'Error desconocido',
        }))
      })
    return () => controller.abort()
  }, [active, key, attempt])

  const stale = state.key !== key

  /** Mientras llega la consulta nueva se conservan los puntos anteriores: así
   * el mapa no se desmonta ni pierde la zona que la persona está mirando. */
  return {
    jobs: state.jobs,
    total: state.total,
    status: !active ? 'idle' : stale ? 'loading' : state.status,
    error: stale ? null : state.error,
    retry: () => setAttempt((value) => value + 1),
  }
}
