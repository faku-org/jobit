import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConfigPanel } from './ConfigPanel.tsx'

const render = (hint?: string) =>
  renderToStaticMarkup(
    <ConfigPanel hint={hint} id="dispositivos" title="Dispositivos">
      <div>uno</div>
      <div>dos</div>
    </ConfigPanel>,
  )

describe('ConfigPanel', () => {
  test('es una tarjeta clara con el ancla y el título que la nombran', () => {
    const html = render()
    expect(html).toContain('id="dispositivos"')
    expect(html).toContain('aria-labelledby="dispositivos-title"')
    expect(html).toContain('id="dispositivos-title"')
    expect(html).toContain('>Dispositivos</h2>')
    expect(html).toContain('bg-surface')
    expect(html).toContain('on-card')
  })

  test('ya no es la isla oscura ni reparte en columnas', () => {
    const html = render('Ayuda')
    expect(html).not.toContain('bg-panel')
    expect(html).not.toContain('config-columns')
    expect(html).not.toContain('data-config-body')
  })

  test('la línea de ayuda va solo si hay', () => {
    expect(render('Una línea')).toContain('Una línea')
    expect(render()).not.toContain('<p')
  })

  test('el contenido queda dentro, uno debajo del otro', () => {
    const html = render()
    expect(html).toContain('<div>uno</div><div>dos</div>')
    expect(html).toContain('flex-col')
  })
})
