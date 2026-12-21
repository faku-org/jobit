import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { DeviceSync } from '../../hooks/useDeviceSync.ts'
import { DEFAULT_PRIVACY, privacyOf, withZdr } from '../../lib/privacy.ts'
import { EMPTY_PROFILE } from '../../lib/profile.ts'
import { EMPTY_RESUME } from '../../lib/resume.ts'
import { EMPTY_PREFERENCES } from '../../lib/types.ts'
import { Onboarding, StepBody } from './Onboarding.tsx'

const noop = () => Promise.resolve()
const sync: DeviceSync = {
  linked: false,
  blocked: false,
  busy: false,
  error: '',
  pairing: null,
  notice: '',
  startPairing: noop,
  cancelPairing: noop,
  claim: () => Promise.resolve(true),
  unlink: noop,
}

const render = (showWelcome: boolean, zdr = false) => {
  const open = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)
  return renderToStaticMarkup(
    <Onboarding
      categories={[]}
      departments={[]}
      deviceSync={sync}
      preferences={EMPTY_PREFERENCES}
      privacy={zdr ? withZdr(open, true) : open}
      profile={EMPTY_PROFILE}
      resume={EMPTY_RESUME}
      showWelcome={showWelcome}
      onChangePrivacy={() => {}}
      onFinish={() => {}}
      onOpenTest={() => {}}
      onWelcomeSeen={() => {}}
    />,
  )
}

describe('Onboarding con Ether', () => {
  test('la bienvenida la saluda y avisa que habla un guion', () => {
    const html = render(true)
    expect(html).toContain('Bienvenido a JobIt')
    expect(html).toContain('aria-label="Ether, la guía del recorrido"')
    expect(html).toContain('Hola, soy Ether')
    expect(html).toContain('escrito de antemano')
    expect(html).toContain('data-mood="greet"')
  })

  test('con el modo privado total prendido lo acompaña', () => {
    const html = render(true, true)
    expect(html).toContain('Modo privado total prendido')
    expect(html).toContain('data-mood="support"')
  })

  test('quien ya vio la bienvenida arranca en el alta, con Ether señalando', () => {
    const html = render(false)
    expect(html).toContain('Armemos tu lista')
    expect(html).not.toContain('Bienvenido a JobIt')
    expect(html).toContain('Elegí cómo arrancar')
    expect(html).toContain('data-mood="point"')
  })

  test('Ether no tapa los controles: una columna propia y un solo aside', () => {
    const html = render(true)
    expect(html.match(/<aside/g)).toHaveLength(1)
    expect(html).toContain('xl:grid-cols-[16rem_32rem_16rem]')
    expect(html).toContain('xl:col-start-1')
    // Los avisos de lector van en una región educada, no asertiva.
    expect(html).toContain('aria-live="polite"')
    expect(html).not.toContain('aria-live="assertive"')
  })

  test('mantiene lo de siempre: omitir el alta y ver las ofertas', () => {
    const html = render(false)
    expect(html).toContain('Prefiero contestar yo')
    expect(html).toContain('Ver las ofertas sin configurar')
  })

  test('respeta las áreas seguras y marca la capa para ocultar la píldora dev', () => {
    const html = render(true)
    expect(html).toContain('data-onboarding')
    expect(html).toContain('pt-[max(1.5rem,env(safe-area-inset-top))]')
    expect(html).toContain('pb-[max(1.5rem,env(safe-area-inset-bottom))]')
    // Las tarjetas de bienvenida comparten el px-5 de la tarjeta de paso.
    expect(html).toContain('bg-surface px-5 py-3')
  })

  test('el cuerpo del paso mide el alto con el viewport y avisa con blur y máscara', () => {
    const html = renderToStaticMarkup(
      <StepBody step="studies">
        <p>Contenido</p>
      </StepBody>,
    )
    expect(html).toContain('max-h-[48svh]')
    expect(html).toContain('xl:max-h-[58svh]')
    expect(html).toContain('scroll-hint')
    expect(html).toContain('backdrop-glass')
    expect(html).not.toContain('rounded-full bg-onpanel-wash')
    expect(html).toContain('Seguí bajando, hay más')
  })
})
