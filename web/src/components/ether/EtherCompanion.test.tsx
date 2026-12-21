import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { EtherMood } from '../../lib/etherOnboarding.ts'
import { ETHER_ORB, EtherCompanion } from './EtherCompanion.tsx'

const MOODS: EtherMood[] = ['greet', 'think', 'point', 'celebrate', 'support']

describe('EtherCompanion', () => {
  test('es decoración: oculto al lector y sin foco', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="greet" />)
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('pointer-events-none')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('<button')
  })

  test('usa el orbe de la casa (canvas de EtherStage) con un gesto por ánimo', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="greet" still />)
    expect(html).toContain('<canvas')
    expect(html).toContain('data-mood="greet"')
    for (const mood of MOODS) {
      const orb = ETHER_ORB[mood]
      expect(orb.state).toBeTruthy()
      expect(orb.expression).toBeTruthy()
    }
    const signatures = MOODS.map((mood) => {
      const orb = ETHER_ORB[mood]
      return `${orb.state}|${orb.expression}|${orb.reaction ?? ''}`
    })
    expect(new Set(signatures).size).toBe(MOODS.length)
  })

  test('con movimiento reducido queda quieto y sin intro', () => {
    for (const mood of MOODS) {
      const still = renderToStaticMarkup(<EtherCompanion mood={mood} still />)
      expect(still).toContain('data-still="true"')
      expect(still).toContain(`data-mood="${mood}"`)
    }
  })

  test('sin pedir quieto, la prueba de servidor lo deja animable', () => {
    const html = renderToStaticMarkup(<EtherCompanion mood="think" />)
    expect(html).toContain('data-still="false"')
  })

  test('el lado y el tamaño se respetan: el layout ocupa size y el canvas lo rodea', () => {
    const html = renderToStaticMarkup(
      <EtherCompanion facing="left" mood="point" size={72} still />,
    )
    expect(html).toContain('width:72px')
    expect(html).toContain('height:72px')
    /* El stage tiene margen de sobra (2,3×) para que el anillo, el glow y la
       onda de ignition no se recorten al arrancar. */
    expect(html).toContain('width:166px')
    expect(html).toContain('height:166px')
  })

  test('interactivo y con señal se renderiza igual, sin controles ni foco', () => {
    const html = renderToStaticMarkup(
      <EtherCompanion
        interactive
        mood="greet"
        signal={{ id: 1, reaction: 'hop' }}
      />,
    )
    expect(html).toContain('<canvas')
    expect(html).not.toContain('<button')
    expect(html).not.toContain('tabindex')
  })
})
