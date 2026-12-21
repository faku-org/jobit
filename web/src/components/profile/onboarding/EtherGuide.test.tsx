import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { EtherCue } from '../../../lib/etherOnboarding.ts'
import { EtherGuide } from './EtherGuide.tsx'

const cue: EtherCue = {
  id: 'x',
  mood: 'point',
  key: 'onboarding.ether.studies.ask',
  text: 'Empiezo por los estudios.',
}

describe('EtherGuide', () => {
  const html = renderToStaticMarkup(<EtherGuide cue={cue} side="right" />)

  test('anuncia el mensaje una sola vez, en una región educada', () => {
    const status = /<div[^>]*role="status"[^>]*>/.exec(html)?.[0] ?? ''
    expect(status).toContain('aria-live="polite"')
    expect(status).toContain('aria-atomic="true"')
    expect(status).toContain('sr-only')
    // El texto está dos veces en el HTML, pero la burbuja visible es muda.
    expect(html.split('Empiezo por los estudios.')).toHaveLength(3)
    const bubble = /<p[^>]*>Empiezo por los estudios\.<\/p>/.exec(html)?.[0]
    expect(bubble).toContain('aria-hidden="true"')
  })

  test('no es interactivo: nada que robe el foco', () => {
    expect(html).not.toContain('<button')
    expect(html).not.toContain('tabindex')
    expect(html).not.toContain('<a ')
  })

  test('es un aside con nombre y dice de qué lado está', () => {
    expect(html).toContain('<aside')
    expect(html).toContain('aria-label="Ether, la guía del recorrido"')
    expect(html).toContain('data-side="right"')
  })

  test('reserva el alto de su mensaje para que nada salte', () => {
    expect(html).toContain('min-h-[5.5rem]')
    // En teléfono la burbuja se ancla abajo del alto reservado: el ritmo
    // vertical no cambia según los renglones de la frase.
    expect(html).toContain('flex-col justify-end')
  })

  test('el orbe es interactivo y la columna ya no usa layout recto', () => {
    expect(html).toContain('data-interactive="true"')
    expect(html).not.toContain('data-projection-id')
  })
})
