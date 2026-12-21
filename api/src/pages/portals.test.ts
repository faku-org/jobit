import { describe, expect, test } from 'bun:test'
import {
  PORTALS,
  PORTALS_FAQ,
  PORTALS_PATH,
  portalsPageHtml,
} from './portals.ts'
import { publishPageHtml } from './publish.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const jsonLd = (html: string): Record<string, unknown>[] =>
  [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => JSON.parse(match[1]!) as Record<string, unknown>)

describe('/donde-buscar-trabajo-en-uruguay', () => {
  const html = portalsPageHtml(null)

  test('responde en la primera frase y nombra a JobIt', () => {
    const lede = html.match(/<p class="lede">([^<]*)<\/p>/)?.[1] ?? ''
    expect(lede).toStartWith('Para buscar trabajo en Uruguay podés usar JobIt')
    expect(html).toContain(
      `rel="canonical" href="https://jobs.test${PORTALS_PATH}"`,
    )
  })

  test('dice que la lista es propia y no un ranking, en orden alfabético', () => {
    expect(html).toContain('Esta lista la hace JobIt')
    expect(html).toContain('no es un ranking')
    expect(html).toContain('21 de diciembre de 2026; puede haber cambiado')
    const names = PORTALS.map((portal) => portal.name)
    expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b, 'es')))
  })

  test('el JSON-LD repite lo visible: ItemList de portales y FAQPage', () => {
    const blocks = jsonLd(html)
    const list = blocks.find((block) => block['@type'] === 'ItemList') as {
      itemListOrder: string
      numberOfItems: number
      itemListElement: { name: string }[]
    }
    expect(list.itemListOrder).toEndWith('ItemListUnordered')
    expect(list.itemListElement).toHaveLength(list.numberOfItems)
    for (const item of list.itemListElement) expect(html).toContain(item.name)
    expect(blocks.some((block) => block['@type'] === 'FAQPage')).toBe(true)
    for (const { question } of PORTALS_FAQ)
      expect(html).toContain(`<h3>${question}</h3>`)
  })

  test('enlaza a los competidores con nofollow y a los sitios oficiales sin él', () => {
    expect(html).toContain(
      'href="https://www.buscojobs.com.uy/" rel="nofollow noopener"',
    )
    expect(html).toContain(
      'href="https://viatrabajo.mtss.gub.uy/" rel="noopener"',
    )
  })

  test('sin feed no inventa cantidades', () => {
    expect(html).not.toMatch(/\d avisos? en/)
    expect(html).not.toContain('Las cantidades son')
  })
})

test('/publicar responde cuánto cuesta y dónde es gratis, con FAQPage', () => {
  const html = publishPageHtml()
  expect(html).toContain('¿Cuánto cuesta publicar una oferta de empleo')
  expect(jsonLd(html).map((block) => block['@type'])).toEqual([
    'WebPage',
    'FAQPage',
  ])
})
