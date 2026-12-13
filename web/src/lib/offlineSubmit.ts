/**
 * Enviar sin conexión no es un error: se espera a que vuelva y se reintenta
 * con espera creciente. La tarea se corre una sola vez por intento y quien
 * llama deshabilita el envío mientras tanto, así que no se duplican
 * submissions; el alta de empresa suma además su clave de idempotencia.
 */

export const OFFLINE_MAX_ATTEMPTS = 8

/** Espera entre reintentos: 1s, 2s, 4s… con tope en 15s. */
export function retryDelayMs(attempt: number): number {
  return Math.min(15_000, 1000 * 2 ** Math.max(0, attempt - 1))
}

/** ¿El fallo es «no llegó al servidor» y vale la pena reintentar? */
export function isNetworkFailure(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false)
    return true
  if (error instanceof TypeError) return true
  const message = error instanceof Error ? error.message : ''
  return /failed to fetch|networkerror|load failed/i.test(message)
}

export const isOnlineNow = (): boolean =>
  typeof navigator === 'undefined' || navigator.onLine !== false

function waitForOnline(): Promise<void> {
  if (isOnlineNow()) return Promise.resolve()
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener('online', done)
      clearInterval(timer)
      resolve()
    }
    /** El evento `online` no siempre llega (p. ej. al volver de una
     * emulación): se mira el estado cada medio segundo además de escucharlo. */
    const timer = setInterval(() => {
      if (isOnlineNow()) done()
    }, 500)
    window.addEventListener('online', done)
  })
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

export interface OfflineSubmitState {
  /** Hay un envío esperado porque no hay conexión (o el servidor no respondió). */
  pending: boolean
}

/**
 * Corre `task`; si no hay conexión —o el servidor no responde—, queda
 * esperando y reintenta cuando vuelve, con backoff, hasta `maxAttempts`.
 * Errores del servidor (validación, credenciales) se propagan al instante.
 */
export async function submitWithRetry<T>(
  task: () => Promise<T>,
  options: {
    onPending?: (pending: boolean) => void
    maxAttempts?: number
  } = {},
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? OFFLINE_MAX_ATTEMPTS
  let attempt = 0
  for (;;) {
    attempt += 1
    if (!isOnlineNow()) {
      options.onPending?.(true)
      await waitForOnline()
    }
    try {
      const result = await task()
      options.onPending?.(false)
      return result
    } catch (error) {
      if (!isNetworkFailure(error) || attempt >= maxAttempts) {
        options.onPending?.(false)
        throw error
      }
      options.onPending?.(true)
      await sleep(retryDelayMs(attempt))
      await waitForOnline()
    }
  }
}
