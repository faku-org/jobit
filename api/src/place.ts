import { COMMUTE_2026 } from '@jobit/worker/commute'
import type { Job } from './types.ts'

export { directionsUrl, uberUrl, type TravelMode } from '@jobit/worker/commute'

/**
 * Dónde queda el trabajo, para el bloque "Dónde se trabaja" de la ficha. Las
 * coordenadas las agrega el geocodificado del feed (`job.geo`); acá se leen
 * como opcionales y se validan, porque el feed es un archivo y no un contrato.
 *
 * Los enlaces abren la app de un tercero (Google Maps, Uber) recién cuando la
 * persona los toca. La estimación de tiempo y costo se hace en el navegador con
 * la ubicación de quien mira (isla de la ficha) y el origen no pasa por acá.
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

const comma = (value: number): string => String(value).replace('.', ',')

/** Referencia de tarifas para la ficha sin JavaScript: sale de la misma tabla
 * que usa la estimación en el navegador. */
export function commuteFareNote(): string {
  const p = COMMUTE_2026
  return `Boleto STM (1 hora): $${p.busFare} · Taxi (tarifa diurna): $${comma(p.taxiFlagDrop)} de bajada + $${comma(p.taxiPer100m)} cada 100 m · Nafta: $${comma(p.fuelPerLitre)} por litro`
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
