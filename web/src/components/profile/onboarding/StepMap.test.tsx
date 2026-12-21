import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Brain, GraduationCap, MapPin } from '../../../lib/icons.tsx'
import { StepMap } from './StepMap.tsx'

const steps = [
  { id: 'studies', icon: GraduationCap, title: '¿Qué estudiaste?' },
  { id: 'where', icon: MapPin, title: '¿Dónde podés trabajar?' },
  { id: 'test', icon: Brain, title: 'Test de autoconocimiento' },
]

const long = [
  ...steps,
  { id: 'areas', icon: MapPin, title: '¿En qué te gustaría trabajar?' },
  { id: 'skills', icon: Brain, title: '¿Y qué sabés hacer?' },
  { id: 'pay', icon: MapPin, title: '¿Cuánto necesitás ganar?' },
  { id: 'shape', icon: Brain, title: '¿Cómo querés trabajar?' },
  { id: 'summary', icon: MapPin, title: 'Así va a quedar tu lista' },
]

describe('StepMap', () => {
  const html = renderToStaticMarkup(
    <StepMap index={1} steps={steps} onSelect={() => {}} />,
  )

  test('es una navegación con nombre y una lista ordenada', () => {
    expect(html).toContain('<nav')
    expect(html).toContain('aria-label="Mapa del recorrido"')
    expect(html).toContain('<ol')
    /* Del actual en adelante hay dos pasos visibles; el anterior queda en el
       grupo compacto de ya vistos. */
    expect(html.match(/<li>/g)).toHaveLength(2)
    expect(html).toContain('aria-label="Ya vistos"')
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

  test('muestra los siguientes tres y cuenta los que faltan', () => {
    const many = renderToStaticMarkup(
      <StepMap index={1} steps={long} onSelect={() => {}} />,
    )
    expect(many.match(/<li>/g)).toHaveLength(3)
    /* 1 visto + 3 visibles = 4 botones; 8 pasos - 1 - 3 = 4 restantes. */
    expect(many.match(/<button/g)).toHaveLength(4)
    expect(many).toContain('¿Dónde podés trabajar?')
    expect(many).toContain('Test de autoconocimiento')
    expect(many).toContain('¿En qué te gustaría trabajar?')
    expect(many).not.toContain('¿Y qué sabés hacer?')
    expect(many).not.toContain('Así va a quedar tu lista')
    expect(many).toContain('Faltan 4 y estás listo')
  })

  test('el último que falta usa singular', () => {
    const many = renderToStaticMarkup(
      <StepMap index={4} steps={long} onSelect={() => {}} />,
    )
    expect(many).toContain('Falta 1 y estás listo')
    expect(many).not.toContain('Faltan')
  })

  test('sin pasos restantes no muestra el contador', () => {
    const many = renderToStaticMarkup(
      <StepMap index={5} steps={long} onSelect={() => {}} />,
    )
    expect(many).not.toContain('y estás listo')
  })
})
