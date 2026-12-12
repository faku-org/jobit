import { describe, expect, test } from 'bun:test'
import {
  applyEvent,
  offerApply,
  offerClick,
  offerView,
  searchEvent,
  sectionView,
  serviceSearchEvent,
  serviceView,
  testDoneEvent,
} from './events.ts'
import { EMPTY_SERVICE_FILTERS, type Service } from './services.ts'
import { EMPTY_FILTERS, type Job } from './types.ts'

const job: Job = {
  id: 'buscojobs:99',
  source: 'buscojobs',
  source_id: '99',
  title: 'Cajero para supermercado',
  company: 'Super',
  department: 'Canelones',
  city: 'Las Piedras',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  date_posted: '2026-09-01T00:00:00.000Z',
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description: '',
  requirements: null,
  apply_url: 'https://ejemplo.com/1',
  duplicates: [],
}

describe('searchEvent', () => {
  test('manda el puesto que nombra el texto, no el texto', () => {
    const event = searchEvent(
      { ...EMPTY_FILTERS, q: 'busco de cajera en Maroñas' },
      12,
    )

    expect(event.role).toBe('cajero')
    expect(JSON.stringify(event)).not.toContain('Maroñas')
  })

  test('un texto que no nombra ningún puesto entra como otro', () => {
    expect(
      searchEvent({ ...EMPTY_FILTERS, q: 'algo cerca de casa' }, 3).role,
    ).toBe('otro')
  })

  test('lista los filtros puestos, sin sus valores', () => {
    const event = searchEvent(
      {
        ...EMPTY_FILTERS,
        q: 'cajero',
        department: 'Montevideo',
        noExperience: true,
        days: 7,
      },
      40,
    )

    expect(event.filters).toEqual(['q', 'department', 'no_experience', 'days'])
    expect(JSON.stringify(event)).not.toContain('Montevideo')
  })

  test('acota el total en vez de mandar cualquier número', () => {
    expect(searchEvent(EMPTY_FILTERS, -5).results).toBe(0)
    expect(searchEvent(EMPTY_FILTERS, 9_999_999).results).toBe(1_000_000)
  })
})

describe('applyEvent', () => {
  test('lleva el aviso y de dónde salió, nada de quien lo abrió', () => {
    expect(applyEvent(job)).toEqual({
      kind: 'apply',
      job: 'buscojobs:99',
      source: 'buscojobs',
      category: 'ventas',
    })
  })
})

describe('métricas de una oferta propia', () => {
  test('solo las publicadas acá cuentan', () => {
    const own: Job = { ...job, id: 'f0f0', source: 'jobit' }
    expect(offerView(own)).toEqual({ kind: 'offer_view', id: 'f0f0' })
    expect(offerClick(own)).toEqual({ kind: 'offer_click', id: 'f0f0' })
    expect(offerApply(own)).toEqual({ kind: 'offer_apply', id: 'f0f0' })
    expect(offerView(job)).toBeNull()
    expect(offerClick(job)).toBeNull()
    expect(offerApply(job)).toBeNull()
  })
})

describe('serviceSearchEvent', () => {
  test('lista solo nombres del vocabulario de /api/services, sin el texto', () => {
    const event = serviceSearchEvent(
      {
        ...EMPTY_SERVICE_FILTERS,
        q: 'electricista a domicilio',
        category: 'oficios',
        department: 'Montevideo',
        mode: 'onsite',
        priceMax: 5000,
        ratingMin: 4,
        sort: 'rating',
      },
      7,
    )

    expect(event).toEqual({
      kind: 'service_search',
      category: 'oficios',
      filters: [
        'q',
        'category',
        'department',
        'remote',
        'price',
        'currency',
        'rating',
        'sort',
      ],
      results: 7,
    })
    expect(JSON.stringify(event)).not.toContain('electricista')
    expect(JSON.stringify(event)).not.toContain('Montevideo')
  })

  test('sin filtros no nombra ninguno y acota el total', () => {
    expect(serviceSearchEvent(EMPTY_SERVICE_FILTERS, -3).filters).toEqual([])
    expect(serviceSearchEvent(EMPTY_SERVICE_FILTERS, 9_999_999).results).toBe(
      1_000_000,
    )
  })
})

describe('serviceView y sectionView', () => {
  test('la vista lleva solo el id público y el rubro del servicio', () => {
    const service = { id: 's1', category: 'oficios' } as Service
    expect(serviceView(service)).toEqual({
      kind: 'service_view',
      id: 's1',
      category: 'oficios',
    })
  })

  test('la sección es el nombre de la vista, y una que no existe no sale', () => {
    expect(sectionView('services')).toEqual({
      kind: 'section_view',
      section: 'services',
    })
    expect(sectionView('algo-raro' as never)).toBeNull()
  })
})

describe('testDoneEvent', () => {
  test('es solo el aviso: ni respuestas, ni puntajes, ni perfil', () => {
    expect(testDoneEvent()).toEqual({ kind: 'test_done' })
    expect(testDoneEvent(12)).toEqual({ kind: 'test_done', minutes: 12 })
  })
})
