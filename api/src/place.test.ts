import { describe, expect, test } from 'bun:test'
import {
  commuteFareNote,
  directionsUrl,
  jobGeo,
  placeState,
  uberUrl,
} from './place.ts'
import type { Job } from './types.ts'

const base = { city: null, department: null } as unknown as Job
const withGeo = (geo: unknown): Job => ({ ...base, geo }) as unknown as Job
const geo = {
  lat: -34.9055,
  lng: -56.1913,
  label: 'Av. 18 de Julio 1772',
  source: 'address' as const,
  place_id: null,
}

describe('jobGeo', () => {
  test('lee unas coordenadas válidas', () => {
    expect(jobGeo(withGeo(geo))).toEqual(geo)
  })

  test('sin geo, con basura o fuera de rango, null', () => {
    expect(jobGeo(base)).toBeNull()
    expect(jobGeo(withGeo(null))).toBeNull()
    expect(jobGeo(withGeo({ lat: '1', lng: 2 }))).toBeNull()
    expect(jobGeo(withGeo({ lat: 91, lng: 0 }))).toBeNull()
    expect(jobGeo(withGeo({ lat: 0, lng: -181 }))).toBeNull()
    expect(jobGeo(withGeo({ lat: Number.NaN, lng: 0 }))).toBeNull()
  })
})

describe('enlaces de traslado', () => {
  const point = jobGeo(withGeo(geo))!

  test('Google Maps con el punto y el modo', () => {
    const url = new URL(directionsUrl(point, 'transit'))
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/')
    expect(url.searchParams.get('api')).toBe('1')
    expect(url.searchParams.get('destination')).toBe('-34.9055,-56.1913')
    expect(url.searchParams.get('travelmode')).toBe('transit')
    expect(
      new URL(directionsUrl(point, 'driving')).searchParams.get('travelmode'),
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
    const url = new URL(uberUrl(point, 'Sede "Central" & Cía'))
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

describe('nota de tarifas', () => {
  test('sale de la tabla de traslado con los valores publicados', () => {
    const note = commuteFareNote()
    expect(note).toContain('Boleto STM (1 hora): $52')
    expect(note).toContain('$70,95 de bajada')
    expect(note).toContain('$4,13 cada 100 m')
    expect(note).toContain('$87,01 por litro')
  })
})

describe('placeState', () => {
  test('con punto: mapa; el texto de la oferta gana al del geocodificado', () => {
    expect(placeState(withGeo(geo), 'Facultad de Artes')).toMatchObject({
      kind: 'geo',
      text: 'Facultad de Artes',
    })
    expect(placeState(withGeo(geo), null)).toMatchObject({
      kind: 'geo',
      text: 'Av. 18 de Julio 1772',
    })
  })

  test('con dirección y sin punto: solo enlaces', () => {
    expect(placeState(base, 'Garzón 456')).toEqual({
      kind: 'address',
      text: 'Garzón 456',
    })
  })

  test('sin nada: "none"; con ciudad o departamento, sin bloque propio', () => {
    expect(placeState(base, null)).toEqual({ kind: 'none' })
    expect(placeState({ ...base, department: 'Salto' } as Job, null)).toEqual({
      kind: 'region',
    })
  })
})
