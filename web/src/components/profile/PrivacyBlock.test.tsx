import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { DEFAULT_PRIVACY, privacyOf, withZdr } from '../../lib/privacy.ts'
import { EMPTY_PROFILE } from '../../lib/profile.ts'
import { PrivacyBlock } from './ProfileBlocks.tsx'

const render = (zdr: boolean): string => {
  const privacy = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)
  return renderToStaticMarkup(
    <PrivacyBlock
      counts={{ saved: 0, applications: 0, dismissed: 0 }}
      privacy={zdr ? withZdr(privacy, true) : privacy}
      profile={EMPTY_PROFILE}
      usage={{
        saved: 0,
        applications: 0,
        interviews: 0,
        closed: 0,
        sources: [],
      }}
      onChangePrivacy={() => {}}
      onEraseEverything={() => {}}
      onReplayOnboarding={() => {}}
    />,
  )
}

describe('Configuración → Privacidad: leer los sitios enlazados', () => {
  test('tiene su interruptor con el aviso de qué se manda', () => {
    const html = render(false)
    expect(html).toContain('Leer los sitios que enlazás')
    expect(html).toContain('GitHub se consulta directo desde tu navegador')
    expect(html).toContain('no guarda nada')
    const tag =
      /<button[^>]*aria-label="Leer los sitios que enlazás"[^>]*>/.exec(
        html,
      )?.[0]
    expect(tag).toContain('aria-checked="true"')
    expect(tag).not.toContain('disabled')
  })

  test('permite volver a ver el onboarding sin borrar datos', () => {
    const html = render(false)
    expect(html).toContain('Volver a ver el onboarding')
    expect(html).toContain('Empezar el recorrido')
  })

  test('con ZDR el interruptor queda apagado y bloqueado', () => {
    const html = render(true)
    expect(html).toContain('Modo privado total')
    const tag =
      /<button[^>]*aria-label="Leer los sitios que enlazás"[^>]*>/.exec(
        html,
      )?.[0]
    expect(tag).toBeDefined()
    expect(tag).toContain('disabled')
    expect(tag).toContain('aria-checked="false"')
  })
})
