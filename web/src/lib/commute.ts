/**
 * Ayudas de la web para el bloque de traslado a la oferta. Las fórmulas, las
 * tarifas y los enlaces viven en `@jobit/worker/commute`; acá se lee la
 * ubicación de la oferta y se arma el texto del destino para Google Maps.
 *
 * El origen de la persona solo existe en la memoria del navegador mientras el
 * bloque está abierto: no se guarda ni se manda a JobIt.
 */
import type { Locale } from './i18n.ts'
import { htmlLang } from './i18n.ts'
import type { Geo, Job } from './types.ts'

export {
  COMMUTE_2026,
  commuteEstimate,
  commuteForDistance,
  directionsUrl,
  haversineKm,
  streetKm,
  uberUrl,
  type CommuteEstimate,
  type GeoPoint,
  type TravelMode,
} from '@jobit/worker/commute'

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** Las coordenadas de la oferta, o `null` si no hay o no son de este planeta. */
export function jobGeoPoint(job: Job): Geo | null {
  const raw: unknown = job.geo
  if (typeof raw !== 'object' || raw === null) return null
  const geo = raw as Record<string, unknown>
  if (!finite(geo.lat) || !finite(geo.lng)) return null
  if (Math.abs(geo.lat) > 90 || Math.abs(geo.lng) > 180) return null
  return {
    lat: geo.lat,
    lng: geo.lng,
    label: typeof geo.label === 'string' ? geo.label.trim() : '',
    source: geo.source === 'places' ? 'places' : 'address',
    place_id: typeof geo.place_id === 'string' ? geo.place_id : '',
  }
}

/** Dirección de respaldo para los enlaces cuando la oferta no trae punto. */
export function commuteDestination(job: Job): string {
  const place = [job.city, job.department].filter(Boolean)
  return place.length > 0 ? [...place, 'Uruguay'].join(', ') : ''
}

/** Un monto en pesos con decimales solo si hace falta ("$ 70,95"). */
export function formatFare(value: number, locale: Locale = 'es'): string {
  const amount = new Intl.NumberFormat(htmlLang(locale), {
    maximumFractionDigits: 2,
  }).format(value)
  return `$ ${amount}`
}
