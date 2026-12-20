import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { EtherMood } from '../../lib/etherOnboarding.ts'
import { EtherCompanion } from './EtherCompanion.tsx'

const MOODS: EtherMood[] = ['greet', 'think', 'point', 'celebrate', 'support']

describe('EtherCompanion', () => {
  test('es decoración: oculto al lector y sin foco', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="greet" />)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('pointer-events-none')
    expect(html).toContain('focusable="false"')
    expect(html).not.toContain('tabindex')
  })

  test('cada estado se dibuja distinto aun sin movimiento', () => {
    const faces = MOODS.map((mood) => {
      const html = renderToStaticMarkup(<EtherCompanion mood={mood} still />)
      expect(html).toContain(`data-mood="${mood}"`)
      return /<g>.*<\/g>/.exec(html)?.[0]
    })
    expect(faces.every((face) => face !== undefined)).toBe(true)
    expect(new Set(faces).size).toBe(MOODS.length)
  })

  test('con movimiento reducido no lleva nada animado', () => {
    for (const mood of MOODS) {
      const still = renderToStaticMarkup(<EtherCompanion mood={mood} still />)
      expect(still).toContain('data-still="true"')
      // Sin estilos inline de animación: ni opacidad inicial ni transformaciones.
      expect(still).not.toContain('opacity:0')
      expect(still).not.toContain('transform:')
    }
  })

  test('sin pedir quieto, la prueba de servidor lo deja animable', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="think" />)
    expect(html).toContain('data-still="false"')
  })

  test('solo usa colores de la paleta, nunca hex sueltos', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="celebrate" still />)
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(html).toContain('var(--color-panel)')
    expect(html).toContain('var(--color-brand)')
  })

  test('el lado y el tamaño se respetan', () => {
    const html = renderToStaticMarkup(
      <EtherCompanion facing="left" mood="point" size={72} still />,
    )
    expect(html).toContain('width:72px')
    expect(html).toContain('height:72px')
  })
})
