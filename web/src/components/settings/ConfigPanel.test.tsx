import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ConfigPanel } from './ConfigPanel.tsx'
import { syncBlockCount } from './configBlocks.ts'

/* Sin DOM en los tests: el cuerpo se simula con lo que `syncBlockCount` lee
   (`children`, anchos) y escribe (`style`). El efecto que lo llama se ve en el browser. */
const fakeBody = (children: number, overflow = false) => {
  const vars = new Map<string, string>()
  const body = {
    children: { length: children },
    clientWidth: 1000,
    scrollWidth: overflow ? 2000 : 1000,
    style: {
      setProperty: (name: string, value: string) => vars.set(name, value),
    },
  }
  return {
    body: body as unknown as Pick<
      HTMLElement,
      'children' | 'style' | 'scrollWidth' | 'clientWidth'
    >,
    value: () => vars.get('--config-blocks'),
  }
}

describe('ConfigPanel', () => {
  test('sin bloques, --config-blocks queda en auto (sin tope)', () => {
    const fake = fakeBody(0)
    syncBlockCount(fake.body)
    expect(fake.value()).toBe('auto')
  })

  test('con dos bloques, el tope de columnas es 2', () => {
    const fake = fakeBody(2)
    syncBlockCount(fake.body)
    expect(fake.value()).toBe('2')
  })

  test('acompaña los cambios de cantidad de hijos', () => {
    const fake = fakeBody(1)
    syncBlockCount(fake.body)
    expect(fake.value()).toBe('1')
    ;(fake.body as { children: { length: number } }).children.length = 3
    syncBlockCount(fake.body)
    expect(fake.value()).toBe('3')
  })

  test('si el tope deja contenido afuera (desborda a lo ancho), vuelve a auto', () => {
    const fake = fakeBody(1, true)
    syncBlockCount(fake.body)
    expect(fake.value()).toBe('auto')
  })

  test('el render del servidor deja el cuerpo listo para medir', () => {
    const html = renderToStaticMarkup(
      <ConfigPanel id="dispositivos" title="Dispositivos">
        <div>uno</div>
        <div>dos</div>
      </ConfigPanel>,
    )
    expect(html).toContain('data-config-body="dispositivos"')
    expect(html).toContain('config-columns')
  })
})
