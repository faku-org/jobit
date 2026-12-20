import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Brain, GraduationCap, MapPin } from '../../../lib/icons.tsx'
import { StepMap } from './StepMap.tsx'

const steps = [
  { id: 'studies', icon: GraduationCap, title: '¿Qué estudiaste?' },
  { id: 'where', icon: MapPin, title: '¿Dónde podés trabajar?' },
  { id: 'test', icon: Brain, title: 'Test de autoconocimiento' },
]

describe('StepMap', () => {
  const html = renderToStaticMarkup(
    <StepMap index={1} steps={steps} onSelect={() => {}} />,
  )

  test('es una navegación con nombre y una lista ordenada', () => {
    expect(html).toContain('<nav')
    expect(html).toContain('aria-label="Mapa del recorrido"')
    expect(html).toContain('<ol')
    expect(html.match(/<li>/g)).toHaveLength(3)
  })

  test('marca el paso de ahora y solo ese', () => {
    expect(html.match(/aria-current="step"/g)).toHaveLength(1)
    const current = /<button[^>]*aria-current="step"[^>]*>.*?<\/button>/.exec(
      html,
    )?.[0]
    expect(current).toContain('¿Dónde podés trabajar?')
  })

  test('cada paso es un botón alcanzable con teclado', () => {
    expect(html.match(/<button/g)).toHaveLength(3)
    expect(html.match(/type="button"/g)).toHaveLength(3)
    expect(html).not.toContain('tabindex="-1"')
  })
})
