import {
  INDICATORS,
  MONOTRIBUTO_PAYMENTS,
  formatAmount,
  formatIndicator,
} from '@jobit/worker/business-indicators'
import { afterEach, describe, expect, setSystemTime, test } from 'bun:test'
import { businessPageHtml } from './business.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const STALE = 'Puede haber un valor más nuevo'

afterEach(() => {
  setSystemTime()
})

describe('/emprendedores', () => {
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
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/emprendedores"',
    )
    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain('href="/?view=business#mercado"')
  })

  test('avisa cuando un valor puede haber cambiado', () => {
    setSystemTime(new Date('2026-12-21T12:00:00Z'))
    expect(businessPageHtml()).not.toContain(STALE)
    setSystemTime(new Date('2027-01-02T12:00:00Z'))
    expect(businessPageHtml()).toContain(STALE)
  })
})
