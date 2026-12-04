import { useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import './job.css'
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
} from '../components/map/Map.tsx'
import { useT } from '../hooks/useLocale.ts'
import { DEFAULT_LOCALE, isLocale } from '../lib/i18n.ts'

export interface Place {
  lat: number
  lng: number
}

const DARK = '(prefers-color-scheme: dark)'

/** La ficha sigue al sistema, no al tema guardado en la app; el mapa igual. */
function useSystemTheme(): 'light' | 'dark' {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(DARK)
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    () => (window.matchMedia(DARK).matches ? 'dark' : 'light'),
    () => 'light',
  )
}

function PlaceMap({ lat, lng }: Place) {
  const theme = useSystemTheme()
  const t = useT()

  return (
    <div
      aria-label={t('map.label')}
      className="h-64 overflow-hidden rounded-xl border border-line"
      role="region"
    >
      <Map center={[lng, lat]} theme={theme} zoom={15}>
        <MapMarker latitude={lat} longitude={lng}>
          <MarkerContent />
        </MapMarker>
        <MapControls />
      </Map>
    </div>
  )
}

/**
 * Despliega el mapa en el hueco de la ficha. Se llama recién cuando la persona
 * toca "Ver en el mapa": ese toque es el permiso, y es cuando el mapa pide los
 * tiles a CARTO. Antes no se importa nada de esto.
 */
export function mountMap(slot: HTMLElement, place: Place): void {
  /* El idioma de la interfaz, si la persona usa JobIt en este navegador. */
  try {
    const raw = localStorage.getItem('jobit.prefs.v1')
    const locale = raw
      ? (JSON.parse(raw) as { display?: { locale?: unknown } }).display?.locale
      : null
    if (isLocale(locale) && locale !== DEFAULT_LOCALE)
      document.documentElement.dataset.locale = locale
  } catch {
    /* sin preferencias guardadas: español */
  }

  slot.dataset.theme = window.matchMedia(DARK).matches ? 'dark' : 'light'
  window.matchMedia(DARK).addEventListener('change', (event) => {
    slot.dataset.theme = event.matches ? 'dark' : 'light'
  })

  createRoot(slot).render(<PlaceMap {...place} />)
}
