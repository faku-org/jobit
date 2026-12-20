import { describe, expect, test } from 'bun:test'
import { plainText, toJob } from './normalize.ts'
import type { JobDetail, JobStub } from './types.ts'

const stub: JobStub = {
  source: 'computrabajo',
  source_id: '1',
  title: 'Vendedor',
  company: 'randstad',
  department: 'Montevideo',
  city: 'Montevideo',
  category_raw: 'ventas',
  date_posted: '2026-09-01',
  remote: null,
  job_type: 'full_time',
  no_experience: false,
  apply_url: 'https://example.com/oferta',
}

const detail = (overrides: Partial<JobDetail> = {}): JobDetail => ({
  description: '',
  requirements: null,
  salary: null,
  experience_years_min: null,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  opens_at: null,
  no_experience: false,
  job_type: null,
  ...overrides,
})

describe('plainText', () => {
  test('saca las corridas de "?" que dejaron los emojis perdidos', () => {
    expect(
      plainText('???? Ofrecemos:\ncosmética??\n¡Buscamos veterinario/a! ????'),
    ).toBe('Ofrecemos:\ncosmética\n¡Buscamos veterinario/a!')
  })

  test('conserva los signos de pregunta legítimos', () => {
    expect(plainText('¿Te apasionan las ventas?')).toBe(
      '¿Te apasionan las ventas?',
    )
    expect(plainText('¿Buscás trabajo? Postulate.')).toBe(
      '¿Buscás trabajo? Postulate.',
    )
  })
})

describe('toJob', () => {
  test('guarda la descripción limpia y la empresa formateada', () => {
    const job = toJob(
      stub,
      detail({
        description:
          '????? Somos una Proveeduría Marítima con\n???? Excelentes comisiones.\n?? Con experiencia en ventas?',
      }),
    )
    expect(job.company).toBe('Randstad')
    expect(job.description).not.toContain('??')
    expect(job.description).toContain('Somos una Proveeduría Marítima con')
    expect(job.description).toContain('Excelentes comisiones.')
    expect(job.description).toContain('Con experiencia en ventas?')
  })

  test('la empresa del detalle pisa la del listado y se formatea', () => {
    const job = toJob(
      stub,
      detail({ description: 'Texto.', company: 'crapsa uruguay' }),
    )
    expect(job.company).toBe('Crapsa Uruguay')
  })

  test('respeta el nombre de empresa que ya trae mayúsculas', () => {
    const job = toJob(
      { ...stub, company: 'RE/MAX Unico' },
      detail({ description: 'Texto.' }),
    )
    expect(job.company).toBe('RE/MAX Unico')
  })
})
