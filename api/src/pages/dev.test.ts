import { afterEach, describe, expect, test } from 'bun:test'
import type { Job } from '../types.ts'
import {
  DEV_ANNOTATE_SRC,
  DEV_REFRESH_PREAMBLE,
  devAnnotateScripts,
  isDevEntry,
  isDevPages,
} from './dev.ts'
import { jobPageHtml } from './job.ts'
import { layout } from './layout.ts'
import { categoryPageHtml } from './listing.ts'

const savedIslandSrc = process.env.ISLAND_SRC

afterEach(() => {
  if (savedIslandSrc === undefined) delete process.env.ISLAND_SRC
  else process.env.ISLAND_SRC = savedIslandSrc
})

const job = (overrides: Partial<Job> = {}): Job => ({
  id: 'job-1',
  source: 'jobit',
  source_id: 'job-1',
  title: 'Vendedor de mostrador',
  company: 'Acme',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T12:00:00.000Z',
  level: 'entry',
  remote: null,
  job_type: 'full_time',
  salary: null,
  experience_years_min: null,
  no_experience: true,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description: 'Atender al público.',
  requirements: null,
  apply_url: '',
  duplicates: [],
  ...overrides,
})

describe('dev annotate helpers', () => {
  test('reconoce solo las entradas /src/ como desarrollo', () => {
    expect(isDevEntry('/src/islands/job.ts')).toBe(true)
    expect(isDevEntry('/assets/job-island-abc.js')).toBe(false)
    expect(isDevEntry('https://evil.example/x.js')).toBe(false)
    expect(isDevEntry(null)).toBe(false)
  })

  test('isDevPages sigue a ISLAND_SRC', () => {
    process.env.ISLAND_SRC = '/src/islands/job.ts'
    expect(isDevPages()).toBe(true)
    process.env.ISLAND_SRC = '/assets/job-island-abc.js'
    expect(isDevPages()).toBe(false)
    process.env.ISLAND_SRC = 'cualquier cosa'
    expect(isDevPages()).toBe(false)
    delete process.env.ISLAND_SRC
    expect(isDevPages()).toBe(false)
  })

  test('devAnnotateScripts no repite el preámbulo si el cuerpo ya lo trae', () => {
    process.env.ISLAND_SRC = '/src/islands/job.ts'
    const full = devAnnotateScripts()
    expect(full).toContain(DEV_REFRESH_PREAMBLE)
    expect(full).toContain(
      `<script type="module" src="${DEV_ANNOTATE_SRC}"></script>`,
    )

    const onlyEntry = devAnnotateScripts(true)
    expect(onlyEntry).not.toContain('@react-refresh')
    expect(onlyEntry).toContain(DEV_ANNOTATE_SRC)
  })

  test('en producción no devuelve nada', () => {
    process.env.ISLAND_SRC = '/assets/job-island-abc.js'
    expect(devAnnotateScripts()).toBe('')
    delete process.env.ISLAND_SRC
    expect(devAnnotateScripts()).toBe('')
  })
})

describe('páginas SSR: anotaciones solo en desarrollo', () => {
  test('en desarrollo la ficha y el listado cargan la entrada de anotaciones', () => {
    process.env.ISLAND_SRC = '/src/islands/job.ts'
    const ficha = jobPageHtml(job(), [], '/src/islands/job.ts')
    expect(ficha).toContain(
      `<script type="module" src="${DEV_ANNOTATE_SRC}"></script>`,
    )
    expect(ficha.split('@react-refresh').length - 1).toBe(1)

    const listado = categoryPageHtml('ventas', [job()])
    expect(listado).toContain(
      `<script type="module" src="${DEV_ANNOTATE_SRC}"></script>`,
    )
    expect(listado).toContain(DEV_REFRESH_PREAMBLE)

    const page = layout(
      { title: 'Prensa', description: 'Marca', path: '/press' },
      '<h1>Prensa</h1>',
    )
    expect(page).toContain(DEV_ANNOTATE_SRC)
  })

  test('en producción no hay script de anotaciones ni preámbulo', () => {
    process.env.ISLAND_SRC = '/assets/job-island-abc.js'
    const ficha = jobPageHtml(job(), [], '/assets/job-island-abc.js')
    const listado = categoryPageHtml('ventas', [job()])
    const page = layout(
      { title: 'Prensa', description: 'Marca', path: '/press' },
      '<h1>Prensa</h1>',
    )
    for (const html of [ficha, listado, page]) {
      expect(html).not.toContain(DEV_ANNOTATE_SRC)
      expect(html).not.toContain('dev/annotate')
      expect(html).not.toContain('@react-refresh')
    }
  })
})
