import {
  INDICATORS,
  INDICATOR_CARDS,
  formatAmount,
  formatIndicator,
} from '@jobit/worker/business-indicators'
import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { MarketReport } from '../../lib/market.ts'
import { PARAMS_2026 } from '../../lib/salary/params-2026.ts'
import { BusinessPage } from './BusinessPage.tsx'
import { RatesCard } from './Indicators.tsx'
import {
  BUSINESS_SECTIONS,
  type BusinessSection,
  sectionFromHash,
} from './business-sections.ts'

const noop = () => {}

const salary = {
  count: 8,
  min: 30_000,
  p25: 35_000,
  median: 41_000,
  p75: 52_000,
  max: 70_000,
}

const REPORT: MarketReport = {
  count: 40,
  scraped_at: '2026-12-21T10:00:00Z',
  fresh7: 10,
  fresh30: 25,
  noExperience: 10,
  withSalary: 8,
  salary,
  sources: [],
  roles: [
    {
      slug: 'vendedor',
      label: 'Vendedor',
      count: 30,
      category: 'ventas',
      categoryLabel: 'Ventas',
      noExperience: 10,
      salary,
    },
    {
      slug: 'chofer',
      label: 'Chofer',
      count: 10,
      category: 'logistica',
      categoryLabel: 'Logística',
      noExperience: 0,
      salary: null,
    },
  ],
  categories: [],
  departments: [],
  skills: [],
  levels: [],
  modes: [],
  jobTypes: [],
  entryFriendly: [],
}

const render = (
  section: BusinessSection,
  report: MarketReport | null = REPORT,
  status: 'ready' | 'loading' | 'error' = 'ready',
) =>
  renderToStaticMarkup(
    <BusinessPage
      initialSection={section}
      market={{ report, status, retry: noop }}
      onBack={noop}
      onExplore={noop}
      onOpenSalary={noop}
    />,
  )

describe('Emprendedores', () => {
  test('una sección por vez, marcada en el índice', () => {
    for (const section of BUSINESS_SECTIONS) {
      const html = render(section)
      expect(html.match(/aria-current="true"/g)).toHaveLength(1)
      expect(html).toMatch(
        new RegExp(
          `aria-current="true"[^>]*href="\\?view=business#${section}"`,
        ),
      )
      expect(html.match(/<h2/g)).toHaveLength(1)
    }
  })

  test('cada indicador sale con su valor y el enlace a la fuente', () => {
    for (const card of INDICATOR_CARDS) {
      const html = render(card.section)
      for (const id of card.indicators) {
        expect(html).toContain(formatIndicator(INDICATORS[id], 'es-UY'))
        expect(html).toContain(`href="${INDICATORS[id].source.url}"`)
      }
    }
  })

  test('la escala de IRPF es la de la calculadora', () => {
    const html = render('irpf')
    for (const { upToBpc } of PARAMS_2026.irpf.brackets)
      if (upToBpc !== null)
        expect(html).toContain(formatAmount(upToBpc * PARAMS_2026.bpc, 'es-UY'))
  })

  test('lo que falta verificar se dice', () => {
    expect(render('sueldos')).toContain('Pendiente de verificar')
    expect(render('monotributo')).toContain('Pendiente de verificar')
  })

  test('el mercado muestra el sueldo solo de los puestos que lo tienen', () => {
    const html = render('mercado')
    expect(html).toContain('$\u00a041.000 · 8 ofertas')
    expect(html).toContain('Vendedor')
    expect(html).not.toContain('Chofer')
  })

  test('el mercado tiene carga, error y vacío', () => {
    expect(render('mercado', null, 'loading')).toContain('role="status"')
    expect(render('mercado', null, 'error')).toContain('role="alert"')
    expect(render('mercado', { ...REPORT, count: 0 })).toContain(
      'No hay ofertas con ese cruce',
    )
  })

  test('la asesoría se ve como algo que todavía no existe', () => {
    const html = render('asesoria')
    expect(html).toContain('En preparación')
    expect(html).not.toMatch(/<(input|textarea|form)/)
  })

  test('las cotizaciones llevan su fecha y el error ofrece reintentar', () => {
    const ready = renderToStaticMarkup(
      <RatesCard
        rates={[{ id: 'USD', value: 41.413, date: '2026-12-21' }]}
        retry={noop}
        status="ready"
      />,
    )
    expect(ready).toContain('$\u00a041,413')
    expect(ready).toContain('21 de diciembre de 2026')

    const failed = renderToStaticMarkup(
      <RatesCard rates={null} retry={noop} status="error" />,
    )
    expect(failed).toContain('role="alert"')
    expect(failed).toContain('<button')
  })

  test('el ancla abre su sección y una ajena no', () => {
    expect(sectionFromHash('#monotributo')).toBe('monotributo')
    expect(sectionFromHash('#cv')).toBeNull()
    expect(sectionFromHash('')).toBeNull()
  })
})
