import type { ExchangeRate } from '@jobit/worker/business-indicators'
import { useEffect, useState } from 'react'
import { fetchRates } from '../lib/api.ts'

interface State {
  rates: ExchangeRate[] | null
  status: 'loading' | 'ready' | 'error'
}

/** Las cotizaciones del BCU, que la API pide y guarda en memoria. */
export function useRates(): State & { retry: () => void } {
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<State>({ rates: null, status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchRates(controller.signal)
      .then((rates) => setState({ rates, status: 'ready' }))
      .catch(() => {
        if (!controller.signal.aborted)
          setState({ rates: null, status: 'error' })
      })
    return () => controller.abort()
  }, [attempt])

  return {
    ...state,
    retry: () => {
      setState({ rates: null, status: 'loading' })
      setAttempt((current) => current + 1)
    },
  }
}
