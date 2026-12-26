import {
  BCU_RATES,
  INDICATORS,
  MONOTRIBUTO_PAYMENTS,
  formatAmount,
  PENDING_INDICATORS,
  formatIndicator,
} from '@jobit/worker/business-indicators'
import { SECTORS } from '@jobit/worker/business-sectors'
import { afterEach, describe, expect, setSystemTime, test } from 'bun:test'
import { businessPageHtml } from './business.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const STALE = 'Puede haber un valor más nuevo'

afterEach(() => {
  setSystemTime()
})

describe('/emprender', () => {
  test('muestra cada indicador con su fuente oficial', () => {
    const html = businessPageHtml()
    for (const entry of Object.values(INDICATORS)) {
      expect(html).toContain(formatIndicator(entry, 'es-UY'))
      expect(html).toContain(`href="${entry.source.url}"`)
    }
    for (const { amounts } of MONOTRIBUTO_PAYMENTS.rows)
      for (const amount of amounts)
        expect(html).toContain(`<td>${formatAmount(amount, 'es-UY')}</td>`)
  })

  test('es indexable: canonical, un h1 y FAQPage', () => {
    const html = businessPageHtml()
    expect(html).toContain('rel="canonical" href="https://jobs.test/emprender"')
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain('"@type":"ItemList"')
    expect(html).toContain('href="/?view=business#mercado"')
  })

  test('cada sector tiene su enlace y su opción en el desplegable', () => {
    const html = businessPageHtml()
    for (const { slug } of SECTORS) {
      expect(html).toContain(`href="/emprender/${slug}"`)
      expect(html).toContain(`<option value="${slug}">`)
    }
  })

  test('una sección por vez: el índice nombra cada una', () => {
    const html = businessPageHtml()
    const ids = [
      ...html.matchAll(/<section class="sec one-at-a-time" id="([^"]+)"/g),
    ].map((match) => match[1])
    const links = [...html.matchAll(/<li><a href="#([^"]+)"/g)].map(
      (match) => match[1],
    )
    expect(ids.length).toBeGreaterThan(1)
    expect(links).toEqual(ids)
    expect(html.match(/aria-current="true"/g)).toHaveLength(1)
  })

  test('lo que no se pudo verificar se dice, con su fuente', () => {
    const html = businessPageHtml()
    expect(html.match(/Pendiente: no pudimos confirmar/g)).toHaveLength(
      Object.keys(PENDING_INDICATORS).length,
    )
  })

  test('las cotizaciones llevan su fecha, y sin ellas queda el enlace', () => {
    const html = businessPageHtml([
      { id: 'USD', value: 41.413, date: '2026-12-21' },
    ])
    expect(html).toContain('41,413')
    expect(html).toContain('21 de diciembre de 2026')

    const empty = businessPageHtml()
    expect(empty).toContain('El Banco Central todavía no contestó')
    expect(empty).toContain(`href="${BCU_RATES.url}"`)
  })

  test('avisa cuando un valor puede haber cambiado', () => {
    setSystemTime(new Date('2026-12-26T12:00:00Z'))
    expect(businessPageHtml()).not.toContain(STALE)
    setSystemTime(new Date('2027-01-02T12:00:00Z'))
    expect(businessPageHtml()).toContain(STALE)
  })
})
