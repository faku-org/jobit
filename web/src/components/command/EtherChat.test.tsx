import { afterEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { ETHER_CONSENT_KEY, type EtherStatus } from '../../lib/ether.ts'
import {
  EtherChat,
  type EtherChatProps,
  EtherConversation,
} from './EtherChat.tsx'

const realStorage = (globalThis as { localStorage?: Storage }).localStorage

afterEach(() => {
  if (realStorage === undefined) {
    delete (globalThis as { localStorage?: Storage }).localStorage
  } else {
    ;(globalThis as { localStorage?: Storage }).localStorage = realStorage
  }
})

const ready: EtherStatus = {
  signedIn: true,
  premium: true,
  available: true,
  dailyLimit: 20,
  used: 5,
  remaining: 15,
}

const renderChat = (overrides: Partial<EtherChatProps> = {}): string =>
  renderToStaticMarkup(
    <EtherChat
      status={ready}
      statusState="ready"
      titleId="palette-title"
      onBack={() => {}}
      onClose={() => {}}
      onRefreshStatus={() => {}}
      onRemaining={() => {}}
      {...overrides}
    />,
  )

describe('EtherChat: puerta de estado', () => {
  test('cargando muestra el aviso y no el campo de mensaje', () => {
    const html = renderChat({ status: null, statusState: 'loading' })
    expect(html).toContain('Consultando el estado de Ether…')
    expect(html).not.toContain('textarea')
  })

  test('error de estado ofrece reintentar', () => {
    const html = renderChat({ status: null, statusState: 'error' })
    expect(html).toContain('No se pudo consultar el estado de Ether.')
    expect(html).toContain('Reintentar')
  })

  test('anónimo pide entrar a la cuenta', () => {
    const html = renderChat({
      status: { ...ready, signedIn: false, premium: false },
    })
    expect(html).toContain('Entrá a tu cuenta para usar Ether')
    expect(html).not.toContain('textarea')
  })

  test('sin plan premium explica que es para cuentas premium', () => {
    const html = renderChat({ status: { ...ready, premium: false } })
    expect(html).toContain('plan premium')
    expect(html).not.toContain('textarea')
  })

  test('sin proveedor disponible lo dice', () => {
    const html = renderChat({ status: { ...ready, available: false } })
    expect(html).toContain('Ether no está disponible en este momento')
    expect(html).not.toContain('textarea')
  })

  test('con cupo agotado muestra el tope diario', () => {
    const html = renderChat({
      status: { ...ready, used: 20, remaining: 0 },
    })
    expect(html).toContain('Llegaste al tope diario de Ether (20 preguntas)')
    expect(html).not.toContain('textarea')
  })
})

describe('EtherChat: consentimiento y composición', () => {
  test('listo muestra aviso de Anthropic, checkbox sin marcar, campo deshabilitado y tope', () => {
    const html = renderChat()
    expect(html).toContain('Ether')
    expect(html).toContain('Te quedan 15 de 20 preguntas hoy')
    expect(html).toContain('Anthropic procesa tu mensaje')
    expect(html).toContain('Antes de preguntar')
    const checkbox = /<input[^>]*type="checkbox"[^>]*>/.exec(html)?.[0] ?? ''
    expect(checkbox).toBeTruthy()
    expect(checkbox).not.toContain('checked')
    expect(/<textarea[^>]*>/.exec(html)?.[0] ?? '').toMatch(/\sdisabled=""/)
    expect(html).toContain('0/1000')
    expect(html).toMatch(/maxlength="1000"/i)
    expect(html).toContain('Enter envía · Shift+Enter hace una línea nueva')
    expect(html).toContain('Enviar')
  })

  test('si ya aceptó antes, el consentimiento queda marcado y el campo habilitado', () => {
    ;(globalThis as { localStorage?: Storage }).localStorage = {
      getItem: (key: string) => (key === ETHER_CONSENT_KEY ? '1' : null),
      setItem: () => {},
      removeItem: () => {},
    } as unknown as Storage
    const html = renderChat()
    const checkbox = /<input[^>]*type="checkbox"[^>]*>/.exec(html)?.[0] ?? ''
    expect(checkbox).toContain('checked')
    expect(html).toContain(
      'Anthropic procesa tu mensaje. No se guarda la conversación.',
    )
    expect(/<textarea[^>]*>/.exec(html)?.[0] ?? '').not.toMatch(/\sdisabled=""/)
    expect(html).not.toContain('Antes de preguntar')
    /* Vacío: el botón de enviar sigue apagado aunque ya haya aceptado. */
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>[\s\S]*?Enviar/)
  })
})

describe('EtherConversation', () => {
  test('pinta texto plano con saltos, sin interpretar HTML', () => {
    const html = renderToStaticMarkup(
      <EtherConversation
        errorKey={null}
        messages={[
          { id: 'u1', role: 'user', text: '<b>hola</b>' },
          { id: 'a1', role: 'assistant', text: 'línea 1\nlínea 2' },
        ]}
        sending={false}
      />,
    )
    expect(html).toContain('role="log"')
    expect(html).toContain('&lt;b&gt;hola&lt;/b&gt;')
    expect(html).not.toContain('<b>hola</b>')
    expect(html).toContain('whitespace-pre-wrap')
    expect(html).toContain('Tu mensaje')
    expect(html).toContain('Respuesta de Ether')
    expect(html).toContain('línea 1\nlínea 2')
  })

  test('muestra pensando mientras espera y el error traducido', () => {
    const sending = renderToStaticMarkup(
      <EtherConversation messages={[]} sending errorKey={null} />,
    )
    expect(sending).toContain('Ether está pensando…')
    const failed = renderToStaticMarkup(
      <EtherConversation
        errorKey="ether.chat.error.premium"
        messages={[{ id: 'u1', role: 'user', text: 'hola' }]}
        sending={false}
      />,
    )
    expect(failed).toContain('role="alert"')
    expect(failed).toContain('Ether requiere un plan premium vigente.')
  })
})

describe('EtherChat: efímero', () => {
  test('no guarda mensajes ni usa HTML crudo', () => {
    const source = readFileSync(
      new URL('./EtherChat.tsx', import.meta.url),
      'utf8',
    )
    expect(source).not.toContain('localStorage')
    expect(source).not.toContain('sessionStorage')
    expect(source).not.toContain('dangerouslySetInnerHTML')
  })
})
