import { describe, expect, test } from 'bun:test'
import {
  jsearchEnabled,
  mapRow,
  parseDetail,
  queryFor,
  readToken,
  rowsFromPayload,
} from './jsearch.ts'

const PAYLOAD = {
  status: 'OK',
  data: [
    {
      job_id: 'js-1',
      job_title: 'Desarrollador Frontend',
      employer_name: 'Estudio Sur',
      job_apply_link: 'https://www.linkedin.com/jobs/view/1',
      job_employment_type: 'FULLTIME',
      job_is_remote: false,
      job_posted_at_datetime_utc: '2026-12-10T14:00:00.000Z',
      job_city: 'Montevideo',
      job_state: 'Montevideo',
      job_country: 'UY',
      job_description:
        '<p>React y <strong>TypeScript</strong>.</p><ul><li>Bun</li></ul>',
      job_min_salary: 80000,
      job_max_salary: 100000,
      job_salary_currency: 'UYU',
    },
    {
      job_id: 'js-2',
      job_title: 'Pasante de diseño',
      employer_name: 'Taller',
      job_apply_link: 'https://example.com/pasante',
      job_employment_type: 'INTERN',
      job_is_remote: true,
      job_posted_at_timestamp: 1797590400,
      job_city: 'Remoto',
      job_country: 'UY',
    },
    {
      job_id: 'js-3',
      job_title: 'Far away',
      employer_name: 'Elsewhere',
      job_apply_link: 'https://example.com/3',
      job_country: 'US',
    },
    {
      job_id: 'js-4',
      job_title: 'Fantasma',
      employer_name: 'Nadie',
      job_country: 'UY',
    },
  ],
}

describe('config', () => {
  test('solo se enciende con JOBIT_RAPID_TOKEN', () => {
    expect(jsearchEnabled({})).toBe(false)
    expect(jsearchEnabled({ JOBIT_RAPID_TOKEN: '  ' })).toBe(false)
    expect(jsearchEnabled({ JOBIT_RAPID_TOKEN: 'tok' })).toBe(true)
    expect(readToken({ JOBIT_RAPID_TOKEN: ' tok ' })).toBe('tok')
  })
})

describe('rowsFromPayload', () => {
  test('lee la envoltura data, data.jobs y las filas sueltas, y descarta lo demás', () => {
    expect(rowsFromPayload(PAYLOAD)).toHaveLength(4)
    expect(rowsFromPayload(PAYLOAD.data)).toHaveLength(4)
    expect(rowsFromPayload({ data: { jobs: PAYLOAD.data } })).toHaveLength(4)
    expect(
      rowsFromPayload({ data: { jobs: PAYLOAD.data, cursor: null } }),
    ).toHaveLength(4)
    expect(rowsFromPayload([])).toEqual([])
    expect(rowsFromPayload(null)).toEqual([])
    expect(rowsFromPayload('texto')).toEqual([])
    expect(rowsFromPayload({ data: 'no' })).toEqual([])
    expect(rowsFromPayload({ data: [null, 1, 'x', { a: 1 }] })).toEqual([
      { a: 1 },
    ])
  })

  test('search-v2 trae data.jobs y el tipo de jornada localizado', () => {
    const rows = PAYLOAD.data.map((row) => ({
      ...row,
      job_employment_type: 'Tiempo completo',
      job_employment_types: ['FULLTIME'],
    }))
    const mapped = rowsFromPayload({
      status: 'OK',
      data: { jobs: rows, cursor: null },
    }).flatMap((row) => {
      const value = mapRow(row)
      return value ? [value] : []
    })
    expect(mapped).toHaveLength(2)
    expect(mapped[0]?.stub.job_type).toBe('full_time')
  })
})

describe('mapRow', () => {
  test('mapea Uruguay y descarta otro país, sin título o sin URL', () => {
    const mapped = rowsFromPayload(PAYLOAD).flatMap((row) => {
      const value = mapRow(row)
      return value ? [value] : []
    })
    expect(mapped).toHaveLength(2)

    const [frontend, design] = mapped
    expect(frontend?.stub).toMatchObject({
      source: 'jsearch',
      source_id: 'js-1',
      title: 'Desarrollador Frontend',
      company: 'Estudio Sur',
      department: 'Montevideo',
      city: 'Montevideo',
      category_raw: 'otros',
      date_posted: '2026-12-10T14:00:00.000Z',
      remote: null,
      job_type: 'full_time',
      no_experience: false,
      apply_url: 'https://www.linkedin.com/jobs/view/1',
    })
    expect(design?.stub).toMatchObject({
      source_id: 'js-2',
      remote: 'remote',
      job_type: 'internship',
      date_posted: new Date(1797590400 * 1000).toISOString(),
    })
  })

  test('una fila sin job_id usa la URL como id', () => {
    const mapped = mapRow({
      job_title: 'Vendedor',
      job_apply_link: 'https://example.com/venta',
      job_country: 'UY',
    })
    expect(mapped?.stub.source_id).toBe('https://example.com/venta')
  })

  test('con otro país acepta filas de ese país y descarta Uruguay', () => {
    const arg = {
      job_id: 'ar-1',
      job_title: 'Vendedor',
      job_apply_link: 'https://example.com/ar',
      job_country: 'AR',
    }
    expect(mapRow(PAYLOAD.data[0]!, undefined, 'AR')).toBeNull()
    expect(mapRow(arg, undefined, 'AR')?.stub.source_id).toBe('ar-1')
    expect(mapRow(arg, undefined, 'UY')).toBeNull()
  })

  test('la consulta se arma con el país configurado', () => {
    expect(queryFor()).toEqual({
      query: 'empleos en Uruguay',
      country: 'uy',
    })
    expect(queryFor('ar')).toEqual({
      query: 'empleos en Argentina',
      country: 'ar',
    })
  })
})

describe('parseDetail', () => {
  test('limpia el HTML del detalle y lee sueldo y jornada', () => {
    const detail = parseDetail(PAYLOAD.data[0])
    expect(detail).toEqual({
      description: 'React y TypeScript.\n- Bun',
      requirements: null,
      salary: { min: 80000, max: 100000, currency: 'UYU' },
      experience_years_min: null,
      education_level: null,
      schedule: null,
      vacancies: null,
      closes_at: null,
      opens_at: null,
      no_experience: false,
      job_type: 'full_time',
    })
  })

  test('un crudo que no es objeto devuelve null', () => {
    expect(parseDetail(null)).toBeNull()
    expect(parseDetail([])).toBeNull()
  })

  test('sin moneda publicada usa la del país de la fila', () => {
    expect(
      parseDetail({
        job_min_salary: 1000,
        job_country: 'AR',
      })?.salary,
    ).toEqual({ min: 1000, max: null, currency: 'ARS' })
  })
})
