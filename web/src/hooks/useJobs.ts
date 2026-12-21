import {
  startTransition,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  type JobsQueryOptions,
  MAX_PAGE,
  PAGE_SIZE,
  fetchJobs,
  isAbortError,
  jobsQueryKey,
} from '../lib/api.ts'
import { boardVersion, subscribeBoard } from '../lib/board.ts'
import { isStale, readJobs, writeJobs } from '../lib/jobsCache.ts'
import type { Job } from '../lib/types.ts'

type Status = 'loading' | 'loadingMore' | 'ready' | 'error'

interface JobsState {
  jobs: Job[]
  total: number
  status: Status
  hasMore: boolean
  /** La última página de más falló. El tablero deja de traerla sola al llegar
   * al final (si no, con el final a la vista, la pediría sin parar) y queda el
   * botón para reintentar a mano. */
  moreFailed: boolean
  loadMore: () => void
  /** Vuelve a pedir la primera página después de un error. */
  retry: () => void
}

/** Lo que falta pedir. `append` distingue traer más de volver a traer. */
interface Pending {
  offset: number
  limit: number
  append: boolean
}

export interface BoardState {
  key: string
  options: JobsQueryOptions
  /** La tanda de ofertas que estas filas describen. */
  version: string
  jobs: Job[]
  total: number
  pending: Pending | null
  status: Status
  moreFailed: boolean
}

/**
 * El arranque de una consulta: lo que ya se había traído si está guardado, y
 * el pedido que haga falta. Una consulta ya vista se pinta entera de una y sin
 * esqueleto; si quedó vieja se revalida atrás, pidiendo la misma profundidad
 * que tenía para no perder las páginas que se habían cargado.
 */
function begin(
  key: string,
  options: JobsQueryOptions,
  version: string,
): BoardState {
  const hit = readJobs(key)

  if (hit === undefined) {
    return {
      key,
      options,
      version,
      jobs: [],
      total: 0,
      pending: { offset: 0, limit: PAGE_SIZE, append: false },
      status: 'loading',
      moreFailed: false,
    }
  }

  return {
    key,
    options,
    version,
    jobs: hit.jobs,
    total: hit.total,
    pending: isStale(hit)
      ? { offset: 0, limit: Math.min(hit.jobs.length, MAX_PAGE), append: false }
      : null,
    status: 'ready',
    moreFailed: false,
  }
}

/**
 * Lo que hay que cambiar cuando cambió la consulta o la tanda del tablero.
 * `null` significa que el estado ya describe las dos cosas.
 *
 * La primera respuesta de `/api/meta` estrena la versión (`''` -> `scraped_at`)
 * apenas se monta la app, y suele llegar antes que `/api/jobs`. Si el pedido
 * de ofertas todavía está en vuelo, ya trae la tanda que se está sirviendo:
 * se anota la versión sin reemplazar el `pending` ni dejar que el efecto
 * limpie el `AbortController` y aborte el primer pedido. Abortarlo hacía que
 * el cliente cerrara la conexión (Nginx lo registra como 499) y volviera a
 * pedir lo mismo, justo en el render de un buscador.
 */
export function resync(
  state: BoardState,
  key: string,
  options: JobsQueryOptions,
  version: string,
): BoardState | null {
  if (state.key !== key) return begin(key, options, version)
  if (state.version === version) return null
  if (state.version === '' && state.pending !== null)
    return { ...state, version }
  return begin(key, options, version)
}

/**
 * Fetches a page of jobs whenever the query changes, and appends pages on
 * loadMore. Lo ya traído se guarda por consulta, así que volver a una pestaña
 * es instantáneo en vez de empezar de cero.
 *
 * `enabled` holds the request without unmounting anything: while the intro
 * owns the screen there is nobody to show a list to, and the answers it is
 * collecting are half of the query it would be asking with.
 */
export function useJobs(options: JobsQueryOptions, enabled = true): JobsState {
  const key = jobsQueryKey(options)
  /** Cuando la API pasa a servir otra tanda, lo guardado ya se tiró y esto
   * vuelve a arrancar la consulta que se esté mirando: es lo que hace que una
   * oferta nueva aparezca sin recargar la página. */
  const version = useSyncExternalStore(subscribeBoard, boardVersion)
  const [state, setState] = useState<BoardState>(() =>
    begin(key, options, version),
  )

  const next = resync(state, key, options, version)
  if (next !== null) setState(next)

  const { key: asked, options: sent, pending } = state

  useEffect(() => {
    if (!enabled || pending === null) return

    const controller = new AbortController()

    fetchJobs(
      { ...sent, offset: pending.offset, limit: pending.limit },
      controller.signal,
    )
      .then((response) => {
        /** A page is fifty cards: as a transition React can split the render
         * across frames instead of blocking the tab while it mounts them. */
        startTransition(() => {
          setState((current) => {
            if (current.key !== asked) return current
            const jobs = pending.append
              ? [...current.jobs, ...response.jobs]
              : response.jobs
            writeJobs(asked, jobs, response.total)
            return {
              ...current,
              jobs,
              total: response.total,
              pending: null,
              status: 'ready',
              moreFailed: false,
            }
          })
        })
      })
      .catch((cause: unknown) => {
        if (isAbortError(cause)) return
        setState((current) => {
          if (current.key !== asked) return current
          /** Una revalidación que falla no borra lo que se está mirando: la
           * lista guardada sigue siendo verdad hasta que se pruebe lo otro. */
          if (current.jobs.length > 0)
            return {
              ...current,
              pending: null,
              status: 'ready',
              moreFailed: pending.append,
            }
          return {
            ...current,
            pending: null,
            status: 'error',
          }
        })
      })

    return () => controller.abort()
  }, [asked, sent, pending, enabled])

  return {
    jobs: state.jobs,
    total: state.total,
    status: state.status,
    hasMore: state.jobs.length < state.total,
    moreFailed: state.moreFailed,
    loadMore: () =>
      setState((current) =>
        current.pending !== null
          ? current
          : {
              ...current,
              status: 'loadingMore',
              moreFailed: false,
              pending: {
                offset: current.jobs.length,
                limit: PAGE_SIZE,
                append: true,
              },
            },
      ),
    retry: () =>
      setState((current) =>
        current.pending !== null
          ? current
          : {
              ...current,
              status: 'loading',
              pending: { offset: 0, limit: PAGE_SIZE, append: false },
            },
      ),
  }
}
