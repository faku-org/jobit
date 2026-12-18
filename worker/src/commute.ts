/**
 * Traslado a la oferta: enlaces a mapas y Uber, distancia y una estimación de
 * tiempo y costo. Lo comparten la API (ficha `/empleo/:id`) y la web (modal e
 * isla), así las tarifas viven en un solo lugar.
 *
 * El origen de la persona no pasa por acá: los cálculos se hacen en el
 * navegador con su ubicación y no se guardan. Acá solo están las fórmulas y
 * las tarifas publicadas para Montevideo en 2026.
 *
 * Detalle de fuentes, supuestos y lo que queda pendiente en `docs/traslado.md`.
 */

export interface GeoPoint {
  lat: number
  lng: number
}

export type TravelMode = 'transit' | 'driving'

/**
 * Tarifas y supuestos de la estimación (Montevideo, 2026). Cada valor con su
 * fuente oficial al lado; el cálculo no tiene números escritos en otro lado.
 */
export const COMMUTE_2026 = {
  /** Boleto de una hora con tarjeta STM, ida. Intendencia de Montevideo,
   * "Tarifas del transporte colectivo urbano", $ 52 desde el 5/1/2026. */
  busFare: 52,
  /** Nafta Súper 95 por litro, precio máximo al público desde el 1/12/2026:
   * $ 87,01. MIEM; ANCAP, histórico de precios de combustibles. */
  fuelPerLitre: 87.01,
  /** Taxi de Montevideo: bajada de bandera con 100 m de recorrido, tarifa
   * diurna. Resolución N° 111/026 (IMPO), $ 70,95. */
  taxiFlagDrop: 70.95,
  /** Taxi de Montevideo: ficha cada 100 m de recorrido subsiguiente.
   * Resolución N° 111/026 (IMPO), $ 4,13. */
  taxiPer100m: 4.13,
  /** Hasta dónde cubre la bajada de bandera, en metros. */
  taxiFlagDropMetres: 100,
  /** Consumo supuesto del auto, en litros cada 100 km. Es el mismo 8 que
   * propone la calculadora de sueldo; no sale de una tabla oficial. */
  carLitresPer100Km: 8,
  /** Velocidad media urbana supuesta para el ómnibus, en km/h. */
  busKmh: 18,
  /** Espera media supuesta en la parada, en minutos. */
  busWaitMinutes: 5,
  /** Velocidad media urbana supuesta para auto y taxi, en km/h. */
  carKmh: 25,
  /** Cuánto se estira la línea recta para aproximar el recorrido por calle. */
  routeFactor: 1.3,
} as const

/** "Cómo llegar": Google Maps con el destino puesto. Ahí se ven las líneas de
 * ómnibus, el horario y el tráfico. Con coordenadas apunta al punto; sin
 * ellas, a la dirección tal cual la publicó la oferta. */
export function directionsUrl(
  destination: GeoPoint | string,
  mode: TravelMode,
): string {
  const target =
    typeof destination === 'string'
      ? destination
      : `${destination.lat},${destination.lng}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}&travelmode=${mode}`
}

/** "Pedir un Uber": el enlace universal de Uber con la salida en la ubicación de
 * quien lo abre y el destino en el trabajo. Uber muestra el precio en la app y
 * deja reservar; no hay API pública de precios. Solo con coordenadas. */
export function uberUrl(geo: GeoPoint, nickname: string): string {
  const query = new URLSearchParams({
    action: 'setPickup',
    pickup: 'my_location',
    'dropoff[latitude]': String(geo.lat),
    'dropoff[longitude]': String(geo.lng),
    'dropoff[nickname]': nickname,
  })
  return `https://m.uber.com/ul/?${query.toString()}`
}

const EARTH_KM = 6371
const RAD = Math.PI / 180

/** Distancia en línea recta entre dos puntos, en kilómetros (haversine). */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = (b.lat - a.lat) * RAD
  const dLng = (b.lng - a.lng) * RAD
  const lat1 = a.lat * RAD
  const lat2 = b.lat * RAD
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Aproximación del recorrido por la calle: la línea recta estirada por
 * `routeFactor`. No es un ruteo real; sirve para una estimación. */
export const streetKm = (straightKm: number): number =>
  Math.max(straightKm, 0) * COMMUTE_2026.routeFactor

export interface CommuteEstimate {
  /** Distancia en línea recta, en km. */
  straightKm: number
  /** Recorrido aproximado por calle, en km. */
  routeKm: number
  bus: { minutes: number; tickets: number; cost: number }
  car: { minutes: number; cost: number }
  taxi: { minutes: number; cost: number }
}

/**
 * Estimación de tiempo y costo ida, a partir de la distancia en línea recta:
 *
 * - **Ómnibus**: 18 km/h + 5 min de espera; boletos STM de una hora.
 * - **Auto**: 25 km/h; 8 L/100 km a precio de nafta Súper 95.
 * - **Taxi**: 25 km/h; bajada de bandera de 100 m + ficha cada 100 m,
 *   tarifa diurna de Montevideo.
 *
 * Todo redondeado a minutos y pesos enteros. Es una referencia, no un ruteo:
 * el tiempo real y las líneas están en Google Maps.
 */
export function commuteForDistance(straightKm: number): CommuteEstimate {
  const straight = Math.max(straightKm, 0)
  const routeKm = streetKm(straight)
  const busTrip = (routeKm / COMMUTE_2026.busKmh) * 60
  const busMinutes = Math.max(
    1,
    Math.round(busTrip + COMMUTE_2026.busWaitMinutes),
  )
  const busTickets = Math.max(1, Math.ceil(busTrip / 60))
  const busCost = busTickets * COMMUTE_2026.busFare
  const carMinutes = Math.max(
    1,
    Math.round((routeKm / COMMUTE_2026.carKmh) * 60),
  )
  const carCost = Math.round(
    routeKm *
      (COMMUTE_2026.carLitresPer100Km / 100) *
      COMMUTE_2026.fuelPerLitre,
  )
  const metres = routeKm * 1000
  const extra = Math.max(0, metres - COMMUTE_2026.taxiFlagDropMetres)
  const taxiCost = Math.round(
    COMMUTE_2026.taxiFlagDrop +
      Math.ceil(extra / 100) * COMMUTE_2026.taxiPer100m,
  )

  return {
    straightKm: straight,
    routeKm,
    bus: { minutes: busMinutes, tickets: busTickets, cost: busCost },
    car: { minutes: carMinutes, cost: carCost },
    taxi: { minutes: carMinutes, cost: taxiCost },
  }
}

/** Estimación de tiempo y costo desde un origen hasta el trabajo. */
export function commuteEstimate(
  origin: GeoPoint,
  target: GeoPoint,
): CommuteEstimate {
  return commuteForDistance(haversineKm(origin, target))
}
