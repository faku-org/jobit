import { useSyncExternalStore } from 'react'

/** Mismo corte que el prefijo `xl:` de Tailwind (80rem). */
const QUERY = '(min-width: 80rem)'

function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

/** True desde `xl`: el escritorio ancho, donde Ether tiene su propia columna. */
export function useAboveXl(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
