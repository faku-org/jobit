import { describe, expect, test } from 'bun:test'
import { codeMail, escapeHtml, linkMail, renderMail } from './mail-layout.ts'

const ORIGIN = 'https://jobs.test'

describe('renderMail: estructura', () => {
  test('arma un HTML de correo completo y seguro para clientes', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [{ type: 'paragraph', text: 'Cuerpo del mensaje.' }],
      footerNote: 'Te escribimos porque pediste algo en JobIt.',
    })
    expect(mail.html).toStartWith('<!DOCTYPE html>')
    expect(mail.html).toContain('<html lang="es"')
    expect(mail.html).toContain('charset="utf-8"')
    expect(mail.html).toContain('name="viewport"')
    expect(mail.html).toContain('color-scheme" content="light only"')
    expect(mail.html).toContain('role="presentation"')
    expect(mail.html).not.toContain('display:flex')
    expect(mail.html).not.toContain('display:grid')
    expect(mail.html).toContain('width:600px;max-width:600px')
  })

  test('el logo es la URL absoluta del icono y el wordmark va al lado', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [{ type: 'paragraph', text: 'Cuerpo.' }],
    })
    expect(mail.html).toContain(`${ORIGIN}/icon-192.png`)
    expect(mail.html).toContain('alt="JobIt"')
    expect(mail.html).toContain('width="48"')
    expect(mail.html).toContain('>JobIt</td>')
  })

  test('el preheader oculto sale del bloque y se puede pisar', () => {
    const derived = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [{ type: 'paragraph', text: 'Primera línea del cuerpo.' }],
    })
    expect(derived.html).toContain('display:none')
    expect(derived.html).toContain('Primera línea del cuerpo.')
    expect(derived.html).toContain('mso-hide:all')

    const explicit = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      preheader: 'Vista previa elegida',
      blocks: [{ type: 'paragraph', text: 'Otra cosa.' }],
    })
    expect(explicit.html).toContain('Vista previa elegida')
  })

  test('el botón apunta a la URL escapada y la repite debajo en texto', () => {
    const url = `${ORIGIN}/api/empresas/verify?c=1&k=contact&t=abc`
    const mail = linkMail({
      subject: 'Verificá el correo',
      heading: 'Confirmá el correo de tu empresa',
      origin: ORIGIN,
      intro: 'Confirmá este correo:',
      buttonLabel: 'Confirmar correo',
      url,
    })
    expect(mail.html).toContain(
      'href="https://jobs.test/api/empresas/verify?c=1&amp;k=contact&amp;t=abc"',
    )
    expect(mail.html).toContain('Confirmar correo')
    expect(mail.html).toContain('Si el botón no funciona')
    expect(mail.text).toContain(url)
    expect(mail.text).toContain('Confirmar correo')
  })

  test('todo correo abre con el heading, antes de la intro', () => {
    const mail = codeMail({
      subject: 'Tu código de JobIt',
      heading: 'Confirmá tu correo',
      origin: ORIGIN,
      intro: 'Te escribimos este código para confirmar la dirección:',
      code: '123456',
    })
    expect(mail.text.startsWith('Confirmá tu correo\n\n')).toBe(true)
    const headingAt = mail.html.indexOf('Confirmá tu correo')
    const introAt = mail.html.indexOf('Te escribimos este código')
    expect(headingAt).toBeGreaterThan(-1)
    expect(headingAt).toBeLessThan(introAt)
    /* El estilo del título: un escalón sobre el cuerpo, con aire debajo. */
    expect(mail.html).toContain('font-size:22px')
    expect(mail.html).toContain('font-weight:600')
    expect(mail.html).toContain('padding:0 0 20px')
  })

  test('una URL que no es http(s) no se vuelve enlace', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [
        {
          type: 'button',
          label: 'Tocame',
          url: 'javascript:alert(1)',
        },
      ],
    })
    expect(mail.html).not.toContain('javascript:')
    expect(mail.html).toContain('Tocame')
    expect(mail.text).toContain('Tocame')
    expect(mail.text).not.toContain('javascript:')
  })

  test('el pie lleva el porqué, la marca y la política de privacidad', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [{ type: 'paragraph', text: 'Cuerpo.' }],
      footerNote: 'Te escribimos porque pediste algo en JobIt.',
    })
    expect(mail.html).toContain('Te escribimos porque pediste algo en JobIt.')
    expect(mail.html).toContain('JobIt · WeFaber')
    expect(mail.html).toContain(`href="${ORIGIN}/privacidad"`)
    expect(mail.text).toContain('Te escribimos porque pediste algo en JobIt.')
    expect(mail.text).toContain(`Privacidad: ${ORIGIN}/privacidad`)
  })

  test('la lista clave-valor muestra etiqueta y valor en ambos formatos', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [
        {
          type: 'kv',
          items: [
            { label: 'Empresa', value: 'Acme' },
            { label: 'Oferta', value: 'Backend' },
          ],
        },
        { type: 'divider' },
      ],
    })
    expect(mail.html).toContain('Empresa')
    expect(mail.html).toContain('Backend')
    expect(mail.text).toContain('Empresa: Acme')
    expect(mail.text).toContain('Oferta: Backend')
    expect(mail.text).toContain('---')
  })

  test('el asunto queda en una sola línea', () => {
    const mail = renderMail({
      subject: 'Hola\r\nBcc: alguien@ejemplo.com',
      origin: ORIGIN,
      blocks: [{ type: 'paragraph', text: 'Cuerpo.' }],
    })
    expect(mail.subject).toBe('Hola Bcc: alguien@ejemplo.com')
    expect(mail.subject).not.toContain('\n')
  })
})

describe('escapeHtml', () => {
  test('escapa los cinco caracteres que rompen HTML y atributos', () => {
    expect(escapeHtml(`<a href="x">&'`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;&#39;',
    )
  })
})

describe('escape en los bloques', () => {
  test('un nombre de empresa con <script> no entra como HTML', () => {
    const evil = '<script>alert("x")</script>'
    const mail = linkMail({
      subject: 'Verificá el correo',
      heading: 'Confirmá el correo de tu empresa',
      origin: ORIGIN,
      intro: `${evil}: confirmá este correo.`,
      buttonLabel: 'Confirmar correo',
      url: `${ORIGIN}/confirmar`,
    })
    expect(mail.html).not.toContain('<script>')
    expect(mail.html).toContain('&lt;script&gt;')
    expect(mail.html).toContain('&quot;x&quot;')
    /* En texto plano el nombre va tal cual: no hay HTML que romper. */
    expect(mail.text).toContain(evil)
  })

  test('comillas y ampersands en títulos y valores kv no rompen atributos', () => {
    const mail = renderMail({
      subject: 'Hola',
      origin: ORIGIN,
      blocks: [
        { type: 'heading', text: `Dev "senior" & <backend>` },
        {
          type: 'kv',
          items: [{ label: 'Oferta', value: `A&B "C" <D>` }],
        },
      ],
    })
    expect(mail.html).not.toContain('<backend>')
    expect(mail.html).toContain('&lt;backend&gt;')
    expect(mail.html).toContain('A&amp;B &quot;C&quot; &lt;D&gt;')
    expect(mail.text).toContain('A&B "C" <D>')
  })

  test('el código se escapa igual: nunca es HTML crudo', () => {
    const mail = codeMail({
      subject: 'Tu código',
      heading: 'Confirmá tu correo',
      origin: ORIGIN,
      intro: 'Tu código es:',
      code: '<b>123456</b>',
    })
    expect(mail.html).not.toContain('<b>123456</b>')
    expect(mail.html).toContain('&lt;b&gt;123456&lt;/b&gt;')
  })
})

describe('versión de texto', () => {
  test('el código de un solo uso está en el texto, en su propia línea', () => {
    const mail = codeMail({
      subject: 'Tu código de JobIt',
      heading: 'Confirmá tu correo',
      origin: ORIGIN,
      intro: 'Te escribimos este código para confirmar la dirección:',
      code: '123456',
      note: 'Vence en 15 minutos.',
      footerNote: 'Te escribimos porque pediste confirmar un correo.',
    })
    expect(mail.subject).toBe('Tu código de JobIt')
    expect(mail.subject).not.toContain('123456')
    expect(mail.text).toContain('\n123456\n')
    expect(mail.html).toContain('123456')
    expect(mail.text).toContain('Vence en 15 minutos.')
  })

  test('el texto se lee solo: intro, acción y pie', () => {
    const mail = linkMail({
      subject: 'Recuperar el acceso',
      heading: 'Recuperá el acceso',
      origin: ORIGIN,
      intro: 'Acme: pediste un enlace para volver a entrar.',
      buttonLabel: 'Recuperar acceso',
      url: `${ORIGIN}/empresas?recuperar=1.abc`,
      note: 'Vence en 30 minutos.',
      footerNote: 'Te escribimos porque pediste recuperar el acceso.',
    })
    expect(mail.text).toContain('Acme: pediste un enlace para volver a entrar.')
    expect(mail.text).toContain(
      `Recuperar acceso: ${ORIGIN}/empresas?recuperar=1.abc`,
    )
    expect(mail.text).toContain('Vence en 30 minutos.')
    expect(mail.text).toContain('JobIt · WeFaber')
  })
})
