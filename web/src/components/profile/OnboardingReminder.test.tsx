import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { OnboardingReminder } from './OnboardingReminder.tsx'

describe('OnboardingReminder', () => {
  test('Ether cuenta los beneficios y ofrece empezar o posponer', () => {
    const html = renderToStaticMarkup(
      <OnboardingReminder onStart={() => {}} onSnooze={() => {}} />,
    )
    expect(html).toContain('data-onboarding-reminder')
    expect(html).toContain(
      'aria-label="Ether te cuenta los beneficios de tu perfil"',
    )
    expect(html).toContain('¿Armamos tu perfil?')
    expect(html).toContain('recomendaciones')
    expect(html).toContain('Armar mi perfil')
    expect(html).toContain('Ahora no')
    expect(html).toContain('data-mood="greet"')
  })
})
