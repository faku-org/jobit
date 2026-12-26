import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Combobox, comboboxListClass } from './Combobox.tsx'

const entries = [
  { id: 'basico', label: 'Ciclo básico completo', group: 'Secundaria' },
]

describe('Combobox', () => {
  test('el contenedor de opciones deja aire arriba y abajo al abrir', () => {
    expect(comboboxListClass.split(' ')).toContain('p-2')
    expect(comboboxListClass.split(' ')).toContain('scroll-p-2')
  })

  test('el campo es un combobox con nombre accesible', () => {
    const html = renderToStaticMarkup(
      <Combobox
        entries={entries}
        label="Títulos"
        onChange={() => {}}
        placeholder="Buscá tu título"
        selected={[]}
      />,
    )
    expect(html).toContain('role="combobox"')
    expect(html).toContain('aria-label="Títulos"')
  })
})
