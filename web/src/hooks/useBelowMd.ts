import { useSyncExternalStore } from 'react'

/** Mismo corte que el prefijo `md:` de Tailwind (48rem). */
const QUERY = '(max-width: 47.99rem)'

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** True debajo de `md`: el teléfono, donde los filtros viven en una hoja. */
export function useBelowMd(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
