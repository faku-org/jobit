/**
 * Mapa de MapLibre con la forma de mapcn: <Map>, <MapMarker> + <MarkerContent>
 * y <MapControls>.
 *
 * Origen: mapcn (https://github.com/AnmolSaini16/mapcn), src/registry/map.tsx.
 * Licencia MIT, Copyright (c) 2025 Anmoldeep Singh. Se copió a mano y se
 * recortó a lo que usa la ficha de una oferta (mapa, marcador y zoom); no se
 * trajeron las rutas, el GeoJSON, los arcos, los clusters ni los popups.
 *
 * Cambios respecto del original:
 * - Colores y bordes con los tokens de `theme.css` en lugar de los de shadcn;
 *   `cn` es un join simple y los íconos son los de `lib/icons.tsx` (RuneIcons).
 * - El tema llega siempre por la prop `theme` (la isla sigue al sistema): no se
 *   lee la clase `dark` del documento.
 * - El worker de MapLibre se sirve desde nuestro propio build (`?url`) en vez
 *   de bajarlo de unpkg.com: nada sale a un tercero salvo los tiles.
 * - La atribución va siempre a la vista (no compacta).
 * - Textos accesibles por `useT`.
 *
 * Los tiles son de CARTO (datos de OpenStreetMap): se piden recién cuando
 * este módulo se monta, que es cuando la persona toca "Ver en el mapa".
 */
import type * as MapLibreGL from 'maplibre-gl'
import type { MarkerOptions } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { Minus, Plus } from '../../lib/icons.tsx'
import {
  type ReactNode,
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useT } from '../../hooks/useLocale.ts'

type MapLibreModule = typeof MapLibreGL

const cn = (...parts: (string | false | null | undefined)[]): string =>
  parts.filter(Boolean).join(' ')

let maplibrePromise: Promise<MapLibreModule> | null = null

function loadMapLibre(): Promise<MapLibreModule> {
  maplibrePromise ??= import('maplibre-gl')
    .then((lib) => {
      if (!lib.getWorkerUrl()) lib.setWorkerUrl(workerUrl)
      return lib
    })
    .catch((error: unknown) => {
      maplibrePromise = null
      throw error
    })
  return maplibrePromise
}

const defaultStyles = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
}

type Theme = 'light' | 'dark'

type MapContextValue = {
  map: MapLibreGL.Map | null
  mapLib: MapLibreModule | null
  isLoaded: boolean
}

const MapContext = createContext<MapContextValue | null>(null)

function useMap(): MapContextValue {
  const context = useContext(MapContext)
  if (!context) throw new Error('useMap must be used within a Map component')
  return context
}

function useMapLib(): MapLibreModule {
  const { mapLib } = useMap()
  if (!mapLib) throw new Error('useMapLib must be used within a Map component')
  return mapLib
}

type MapRef = MapLibreGL.Map

type MapProps = {
  children?: ReactNode
  /** Clases del contenedor. */
  className?: string
  /** Claro u oscuro: cambia el estilo de los tiles. */
  theme: Theme
} & Omit<MapLibreGL.MapOptions, 'container' | 'style'>

function DefaultLoader() {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/60">
      <div className="flex gap-1">
        <span className="size-1.5 animate-pulse rounded-full bg-muted/60" />
        <span className="size-1.5 animate-pulse rounded-full bg-muted/60 [animation-delay:150ms]" />
        <span className="size-1.5 animate-pulse rounded-full bg-muted/60 [animation-delay:300ms]" />
      </div>
    </div>
  )
}

const Map = forwardRef<MapRef, MapProps>(function Map(
  { children, className, theme, ...props },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [mapLib, setMapLib] = useState<MapLibreModule | null>(null)
  const [mapInstance, setMapInstance] = useState<MapLibreGL.Map | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [isStyleLoaded, setIsStyleLoaded] = useState(false)
  const currentStyleRef = useRef<string | null>(null)

  const initRef = useRef({ props, theme })
  initRef.current = { props, theme }

  useImperativeHandle(ref, () => mapInstance as MapLibreGL.Map, [mapInstance])

  useEffect(() => {
    let cancelled = false
    let map: MapLibreGL.Map | undefined

    loadMapLibre()
      .then((lib) => {
        if (cancelled || !containerRef.current) return
        const { props, theme } = initRef.current
        const style = defaultStyles[theme]
        currentStyleRef.current = style

        const instance = new lib.Map({
          container: containerRef.current,
          style,
          renderWorldCopies: false,
          /* La atribución de OpenStreetMap y CARTO queda siempre visible. */
          attributionControl: { compact: false },
          ...props,
        })
        if (!instance.painter) throw new lib.GPUInitializationError({}, null)
        map = instance

        instance.on('load', () => setIsLoaded(true))
        instance.on('style.load', () => setIsStyleLoaded(true))

        setMapLib(lib)
        setMapInstance(instance)
      })
      /* Se relanza al renderizar para que lo agarre un error boundary. */
      .catch((error: unknown) => {
        if (cancelled) return
        setMapInstance(() => {
          throw error
        })
      })

    return () => {
      cancelled = true
      if (!map) return
      map.remove()
      setIsLoaded(false)
      setIsStyleLoaded(false)
      setMapInstance(null)
    }
  }, [])

  /* Un cambio de tema recarga el estilo completo (sin diff) para que
   * `style.load` dispare siempre. */
  useEffect(() => {
    if (!mapInstance) return
    const next = defaultStyles[theme]
    if (currentStyleRef.current === next) return
    currentStyleRef.current = next
    setIsStyleLoaded(false)
    mapInstance.setStyle(next, { diff: false })
  }, [mapInstance, theme])

  const contextValue = useMemo(
    () => ({ map: mapInstance, mapLib, isLoaded: isLoaded && isStyleLoaded }),
    [mapInstance, mapLib, isLoaded, isStyleLoaded],
  )

  return (
    <MapContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={cn('relative h-full w-full', className)}
      >
        {!isLoaded && <DefaultLoader />}
        {mapInstance && children}
      </div>
    </MapContext.Provider>
  )
})

type MarkerContextValue = {
  marker: MapLibreGL.Marker
  map: MapLibreGL.Map | null
}

const MarkerContext = createContext<MarkerContextValue | null>(null)

function useMarkerContext(): MarkerContextValue {
  const context = useContext(MarkerContext)
  if (!context)
    throw new Error('Marker components must be used within MapMarker')
  return context
}

type MapMarkerProps = {
  /** Longitud del marcador. */
  longitude: number
  /** Latitud del marcador. */
  latitude: number
  children: ReactNode
} & Omit<MarkerOptions, 'element'>

function MapMarker({
  longitude,
  latitude,
  children,
  ...markerOptions
}: MapMarkerProps) {
  const { map } = useMap()
  const { Marker } = useMapLib()

  const marker = useMemo(
    () =>
      new Marker({
        ...markerOptions,
        element: document.createElement('div'),
      }).setLngLat([longitude, latitude]),
    // El marcador se crea una vez; la posición se sincroniza abajo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  useEffect(() => {
    if (!map) return
    marker.addTo(map)
    return () => {
      marker.remove()
    }
  }, [map, marker])

  useEffect(() => {
    const current = marker.getLngLat()
    if (current.lng !== longitude || current.lat !== latitude)
      marker.setLngLat([longitude, latitude])
  }, [marker, longitude, latitude])

  return (
    <MarkerContext.Provider value={{ marker, map }}>
      {children}
    </MarkerContext.Provider>
  )
}

function DefaultMarkerIcon() {
  return (
    <div className="size-5 rounded-full border-[3px] border-surface bg-brand shadow-[var(--shadow-card)] ring-2 ring-brand/40" />
  )
}

type MarkerContentProps = {
  /** Contenido propio del marcador; sin él, un punto de la paleta. */
  children?: ReactNode
  className?: string
}

function MarkerContent({ children, className }: MarkerContentProps) {
  const { marker } = useMarkerContext()

  return createPortal(
    <div className={cn('relative', className)}>
      {children || <DefaultMarkerIcon />}
    </div>,
    marker.getElement(),
  )
}

function ControlButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void
  label: string
  children: ReactNode
}) {
  return (
    <button
      aria-label={label}
      className="flex size-9 pointer-coarse:size-11 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 text-ink transition-colors first:rounded-t-md last:rounded-b-md hover:bg-wash focus-visible:ring-2 focus-visible:ring-brand focus-visible:focus-visible:ring-inset"
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  )
}

/** Acercar y alejar. El resto de los controles de mapcn (brújula, ubicación,
 * pantalla completa) no se trajo: la ficha no los usa. */
function MapControls({ className }: { className?: string }) {
  const { map } = useMap()
  const t = useT()

  const zoomIn = useCallback(() => {
    map?.zoomTo(map.getZoom() + 1, { duration: 300 })
  }, [map])
  const zoomOut = useCallback(() => {
    map?.zoomTo(map.getZoom() - 1, { duration: 300 })
  }, [map])

  return (
    <div className={cn('absolute top-2 right-2 z-10', className)}>
      <div className="flex flex-col divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface shadow-[var(--shadow-hairline)]">
        <ControlButton label={t('map.zoomIn')} onClick={zoomIn}>
          <Plus aria-hidden className="size-4" />
        </ControlButton>
        <ControlButton label={t('map.zoomOut')} onClick={zoomOut}>
          <Minus aria-hidden className="size-4" />
        </ControlButton>
      </div>
    </div>
  )
}

export { Map, MapControls, MapMarker, MarkerContent }
export type { MapRef, Theme }
