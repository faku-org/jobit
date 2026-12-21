import type * as MapLibreGL from 'maplibre-gl'
import { createContext, useContext } from 'react'

export type MapLibreModule = typeof MapLibreGL

type MapContextValue = {
  map: MapLibreGL.Map | null
  mapLib: MapLibreModule | null
  isLoaded: boolean
}

export const MapContext = createContext<MapContextValue | null>(null)

export function useMap(): MapContextValue {
  const context = useContext(MapContext)
  if (!context) throw new Error('useMap must be used within a Map component')
  return context
}

export function useMapLib(): MapLibreModule {
  const { mapLib } = useMap()
  if (!mapLib) throw new Error('useMapLib must be used within a Map component')
  return mapLib
}
