import { describe, expect, test } from 'bun:test'
import { applyTips } from './tips.ts'
import type { Job } from './types.ts'

const NOW = Date.parse('2026-12-12T12:00:00Z')

const job = (overrides: Partial<Job> = {}): Job => ({
  id: 'a',
  source: 'uruguayconcursa',
  source_id: '44219',
  title: 'Asistente',
  company: 'Universidad de la República',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'administracion',
  category_label: 'Administración',
  date_posted: '2027-01-26T00:00:00.000Z',
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: 1,
  closes_at: '2027-02-20T23:59:59.000Z',
  opens_at: '2027-01-26T00:00:00.000Z',
  description: '',
  requirements: null,
  apply_url: 'https://www.uruguayconcursa.gub.uy/llamado/44219',
  duplicates: [],
  ...overrides,
})

describe('consejos de postulación', () => {
  test('un llamado que todavía no abrió no sugiere postularse hoy', () => {
    const tips = applyTips(job(), 'es', NOW)
    expect(tips.join('\n')).not.toContain('Se publicó recién')
  })

  test('una oferta recién publicada y abierta sí trae el aviso de frescura', () => {
    const tips = applyTips(
      job({
        date_posted: '2026-12-11T12:00:00.000Z',
        opens_at: '2026-12-01T00:00:00.000Z',
      }),
      'es',
      NOW,
    )
    expect(tips.join('\n')).toContain('Se publicó recién')
  })

  test('sin fecha de apertura la frescura se comporta como siempre', () => {
    const tips = applyTips(
      job({ date_posted: '2026-12-11T12:00:00.000Z', opens_at: null }),
      'es',
      NOW,
    )
    expect(tips.join('\n')).toContain('Se publicó recién')
  })
})
