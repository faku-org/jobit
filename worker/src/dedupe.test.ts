import { describe, expect, test } from 'bun:test'
import { dedupe } from './dedupe.ts'
import type { Job } from './types.ts'

const job = (overrides: Partial<Job>): Job =>
  ({
    id: overrides.source_id ?? 'x',
    source: 'buscojobs',
    source_id: '1',
    title: 'Vendedor/a',
    company: 'Acme',
    department: 'Montevideo',
    city: null,
    category: 'ventas',
    category_label: 'Ventas y comercial',
    category_raw: 'ventas',
    date_posted: '2026-12-03T00:00:00.000Z',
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
    opens_at: null,
    description: '',
    requirements: null,
    apply_url: 'https://x.test/1',
    duplicates: [],
    ...overrides,
  }) as Job

describe('dedupe', () => {
  test('el mismo puesto en la misma empresa y lugar es una tarjeta', () => {
    const merged = dedupe([
      job({ source_id: '1', description: 'corto' }),
      job({
        source_id: '2',
        company: 'ACME S.A.',
        description: 'más largo y con detalle',
      }),
    ])

    expect(merged).toHaveLength(1)
    expect(merged[0]?.source_id).toBe('2')
    expect(merged[0]?.duplicates).toEqual([
      { source: 'buscojobs', apply_url: 'https://x.test/1' },
    ])
  })

  test('sin empresa publicada no hay evidencia de que sea el mismo aviso', () => {
    const merged = dedupe([
      job({
        source: 'empleo',
        source_id: '19431',
        company: null,
        apply_url: 'https://empleo.com.uy/a/recepcionista-19431/',
      }),
      job({
        source: 'empleo',
        source_id: '19364',
        company: null,
        apply_url: 'https://empleo.com.uy/a/recepcionista-19364/',
      }),
    ])

    expect(merged).toHaveLength(2)
    expect(merged.map((entry) => entry.source_id)).toEqual(['19431', '19364'])
  })

  test('la misma empresa sin sufijo legal sigue cruzando', () => {
    const merged = dedupe([
      job({ source_id: '1', company: 'Manpower' }),
      job({ source_id: '2', company: 'Manpower Uruguay S.R.L.' }),
    ])

    expect(merged).toHaveLength(1)
  })

  test('lo que no es el mismo lugar no se cruza', () => {
    const merged = dedupe([
      job({ source_id: '1', department: 'Montevideo' }),
      job({ source_id: '2', department: 'Maldonado' }),
    ])

    expect(merged).toHaveLength(2)
  })
})
