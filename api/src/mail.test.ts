import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const { mailEnabled, mailProvider, sendMail } = await import('./mail.ts')

const ENV_KEYS = [
  'MAIL_PROVIDER',
  'MAIL_FROM',
  'RESEND_API_KEY',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_EMAIL_TOKEN',
  'CLOUDFLARE_EMAIL_TOKEN_FILE',
  'ADMIN_INSECURE_COOKIES',
] as const

const FROM = 'JobIt <no-reply@dominio-de-prueba.net>'
const TO = 'persona@ejemplo.com'
const ACCOUNT_ID = 'cuenta-de-prueba'
const CF_TOKEN = 'token-de-cloudflare-de-prueba'
const RESEND_KEY = 'token-de-resend-de-prueba'

const MAIL = {
  to: TO,
  subject: 'Código para cambiar la contraseña',
  text: 'poné este código\n\n123456',
  html: '<p>poné este código</p>',
}

interface CapturedCall {
  url: string
  init: RequestInit
}

let calls: CapturedCall[] = []
let respond: () => Response
const realFetch = globalThis.fetch
const realLog = console.log
const realError = console.error
let logs: string[] = []
let errors: string[] = []
let savedEnv: Record<string, string | undefined> = {}
let tempDirs: string[] = []

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

const cloudflareOk = (result: Record<string, string[]>): Response =>
  jsonResponse({
    success: true,
    errors: [],
    result: {
      message_id: 'mensaje-de-prueba',
      delivered: [],
      permanent_bounces: [],
      queued: [],
      suppressed_recipients: [],
      ...result,
    },
  })

const configureCloudflare = (): void => {
  process.env.CLOUDFLARE_ACCOUNT_ID = ACCOUNT_ID
  process.env.CLOUDFLARE_EMAIL_TOKEN = CF_TOKEN
}

const configureResend = (): void => {
  process.env.RESEND_API_KEY = RESEND_KEY
}

const header = (init: RequestInit, name: string): string => {
  const headers = init.headers as Record<string, string>
  return headers[name] ?? headers[name.toLowerCase()] ?? ''
}

const bodyOf = (call: CapturedCall): Record<string, unknown> =>
  JSON.parse(String(call.init.body)) as Record<string, unknown>

beforeEach(() => {
  savedEnv = {}
  for (const key of ENV_KEYS) {
    savedEnv[key] = process.env[key]
    delete process.env[key]
  }
  process.env.MAIL_FROM = FROM
  calls = []
  logs = []
  errors = []
  tempDirs = []
  console.log = (...args: unknown[]): void => {
    logs.push(args.map(String).join(' '))
  }
  console.error = (...args: unknown[]): void => {
    errors.push(args.map(String).join(' '))
  }
  globalThis.fetch = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    calls.push({ url: String(input), init: init ?? {} })
    return respond()
  }) as typeof fetch
})

afterEach(() => {
  globalThis.fetch = realFetch
  console.log = realLog
  console.error = realError
  for (const key of ENV_KEYS) {
    const value = savedEnv[key]
    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

describe('selección de proveedor', () => {
  test('sin configurar: apagado', () => {
    expect(mailProvider()).toBeNull()
    expect(mailEnabled()).toBe(false)
  })

  test('solo Cloudflare: Cloudflare', () => {
    configureCloudflare()
    expect(mailProvider()).toBe('cloudflare')
    expect(mailEnabled()).toBe(true)
  })

  test('solo Resend: Resend', () => {
    configureResend()
    expect(mailProvider()).toBe('resend')
    expect(mailEnabled()).toBe(true)
  })

  test('los dos configurados, sin MAIL_PROVIDER: Cloudflare', () => {
    configureCloudflare()
    configureResend()
    expect(mailProvider()).toBe('cloudflare')
  })

  test('MAIL_PROVIDER=resend manda sobre Cloudflare', () => {
    configureCloudflare()
    configureResend()
    process.env.MAIL_PROVIDER = 'resend'
    expect(mailProvider()).toBe('resend')
  })

  test('MAIL_PROVIDER=cloudflare sin la cuenta completa no cae a Resend', () => {
    process.env.CLOUDFLARE_ACCOUNT_ID = ACCOUNT_ID
    configureResend()
    process.env.MAIL_PROVIDER = 'cloudflare'
    expect(mailProvider()).toBeNull()
    expect(mailEnabled()).toBe(false)
  })

  test('MAIL_PROVIDER=resend sin clave no cae a Cloudflare', () => {
    configureCloudflare()
    process.env.MAIL_PROVIDER = 'resend'
    expect(mailProvider()).toBeNull()
    expect(mailEnabled()).toBe(false)
  })

  test('MAIL_PROVIDER con un valor desconocido apaga el correo', () => {
    configureCloudflare()
    configureResend()
    process.env.MAIL_PROVIDER = 'otra-cosa'
    expect(mailProvider()).toBeNull()
    expect(mailEnabled()).toBe(false)
  })

  test('proveedor configurado sin MAIL_FROM: hay proveedor pero no se manda', () => {
    configureCloudflare()
    delete process.env.MAIL_FROM
    expect(mailProvider()).toBe('cloudflare')
    expect(mailEnabled()).toBe(false)
  })

  test('CLOUDFLARE_EMAIL_TOKEN_FILE gana sobre el token inline', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'jobit-mail-'))
    tempDirs.push(dir)
    const path = join(dir, 'cloudflare.token')
    writeFileSync(path, 'token-desde-el-archivo\n')
    process.env.CLOUDFLARE_ACCOUNT_ID = ACCOUNT_ID
    process.env.CLOUDFLARE_EMAIL_TOKEN = CF_TOKEN
    process.env.CLOUDFLARE_EMAIL_TOKEN_FILE = path
    respond = () => cloudflareOk({ delivered: [TO] })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(true)
    expect(header(calls[0]?.init ?? {}, 'authorization')).toBe(
      'Bearer token-desde-el-archivo',
    )
  })

  test('un CLOUDFLARE_EMAIL_TOKEN_FILE ilegible apaga Cloudflare', () => {
    process.env.CLOUDFLARE_ACCOUNT_ID = ACCOUNT_ID
    process.env.CLOUDFLARE_EMAIL_TOKEN = CF_TOKEN
    process.env.CLOUDFLARE_EMAIL_TOKEN_FILE = '/no/existe/cloudflare.token'
    expect(mailProvider()).toBeNull()
  })
})

describe('Cloudflare', () => {
  test('la forma del pedido: URL de la cuenta, bearer y cuerpo', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ delivered: [TO] })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0]?.url).toBe(
      `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/email/sending/send`,
    )
    expect(calls[0]?.init.method).toBe('POST')
    expect(header(calls[0]?.init ?? {}, 'authorization')).toBe(
      `Bearer ${CF_TOKEN}`,
    )
    expect(header(calls[0]?.init ?? {}, 'content-type')).toBe(
      'application/json',
    )
    expect(bodyOf(calls[0] as CapturedCall)).toEqual({
      to: TO,
      from: FROM,
      subject: MAIL.subject,
      text: MAIL.text,
      html: MAIL.html,
    })
  })

  test('delivered: mandado', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ delivered: [TO] })
    expect((await sendMail(MAIL)).ok).toBe(true)
  })

  test('queued: mandado', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ queued: [TO] })
    expect((await sendMail(MAIL)).ok).toBe(true)
  })

  test('permanent_bounces: falla con mensaje claro, sin el token', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ permanent_bounces: [TO] })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok) {
      expect(sent.error).toContain('permanente')
      expect(sent.error).not.toContain(CF_TOKEN)
    }
  })

  test('un rebote con la dirección en otras mayúsculas sigue siendo un rebote', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ permanent_bounces: [TO.toUpperCase()] })
    expect((await sendMail(MAIL)).ok).toBe(false)
  })

  test('el pedido lleva un tiempo máximo, para no colgar a quien espera', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ delivered: [TO] })
    await sendMail(MAIL)
    expect(calls[0]?.init.signal).toBeInstanceOf(AbortSignal)
  })

  test('suppressed_recipients: falla con mensaje claro', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ suppressed_recipients: [TO] })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok) expect(sent.error).toContain('suprimida')
  })

  test('success:false: falla y no filtra el token en el log', async () => {
    configureCloudflare()
    respond = () =>
      jsonResponse({
        success: false,
        errors: [{ code: 1234, message: `rechazado (${CF_TOKEN})` }],
        result: null,
      })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok) expect(sent.error).not.toContain(CF_TOKEN)
    expect(errors.join('\n')).not.toContain(CF_TOKEN)
  })

  test('no-2xx: falla y limpia el token del detalle', async () => {
    configureCloudflare()
    respond = () =>
      new Response(`error del proveedor con ${CF_TOKEN}`, { status: 401 })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok)
      expect(sent.error).toBe('el servicio de correo rechazó el envío')
    expect(errors.join('\n')).not.toContain(CF_TOKEN)
  })

  test('error de red: falla con el mensaje de contacto', async () => {
    configureCloudflare()
    respond = () => {
      throw new Error('sin red')
    }

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok)
      expect(sent.error).toBe('no se pudo contactar al servicio de correo')
  })

  test('success:true sin el destinatario en delivered ni queued: falla', async () => {
    configureCloudflare()
    respond = () => cloudflareOk({ delivered: ['otra@ejemplo.com'] })
    expect((await sendMail(MAIL)).ok).toBe(false)
  })
})

describe('Resend', () => {
  test('sigue mandando como antes', async () => {
    configureResend()
    respond = () => jsonResponse({ id: 'mensaje-de-prueba' })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(true)
    expect(calls[0]?.url).toBe('https://api.resend.com/emails')
    expect(header(calls[0]?.init ?? {}, 'authorization')).toBe(
      `Bearer ${RESEND_KEY}`,
    )
    expect(bodyOf(calls[0] as CapturedCall)).toEqual({
      from: FROM,
      to: [TO],
      subject: MAIL.subject,
      text: MAIL.text,
      html: MAIL.html,
    })
  })

  test('un no-2xx sigue siendo un rechazo', async () => {
    configureResend()
    respond = () => new Response('no', { status: 422 })

    const sent = await sendMail(MAIL)

    expect(sent.ok).toBe(false)
    if (!sent.ok)
      expect(sent.error).toBe('el servicio de correo rechazó el envío')
    expect(errors.join('\n')).not.toContain(RESEND_KEY)
  })
})

describe('correo apagado', () => {
  const secretMail = {
    to: TO,
    subject: 'Tu código de JobIt: 123456',
    text: 'tu código es 123456 y el enlace secreto es https://ejemplo.com/x',
  }

  const expectSanitizedOnly = async (): Promise<void> => {
    const sent = await sendMail(secretMail)

    expect(sent.ok).toBe(true)
    const out = logs.join('\n')
    expect(out).toContain('correo apagado')
    expect(out).toContain('Tu código de JobIt')
    expect(out).not.toContain(TO)
    expect(out).not.toContain('123456')
    expect(out).not.toContain('enlace secreto')
    expect(calls).toHaveLength(0)
  }

  test('con ADMIN_INSECURE_COOKIES=true escribe destinatario y cuerpo en el log, como siempre', async () => {
    process.env.ADMIN_INSECURE_COOKIES = 'true'

    const sent = await sendMail({
      to: TO,
      subject: 'Tu código de JobIt: 123456',
      text: 'tu código es 123456',
    })

    expect(sent.ok).toBe(true)
    expect(logs.join('\n')).toContain(TO)
    expect(logs.join('\n')).toContain('tu código es 123456')
    expect(calls).toHaveLength(0)
  })

  test('sin ADMIN_INSECURE_COOKIES no escribe destinatario, cuerpo ni código', async () => {
    delete process.env.ADMIN_INSECURE_COOKIES
    await expectSanitizedOnly()
  })

  test('con ADMIN_INSECURE_COOKIES=false no escribe destinatario, cuerpo ni código', async () => {
    process.env.ADMIN_INSECURE_COOKIES = 'false'
    await expectSanitizedOnly()
  })
})
