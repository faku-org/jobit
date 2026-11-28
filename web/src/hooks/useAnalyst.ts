import type { ContentItem } from '@jobit/worker/content/types'
import { useEffect, useState } from 'react'
import type { MarketHistory } from '../lib/analyst.ts'
import { fetchMarketHistory, isAbortError } from '../lib/api.ts'
import { fetchContent } from '../lib/content.ts'

export interface AnalystState {
  history: MarketHistory | null
  context: ContentItem[]
  status: 'loading' | 'ready' | 'error'
}

/**
 * Lo que mira la vista del analista: la serie diaria del tablero y el contexto
 * externo curado. Los dos son públicos y no llevan nada de nadie, así que se
 * piden al abrir la vista y no se guardan: volver a entrar vuelve a pedirlos.
 * El contexto es un agregado; si falla, la serie se muestra igual.
 */
export function useAnalyst(enabled: boolean): AnalystState {
  const [state, setState] = useState<AnalystState>({
    history: null,
    context: [],
    status: 'loading',
  })

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    setState({ history: null, context: [], status: 'loading' })

    Promise.all([
      fetchMarketHistory(controller.signal),
      fetchContent({ kinds: ['context'], limit: 24 }, controller.signal).catch(
        (cause: unknown) => {
          if (isAbortError(cause)) throw cause
          return { items: [] as ContentItem[] }
        },
      ),
    ])
      .then(([history, content]) =>
        setState({ history, context: content.items, status: 'ready' }),
      )
      .catch((cause: unknown) => {
        if (isAbortError(cause)) return
        setState((current) => ({ ...current, status: 'error' }))
      })

    return () => controller.abort()
  }, [enabled])

  return state
}
