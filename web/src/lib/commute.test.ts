import { describe, expect, test } from 'bun:test'
import { commuteDestination, formatFare, jobGeoPoint } from './commute.ts'
import type { Job } from './types.ts'

const base = { city: null, department: null } as unknown as Job
const withGeo = (geo: unknown): Job => ({ ...base, geo }) as unknown as Job
const geo = {
  lat: -34.9055,
  lng: -56.1913,
  label: 'Av. 18 de Julio 1772',
  source: 'address' as const,
  place_id: '',
}

describe('jobGeoPoint', () => {
  test('lee unas coordenadas válidas', () => {
    expect(jobGeoPoint(withGeo(geo))).toEqual(geo)
  })

  test('sin geo, con basura o fuera de rango, null', () => {
    expect(jobGeoPoint(base)).toBeNull()
    expect(jobGeoPoint(withGeo(null))).toBeNull()
    expect(jobGeoPoint(withGeo({ lat: '1', lng: 2 }))).toBeNull()
    expect(jobGeoPoint(withGeo({ lat: 91, lng: 0 }))).toBeNull()
    expect(jobGeoPoint(withGeo({ lat: 0, lng: -181 }))).toBeNull()
    expect(jobGeoPoint(withGeo({ lat: Number.NaN, lng: 0 }))).toBeNull()
  })
})

describe('commuteDestination', () => {
  test('arma la dirección con ciudad y departamento', () => {
    expect(
      commuteDestination({
        ...base,
        city: 'Montevideo',
        department: 'Montevideo',
      } as Job),
    ).toBe('Montevideo, Montevideo, Uruguay')
  })

  test('sin ciudad ni departamento no inventa un destino', () => {
    expect(commuteDestination(base)).toBe('')
  })
})

describe('formatFare', () => {
  test('muestra decimales solo cuando existen', () => {
    expect(formatFare(52, 'es')).toBe('$ 52')
    expect(formatFare(70.95, 'es')).toBe('$ 70,95')
  })
})
