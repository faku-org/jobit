import { useEffect, useState } from 'react'
import { DEFAULT_COUNTRY } from '@jobit/worker/countries'
import { sourceCoversCountry } from '@jobit/worker/sources/capabilities'
import { type Privacy, allows } from '../lib/privacy.ts'
import { apiSource } from '../lib/sources/index.ts'
import type { SourceSettings } from '../lib/sources/types.ts'
import type { Job } from '../lib/types.ts'
import type { FeedResult } from '../lib/feed.ts'

export interface ApiSourcesState {
  jobs: Job[]
  /** One entry per source asked, with its fate in a code the panel translates. */
  results: FeedResult[]
  loading: boolean
}

/**
 * Pide las ofertas a las fuentes por API que la persona encendió, desde su
 * navegador y con su clave. La clave no sale de acá salvo hacia el proxy
 * propio, que no la guarda.
 *
 * Una fuente que falla se cuenta y se salta: igual que un feed roto, no
 * tiene que llevarse la lista entera.
 */
/** Lo que dispara una nueva consulta: fuente, clave e interruptor. */
export const enabledSourcesKey = (sources: SourceSettings[]): string =>
  JSON.stringify(
    sources.map((source) => ({
      id: source.id,
      key: source.key,
      enabled: source.enabled,
    })),
  )

export function useApiSources(
  sources: SourceSettings[],
  privacy: Privacy,
  country = DEFAULT_COUNTRY,
): ApiSourcesState {
  /** Pedir ofertas a un tercero es lo mismo que un feed: la privacidad manda. */
  const reading = allows(privacy, 'feeds')
  const enabled = reading
    ? sources.filter(
        (source) =>
          source.enabled &&
          (source.key.trim() !== '' ||
            apiSource(source.id)?.sharedKey === true) &&
          sourceCoversCountry(source.id, country),
      )
    : []
  /** Se vuelve a pedir solo cuando cambia la fuente, su clave o su interruptor. */
  const key = enabledSourcesKey(enabled)

  const [state, setState] = useState<ApiSourcesState>({
    jobs: [],
    results: [],
    loading: false,
  })

  useEffect(() => {
    const list: SourceSettings[] = JSON.parse(key)
    if (list.length === 0) {
      setState({ jobs: [], results: [], loading: false })
      return
    }

    let live = true
    const controller = new AbortController()
    setState((current) => ({ ...current, loading: true }))

    Promise.all(
      list.map(async (source) => {
        const adapter = apiSource(source.id)
        if (!adapter) {
          return { feedId: source.id, jobs: [], error: 'formato_raro' }
        }
        const result = await adapter.search(
          source.key,
          controller.signal,
          country,
        )
        return {
          feedId: source.id,
          jobs: result.jobs,
          error: result.error,
        }
      }),
    ).then((results) => {
      if (!live) return
      setState({
        jobs: results.flatMap((result) => result.jobs),
        results,
        loading: false,
      })
    })

    return () => {
      live = false
      controller.abort()
    }
  }, [key, reading, privacy, country])

  return state
}
