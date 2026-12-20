import { describe, expect, test } from 'bun:test'
import type { Job } from '../types.ts'
import { DEV_REFRESH_PREAMBLE, jobPageHtml, jobPostingLd } from './job.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const job = (overrides: Partial<Job> = {}): Job => ({
  id: 'job-1',
  source: 'jobit',
  source_id: 'job-1',
  title: 'Vendedor de mostrador',
  company: 'crapsa uruguay',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T12:00:00.000Z',
  level: 'entry',
  remote: null,
  job_type: 'full_time',
  salary: { min: 25_000, max: 30_000, currency: 'UYU' },
  experience_years_min: null,
  no_experience: true,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description:
    '???? Ofrecemos:\n???? Excelentes comisiones.\n?? Con experiencia en ventas?',
  requirements: null,
  apply_url: '',
  duplicates: [],
  ...overrides,
})

describe('jobPageHtml: empresa y descripción limpias', () => {
  test('muestra la empresa capitalizada en título, meta, byline y JSON-LD', () => {
    const html = jobPageHtml(job())
    expect(html).toContain(
      '<title>Vendedor de mostrador · Crapsa Uruguay</title>',
    )
    expect(html).toContain('Crapsa Uruguay')
    expect(html).not.toContain('crapsa uruguay')
    expect(html).toContain('"name":"Crapsa Uruguay"')
  })

  test('ningún "??" se filtra a la descripción, el meta ni el JSON-LD', () => {
    const html = jobPageHtml(job())
    expect(html).not.toContain('??')
    expect(html).toContain('Ofrecemos:')
    expect(html).toContain('Excelentes comisiones.')
    expect(html).toContain('Con experiencia en ventas?')
  })

  test('las ofertas parecidas también muestran la empresa formateada', () => {
    const other = job({ id: 'job-2', title: 'Cajero', company: 'randstad' })
    const html = jobPageHtml(job(), [other])
    expect(html).toContain('Randstad · Montevideo')
  })

  test('el JSON-LD de quien contrata usa el nombre formateado', () => {
    const ld = jobPostingLd(job())
    expect(ld?.hiringOrganization).toMatchObject({ name: 'Crapsa Uruguay' })
  })

  test('los chips de seguir buscando usan un chevron de ícono, no la flecha de texto', () => {
    const html = jobPageHtml(job())
    expect(html).toContain('d="m9 18 6-6-6-6"')
    expect(html).not.toContain('m12 5 7 7-7 7')
  })

  test('la isla de desarrollo lleva el preámbulo de React; la del build no', () => {
    const dev = jobPageHtml(job(), [], '/src/islands/job.ts')
    expect(dev).toContain(DEV_REFRESH_PREAMBLE)
    expect(dev).toContain('window.__vite_plugin_react_preamble_installed__')
    expect(dev).toContain('<script type="module" src="/src/islands/job.ts">')

    const built = jobPageHtml(job(), [], '/assets/job-island-abc.js')
    expect(built).not.toContain('@react-refresh')
    expect(built).toContain(
      '<script type="module" src="/assets/job-island-abc.js">',
    )
  })
})
