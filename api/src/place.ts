import type { Job } from './types.ts'

/**
 * Dónde queda el trabajo, para el bloque "Dónde se trabaja" de la ficha. Las
 * coordenadas las agrega el geocodificado del feed (`job.geo`); acá se leen
 * como opcionales y se validan, porque el feed es un archivo y no un contrato.
 *
 * Nada de esto calcula rutas ni precios: son enlaces que abren la app de un
 * tercero (Google Maps, Uber) cuando la persona los toca.
 */
export interface JobGeo {
  lat: number
  lng: number
  label: string
  source: 'places' | 'address'
  place_id: string | null
}

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** Las coordenadas de la oferta, o `null` si no hay o no son de este planeta. */
export function jobGeo(job: Job): JobGeo | null {
  const geo: unknown = (job as Job & { geo?: unknown }).geo
  if (typeof geo !== 'object' || geo === null) return null
  const raw = geo as Record<string, unknown>
  if (!finite(raw.lat) || !finite(raw.lng)) return null
  if (Math.abs(raw.lat) > 90 || Math.abs(raw.lng) > 180) return null

  return {
    lat: raw.lat,
    lng: raw.lng,
    label: typeof raw.label === 'string' ? raw.label.trim() : '',
    source: raw.source === 'places' ? 'places' : 'address',
    place_id: typeof raw.place_id === 'string' ? raw.place_id : null,
  }
}

export type TravelMode = 'transit' | 'driving'

/** "Cómo llegar": Google Maps con el destino puesto. Ahí se ven los ómnibus, el
 * precio y el tráfico. Con coordenadas apunta al punto; sin ellas, a la
 * dirección tal cual la publicó la oferta. */
export function directionsUrl(
  destination: JobGeo | string,
  mode: TravelMode,
): string {
  const target =
    typeof destination === 'string'
      ? destination
      : `${destination.lat},${destination.lng}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}&travelmode=${mode}`
}

/** "Pedir un Uber": el enlace universal de Uber con la salida en la ubicación de
 * quien lo abre y el destino en el trabajo. Uber muestra el precio y deja
 * reservar. Solo con coordenadas. */
export function uberUrl(geo: JobGeo, nickname: string): string {
  const query = new URLSearchParams({
    action: 'setPickup',
    pickup: 'my_location',
    'dropoff[latitude]': String(geo.lat),
    'dropoff[longitude]': String(geo.lng),
    'dropoff[nickname]': nickname,
  })
  return `https://m.uber.com/ul/?${query.toString()}`
}

/** Lo que la oferta dice del lugar: el texto del bloque y qué se le ofrece. */
export type PlaceState =
  /** Hay punto en el mapa: botón de mapa, cómo llegar y Uber. */
  | { kind: 'geo'; text: string; geo: JobGeo }
  /** Hay dirección pero no coordenadas: enlace externo y cómo llegar. */
  | { kind: 'address'; text: string }
  /** Ni punto ni dirección ni ciudad: una empresa que no publica dónde. */
  | { kind: 'none' }
  /** La oferta nombra al menos ciudad o departamento: no se agrega bloque. */
  | { kind: 'region' }

export function placeState(job: Job, place: string | null): PlaceState {
  const geo = jobGeo(job)
  if (geo) return { kind: 'geo', text: place ?? (geo.label || ''), geo }
  if (place) return { kind: 'address', text: place }
  return job.city || job.department ? { kind: 'region' } : { kind: 'none' }
}
