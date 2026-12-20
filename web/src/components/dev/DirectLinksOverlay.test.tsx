import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { directLinks } from '../../lib/directLinks.ts'
import { DirectLinksOverlay, DirectLinksPanel } from './DirectLinksOverlay.tsx'

describe('DirectLinksPanel', () => {
  test('muestra las secciones y abre cada link en otra pestaña', () => {
    const groups = directLinks('oferta-de-prueba')
    const html = renderToStaticMarkup(
      <DirectLinksPanel groups={groups} onClose={() => {}} />,
    )
    for (const group of groups) expect(html).toContain(group.title)
    expect(html).toContain('href="/empleo/oferta-de-prueba"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noreferrer noopener"')
    expect(html.match(/target="_blank"/g)?.length).toBe(
      groups.flatMap((group) => group.links).length,
    )
  })
})

describe('DirectLinksOverlay', () => {
  test('arranca cerrado con el botón accesible', () => {
    const html = renderToStaticMarkup(<DirectLinksOverlay />)
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('aria-controls="dev-direct-links-panel"')
    expect(html).not.toContain('id="dev-direct-links-panel"')
    expect(html).toContain('>Páginas<')
  })
})
