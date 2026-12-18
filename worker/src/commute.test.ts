import { describe, expect, test } from 'bun:test'
import {
  COMMUTE_2026,
  commuteEstimate,
  commuteForDistance,
  directionsUrl,
  haversineKm,
  streetKm,
  uberUrl,
} from './commute.ts'

describe('distancia', () => {
  test('haversine: un grado de latitud son unos 111,2 km', () => {
    expect(haversineKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(
      111.195,
      2,
    )
    expect(
      haversineKm(
        { lat: -34.9055, lng: -56.1913 },
        { lat: -34.9055, lng: -56.1913 },
      ),
    ).toBe(0)
  })

  test('el recorrido por calle estira la recta y nunca es negativo', () => {
    expect(streetKm(10)).toBeCloseTo(13, 5)
    expect(streetKm(-5)).toBe(0)
  })
})

describe('estimación de tiempo y costo', () => {
  test('sin distancia: igual paga un boleto y la bajada de bandera', () => {
    const estimate = commuteForDistance(0)
    expect(estimate.routeKm).toBe(0)
    expect(estimate.bus).toEqual({ minutes: 5, tickets: 1, cost: 52 })
    expect(estimate.car).toEqual({ minutes: 1, cost: 0 })
    expect(estimate.taxi).toEqual({ minutes: 1, cost: 71 })
  })

  test('5 km en línea recta: 6,5 km de recorrido, un boleto y datos coherentes', () => {
    const estimate = commuteForDistance(5)
    expect(estimate.routeKm).toBeCloseTo(6.5, 5)
    expect(estimate.bus.minutes).toBe(27)
    expect(estimate.bus.tickets).toBe(1)
    expect(estimate.bus.cost).toBe(52)
    expect(estimate.car.minutes).toBe(16)
    expect(estimate.car.cost).toBe(45)
    expect(estimate.taxi.minutes).toBe(16)
    expect(estimate.taxi.cost).toBe(335)
  })

  test('un viaje largo suma boletos y la ficha del taxi', () => {
    const estimate = commuteForDistance(50)
    expect(estimate.routeKm).toBeCloseTo(65, 5)
    expect(estimate.bus.minutes).toBe(222)
    expect(estimate.bus.tickets).toBe(4)
    expect(estimate.bus.cost).toBe(208)
    expect(estimate.car.minutes).toBe(156)
    expect(estimate.car.cost).toBe(452)
    expect(estimate.taxi.cost).toBe(2751)
  })

  test('las tarifas salen de una sola tabla documentada', () => {
    expect(COMMUTE_2026.busFare).toBe(52)
    expect(COMMUTE_2026.fuelPerLitre).toBe(87.01)
    expect(COMMUTE_2026.taxiFlagDrop).toBe(70.95)
    expect(COMMUTE_2026.taxiPer100m).toBe(4.13)
  })

  test('desde un origen hasta el trabajo calcula con haversine', () => {
    const origin = { lat: -34.9055, lng: -56.1913 }
    const target = { lat: -34.9145, lng: -56.1913 }
    const estimate = commuteEstimate(origin, target)
    expect(estimate.straightKm).toBeGreaterThan(0.9)
    expect(estimate.straightKm).toBeLessThan(1.1)
    expect(estimate.routeKm).toBeGreaterThan(estimate.straightKm)
  })
})

describe('enlaces', () => {
  test('Google Maps con el punto y el modo', () => {
    const url = new URL(
      directionsUrl({ lat: -34.9055, lng: -56.1913 }, 'transit'),
    )
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/')
    expect(url.searchParams.get('api')).toBe('1')
    expect(url.searchParams.get('destination')).toBe('-34.9055,-56.1913')
    expect(url.searchParams.get('travelmode')).toBe('transit')
    expect(
      new URL(
        directionsUrl({ lat: -34.9055, lng: -56.1913 }, 'driving'),
      ).searchParams.get('travelmode'),
    ).toBe('driving')
  })

  test('una dirección con símbolos va escapada y no cuela parámetros', () => {
    const address = 'Garzón 456 & Rivera, Piso 2 #3?x=1'
    const url = directionsUrl(address, 'transit')
    expect(url).not.toContain(' ')
    expect(url).not.toContain('&Rivera')
    const parsed = new URL(url)
    expect(parsed.searchParams.get('destination')).toBe(address)
    expect([...parsed.searchParams.keys()]).toEqual([
      'api',
      'destination',
      'travelmode',
    ])
  })

  test('Uber con la salida en mi ubicación y el destino en el trabajo', () => {
    const url = new URL(
      uberUrl({ lat: -34.9055, lng: -56.1913 }, 'Sede "Central" & Cía'),
    )
    expect(url.origin + url.pathname).toBe('https://m.uber.com/ul/')
    expect(url.searchParams.get('action')).toBe('setPickup')
    expect(url.searchParams.get('pickup')).toBe('my_location')
    expect(url.searchParams.get('dropoff[latitude]')).toBe('-34.9055')
    expect(url.searchParams.get('dropoff[longitude]')).toBe('-56.1913')
    expect(url.searchParams.get('dropoff[nickname]')).toBe(
      'Sede "Central" & Cía',
    )
  })
})
