import type * as MapLibreGL from 'maplibre-gl'
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Search } from '../../lib/icons.tsx'
import {
  type MapBounds,
  type MapCompany,
  type MapFeatureCollection,
  type MapJob,
  companiesGeoJson,
  jobsGeoJson,
  sameBounds,
} from '../../lib/mapSearch.ts'
import { MAP_STYLES } from '../../lib/mapConfig.ts'
import { useT } from '../../hooks/useLocale.ts'
import { Map as MapBase, MapControls } from './Map.tsx'
import { useMap } from './map-context.ts'

type LayerSpec = Parameters<MapLibreGL.Map['addLayer']>[0]
type SourceSpec = Parameters<MapLibreGL.Map['addSource']>[1]
type GeoData = Parameters<MapLibreGL.GeoJSONSource['setData']>[0]

const toGeoData = (data: MapFeatureCollection): GeoData =>
  data as unknown as GeoData

const token = (name: string, fallback: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
  fallback

/** El tema de la app vive en `<html data-theme>`; el mapa lo sigue. */
function useDocumentTheme(): 'light' | 'dark' {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  useEffect(() => {
    const read = () =>
      setTheme(
        document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
      )
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])
  return theme
}

function companyPinImage(): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No canvas context for the company pin')
  const panel = token('--color-panel', '#0d47a1')
  const onpanel = token('--color-onpanel', '#ffffff')
  const surface = token('--color-surface', '#ffffff')

  ctx.beginPath()
  ctx.arc(32, 32, 26, 0, Math.PI * 2)
  ctx.fillStyle = panel
  ctx.fill()
  ctx.lineWidth = 5
  ctx.strokeStyle = surface
  ctx.stroke()

  /* Edificio simple, del mismo blanco que el texto. */
  ctx.fillStyle = onpanel
  ctx.fillRect(21, 24, 12, 20)
  ctx.fillRect(35, 16, 9, 28)
  ctx.fillRect(19, 44, 28, 4)
  ctx.fillStyle = panel
  for (const y of [28, 34, 40]) {
    ctx.fillRect(23, y, 3, 3)
    ctx.fillRect(29, y, 3, 3)
  }
  for (const y of [21, 28, 35]) {
    ctx.fillRect(37, y, 2.5, 3)
    ctx.fillRect(41, y, 2.5, 3)
  }
  return ctx.getImageData(0, 0, 64, 64)
}

export interface MapFocusJob {
  id: string
  at: number
}

interface MapCanvasProps {
  jobs: readonly MapJob[]
  companies: readonly MapCompany[]
  selectedJobId: string | null
  focusJob: MapFocusJob | null
  onSelectJob: (job: MapJob) => void
  onSelectCompany: (company: MapCompany) => void
  area: MapBounds | null
  onAreaChange: (bounds: MapBounds | null) => void
  children?: ReactNode
}

function MapCanvas({
  jobs,
  companies,
  selectedJobId,
  focusJob,
  onSelectJob,
  onSelectCompany,
  area,
  onAreaChange,
  children,
}: MapCanvasProps) {
  const t = useT()
  const theme = useDocumentTheme()
  const { map, mapLib, isLoaded } = useMap()

  const jobsGeo = useMemo(() => jobsGeoJson(jobs), [jobs])
  const companiesGeo = useMemo(() => companiesGeoJson(companies), [companies])
  const jobById = useMemo(
    () => new Map(jobs.map((job) => [job.id, job])),
    [jobs],
  )
  const companyBySlug = useMemo(
    () => new Map(companies.map((company) => [company.slug, company])),
    [companies],
  )
  const jobsGeoRef = useRef(jobsGeo)
  const companiesGeoRef = useRef(companiesGeo)
  const jobByIdRef = useRef(jobById)
  const companyBySlugRef = useRef(companyBySlug)
  const callbacksRef = useRef({ onSelectJob, onSelectCompany })
  useEffect(() => {
    jobsGeoRef.current = jobsGeo
  }, [jobsGeo])
  useEffect(() => {
    companiesGeoRef.current = companiesGeo
  }, [companiesGeo])
  useEffect(() => {
    jobByIdRef.current = jobById
  }, [jobById])
  useEffect(() => {
    companyBySlugRef.current = companyBySlug
  }, [companyBySlug])
  useEffect(() => {
    callbacksRef.current = { onSelectJob, onSelectCompany }
  }, [onSelectJob, onSelectCompany])

  const [viewport, setViewport] = useState<MapBounds | null>(null)
  const areaRef = useRef(area)
  useEffect(() => {
    areaRef.current = area
  }, [area])

  /* Fuentes, capas y datos. Si el estilo se recarga (cambio de tema), las
   * capas desaparecen y este efecto las vuelve a poner con los datos al día. */
  useEffect(() => {
    if (!map || !mapLib || !isLoaded) return

    const brand100 = token('--color-brand-100', '#bbdefb')
    const brand300 = token('--color-brand-300', '#64b5f6')
    const brand500 = token('--color-brand-500', '#2196f3')
    const brand700 = token('--color-brand-700', '#1976d2')
    const brand900 = token('--color-brand-900', '#0d47a1')
    const surface = token('--color-surface', '#ffffff')
    const panel = token('--color-panel', '#0d47a1')
    const onpanel = token('--color-onpanel', '#ffffff')

    if (!map.hasImage('jobit-company')) {
      try {
        map.addImage('jobit-company', companyPinImage(), { pixelRatio: 2 })
      } catch {
        /* Si el canvas no está disponible (entorno raro), las empresas se
         * dibujan igual como círculos sin icono. */
      }
    }
    const hasPin = map.hasImage('jobit-company')

    const existingJobs = map.getSource('map-jobs') as
      | MapLibreGL.GeoJSONSource
      | undefined
    if (existingJobs) existingJobs.setData(toGeoData(jobsGeoRef.current))
    else
      map.addSource('map-jobs', {
        type: 'geojson',
        data: toGeoData(jobsGeoRef.current),
      } as SourceSpec)

    const existingCompanies = map.getSource('map-companies') as
      | MapLibreGL.GeoJSONSource
      | undefined
    if (existingCompanies)
      existingCompanies.setData(toGeoData(companiesGeoRef.current))
    else
      map.addSource('map-companies', {
        type: 'geojson',
        data: toGeoData(companiesGeoRef.current),
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 46,
      } as SourceSpec)

    if (!map.getLayer('map-jobs-heat')) {
      map.addLayer({
        id: 'map-jobs-heat',
        type: 'heatmap',
        source: 'map-jobs',
        paint: {
          'heatmap-weight': 1,
          'heatmap-intensity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            5,
            0.5,
            12,
            2.2,
          ],
          'heatmap-radius': [
            'interpolate',
            ['linear'],
            ['zoom'],
            5,
            10,
            10,
            22,
            15,
            38,
          ],
          'heatmap-color': [
            'interpolate',
            ['linear'],
            ['heatmap-density'],
            0,
            'rgba(33, 150, 243, 0)',
            0.2,
            brand100,
            0.45,
            brand300,
            0.65,
            brand500,
            0.85,
            brand700,
            1,
            brand900,
          ],
          'heatmap-opacity': [
            'interpolate',
            ['linear'],
            ['zoom'],
            12,
            0.85,
            15,
            0.35,
          ],
        },
      } as LayerSpec)
    }

    if (!map.getLayer('map-jobs-points')) {
      map.addLayer({
        id: 'map-jobs-points',
        type: 'circle',
        source: 'map-jobs',
        paint: {
          'circle-radius': 4.5,
          'circle-color': panel,
          'circle-stroke-color': surface,
          'circle-stroke-width': 1.5,
          'circle-opacity': ['interpolate', ['linear'], ['zoom'], 12, 0, 13, 1],
        },
      } as LayerSpec)
    }

    if (!map.getLayer('map-companies-cluster')) {
      map.addLayer({
        id: 'map-companies-cluster',
        type: 'circle',
        source: 'map-companies',
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': panel,
          'circle-stroke-color': surface,
          'circle-stroke-width': 2,
          'circle-radius': ['step', ['get', 'point_count'], 14, 2, 18, 6, 24],
          'circle-opacity': 0.92,
        },
      } as LayerSpec)
    }

    if (!map.getLayer('map-companies-cluster-count')) {
      map.addLayer({
        id: 'map-companies-cluster-count',
        type: 'symbol',
        source: 'map-companies',
        filter: ['has', 'point_count'],
        layout: {
          'text-field': ['get', 'point_count_abbreviated'],
          'text-size': 12,
          'text-font': ['Open Sans Regular'],
        },
        paint: { 'text-color': onpanel },
      } as LayerSpec)
    }

    if (hasPin && !map.getLayer('map-companies-point')) {
      map.addLayer({
        id: 'map-companies-point',
        type: 'symbol',
        source: 'map-companies',
        filter: ['!', ['has', 'point_count']],
        layout: {
          'icon-image': 'jobit-company',
          'icon-size': 0.875,
          'icon-allow-overlap': true,
        },
      } as LayerSpec)
    }
    if (!hasPin && !map.getLayer('map-companies-dot')) {
      /* Respaldo sin canvas: las empresas siguen visibles como puntos. */
      map.addLayer({
        id: 'map-companies-dot',
        type: 'circle',
        source: 'map-companies',
        filter: ['!', ['has', 'point_count']],
        paint: {
          'circle-color': panel,
          'circle-radius': 5,
          'circle-stroke-color': surface,
          'circle-stroke-width': 1.5,
        },
      } as LayerSpec)
    }
  }, [map, mapLib, isLoaded, theme, jobsGeo, companiesGeo])

  /* Resalta el punto elegido desde la lista o desde el mapa. */
  useEffect(() => {
    if (!map || !isLoaded) return
    const selected = selectedJobId ?? ''
    if (map.getLayer('map-jobs-points')) {
      map.setPaintProperty('map-jobs-points', 'circle-radius', [
        'case',
        ['==', ['get', 'id'], selected],
        7,
        4.5,
      ])
      map.setPaintProperty('map-jobs-points', 'circle-stroke-width', [
        'case',
        ['==', ['get', 'id'], selected],
        2.5,
        1.5,
      ])
      map.setPaintProperty('map-jobs-points', 'circle-stroke-color', [
        'case',
        ['==', ['get', 'id'], selected],
        token('--color-ink', '#0d47a1'),
        token('--color-surface', '#ffffff'),
      ])
    }
  }, [map, isLoaded, selectedJobId, theme])

  /* Elegir una oferta con acción explícita (tarjeta, punto o botón) la acerca
   * en el mapa; pasar el mouse por la lista solo resalta el punto. */
  useEffect(() => {
    if (!map || !isLoaded || !focusJob) return
    const job = jobByIdRef.current.get(focusJob.id)
    if (!job) return
    map.easeTo({
      center: [job.lng, job.lat],
      zoom: Math.max(map.getZoom(), 12),
      duration: 350,
    })
  }, [map, isLoaded, focusJob])

  /* Movimiento del mapa: guarda la zona visible y los clics de capas. */
  useEffect(() => {
    if (!map) return
    const readBounds = () => {
      const bounds = map.getBounds()
      setViewport({
        west: Number(bounds.getWest().toFixed(5)),
        south: Number(bounds.getSouth().toFixed(5)),
        east: Number(bounds.getEast().toFixed(5)),
        north: Number(bounds.getNorth().toFixed(5)),
      })
    }
    readBounds()
    map.on('moveend', readBounds)

    const onClick = (event: { point: MapLibreGL.PointLike }) => {
      const layers = [
        'map-companies-point',
        'map-companies-dot',
        'map-companies-cluster',
        'map-jobs-points',
      ].filter((id): id is string => map.getLayer(id) !== undefined)
      if (layers.length === 0) return
      const features = map.queryRenderedFeatures(event.point, { layers })
      const top = features[0]
      if (!top) return
      const props = top.properties ?? {}
      const coords = (
        top.geometry as unknown as {
          coordinates?: [number, number]
        }
      )?.coordinates
      if (
        top.layer.id === 'map-companies-point' ||
        top.layer.id === 'map-companies-dot'
      ) {
        const company = companyBySlugRef.current.get(String(props.slug ?? ''))
        if (company) callbacksRef.current.onSelectCompany(company)
        return
      }
      if (top.layer.id === 'map-companies-cluster') {
        const source = map.getSource('map-companies') as
          | MapLibreGL.GeoJSONSource
          | undefined
        const clusterId = Number(props.cluster_id ?? -1)
        if (source && coords && clusterId >= 0) {
          void source.getClusterExpansionZoom(clusterId).then((zoom) => {
            map.easeTo({
              center: coords,
              zoom: Math.min(zoom + 0.2, 16),
              duration: 350,
            })
          })
        }
        return
      }
      if (top.layer.id === 'map-jobs-points') {
        const job = jobByIdRef.current.get(String(props.id ?? ''))
        if (job) callbacksRef.current.onSelectJob(job)
      }
    }
    const onPointerMove = (event: { point: MapLibreGL.PointLike }) => {
      const layers = [
        'map-companies-point',
        'map-companies-dot',
        'map-companies-cluster',
        'map-jobs-points',
      ].filter((id): id is string => map.getLayer(id) !== undefined)
      const hit = layers.length
        ? map.queryRenderedFeatures(event.point, { layers }).length > 0
        : false
      map.getCanvas().style.cursor = hit ? 'pointer' : ''
    }
    map.on('click', onClick)
    map.on('mousemove', onPointerMove)
    return () => {
      map.off('moveend', readBounds)
      map.off('click', onClick)
      map.off('mousemove', onPointerMove)
    }
  }, [map])

  const moved = !sameBounds(viewport, area)

  return (
    <>
      <MapControls />
      {moved && viewport ? (
        <button
          className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-sky/60 bg-surface px-3.5 py-2 text-xs font-medium text-ink shadow-[var(--shadow-card)] transition-colors hover:border-brand hover:bg-mist max-md:min-h-11"
          type="button"
          onClick={() => onAreaChange(viewport)}
        >
          <Search aria-hidden className="size-3.5" />
          {t('map.area.search')}
        </button>
      ) : null}
      {children}
    </>
  )
}

export interface SearchMapProps {
  jobs: readonly MapJob[]
  companies: readonly MapCompany[]
  selectedJobId: string | null
  focusJob: MapFocusJob | null
  onSelectJob: (job: MapJob) => void
  onSelectCompany: (company: MapCompany) => void
  area: MapBounds | null
  onAreaChange: (bounds: MapBounds | null) => void
  children?: ReactNode
}

/** Mapa de búsqueda: heat map de ofertas y clusters de empresas (estilo mapcn). */
export function SearchMap(props: SearchMapProps) {
  const theme = useDocumentTheme()
  const t = useT()

  return (
    <div
      aria-label={t('map.a11y')}
      className="relative h-full w-full overflow-hidden rounded-2xl border border-sky/50 bg-surface shadow-[var(--shadow-hairline)]"
      role="region"
    >
      <MapBase
        center={[-56.0, -32.75]}
        styles={MAP_STYLES}
        theme={theme}
        zoom={6.4}
      >
        <MapCanvas {...props} />
      </MapBase>
    </div>
  )
}
