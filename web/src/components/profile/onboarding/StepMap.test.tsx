import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Brain, GraduationCap, MapPin } from '../../../lib/icons.tsx'
import { mapWindow, StepMap } from './StepMap.tsx'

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
    expect(html.match(/<li/g)).toHaveLength(3)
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

  test('cuenta los pasos que faltan después del actual', () => {
    expect(html).toContain('Falta 1 y estás listo.')
    expect(html).toContain('data-left="1"')
  })
})

describe('StepMap, con un recorrido largo', () => {
  const many = Array.from({ length: 9 }, (_, n) => ({
    id: `s${n}`,
    icon: Brain,
    title: `Pregunta ${n}`,
  }))

  test('muestra el anterior, el actual y los tres que siguen', () => {
    const html = renderToStaticMarkup(
      <StepMap index={3} steps={many} onSelect={() => {}} />,
    )
    expect(html.match(/<li/g)).toHaveLength(5)
    for (const n of [2, 3, 4, 5, 6]) expect(html).toContain(`Pregunta ${n}`)
    for (const n of [0, 1, 7, 8]) expect(html).not.toContain(`Pregunta ${n}`)
    expect(html).toContain('Faltan 5 y estás listo.')
    expect(html.match(/aria-current="step"/g)).toHaveLength(1)
  })

  test('al principio no hay anterior y en el último avisa que es el último', () => {
    const first = renderToStaticMarkup(
      <StepMap index={0} steps={many} onSelect={() => {}} />,
    )
    expect(first.match(/<li/g)).toHaveLength(4)
    expect(first).toContain('Faltan 8 y estás listo.')
    const last = renderToStaticMarkup(
      <StepMap index={8} steps={many} onSelect={() => {}} />,
    )
    expect(last.match(/<li/g)).toHaveLength(2)
    expect(last).toContain('Es el último')
  })

  test('mapWindow recorta bien los bordes', () => {
    expect(mapWindow(9, 0)).toEqual({ from: 0, to: 4, left: 8 })
    expect(mapWindow(9, 8)).toEqual({ from: 7, to: 9, left: 0 })
    expect(mapWindow(2, 0)).toEqual({ from: 0, to: 2, left: 1 })
  })
})
