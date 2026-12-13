import { readFileSync } from 'node:fs'
import type { Result } from './types.ts'

/**
 * El envío de correo, por HTTP sobre `fetch`, con dos proveedores posibles:
 * Cloudflare Email Service primero y Resend (https://resend.com) como
 * alternativa. Sin dependencia nueva en los dos casos.
 *
 * Se eligió un proveedor por HTTP y no SMTP por dos razones: no agrega una
 * dependencia —`fetch` ya está— y un servicio con dominio e IP propios firma
 * SPF/DKIM por vos, que es lo que separa la bandeja de entrada del spam. Con
 * SMTP casero la entrega queda a cargo de una IP que nadie conoce.
 *
 * Proveedor (`MAIL_PROVIDER`, en minúsculas):
 * - `cloudflare`: Cloudflare, y solo si están `CLOUDFLARE_ACCOUNT_ID` y el
 *   token (`CLOUDFLARE_EMAIL_TOKEN_FILE`, que gana, o
 *   `CLOUDFLARE_EMAIL_TOKEN` inline).
 * - `resend`: Resend, y solo si está `RESEND_API_KEY`.
 * - Sin la variable: Cloudflare si está configurado; si no, Resend si está
 *   configurado. Un valor explícito que no se puede cumplir apaga el correo
 *   en vez de caer al otro proveedor en silencio.
 *
 * En todos los casos hace falta `MAIL_FROM`. Sin proveedor no se manda: con
 * el correo apagado, el log lleva el correo completo solo con
 * `ADMIN_INSECURE_COOKIES=true` (desarrollo), para poder probar el recorrido
 * en local con el enlace o el código adentro; en cualquier otro caso, una
 * línea sin destinatario ni cuerpo, y con el asunto limpio de códigos y
 * tokens (hoy ningún asunto los lleva: el código de `account.ts` viaja solo
 * en el cuerpo, en `mail-layout.ts`). La limpieza queda como defensa y la
 * regla falla cerrada a propósito: el workflow de deploy
 * no instala las unidades systemd del repo, así que en el servidor real
 * ninguna variable de entorno los protege — sin el marcador explícito de
 * desarrollo, direcciones y códigos de un solo uso no van al journal
 * (Zero Data Policy).
 */
const RESEND_ENDPOINT = 'https://api.resend.com/emails'

export interface Mail {
  to: string
  subject: string
  text: string
  html?: string
}

export type MailProvider = 'cloudflare' | 'resend'

const resendApiKey = (): string => (process.env.RESEND_API_KEY ?? '').trim()
const from = (): string => (process.env.MAIL_FROM ?? '').trim()
const cloudflareAccountId = (): string =>
  (process.env.CLOUDFLARE_ACCOUNT_ID ?? '').trim()

/**
 * El token de Cloudflare, con el mismo criterio que el hash del panel y la
 * clave de cifrado: si hay `CLOUDFLARE_EMAIL_TOKEN_FILE`, ese archivo manda
 * (uno ilegible deja el proveedor apagado); el valor inline es para
 * desarrollo.
 */
const cloudflareToken = (): string => {
  const path = (process.env.CLOUDFLARE_EMAIL_TOKEN_FILE ?? '').trim()
  if (path) {
    try {
      return readFileSync(path, 'utf8').trim()
    } catch {
      return ''
    }
  }
  return (process.env.CLOUDFLARE_EMAIL_TOKEN ?? '').trim()
}

const cloudflareConfigured = (): boolean =>
  cloudflareAccountId() !== '' && cloudflareToken() !== ''

/** El proveedor seleccionado, o `null` si ninguno está configurado. */
export function mailProvider(): MailProvider | null {
  const explicit = (process.env.MAIL_PROVIDER ?? '').trim().toLowerCase()
  if (explicit === 'cloudflare')
    return cloudflareConfigured() ? 'cloudflare' : null
  if (explicit === 'resend') return resendApiKey() !== '' ? 'resend' : null
  if (explicit !== '') return null
  if (cloudflareConfigured()) return 'cloudflare'
  if (resendApiKey() !== '') return 'resend'
  return null
}

/** Hay proveedor y remitente: `sendMail` va a intentar mandar de verdad. */
export const mailEnabled = (): boolean =>
  mailProvider() !== null && from() !== ''

/** El origen público con el que se arman los enlaces de los correos. */
export function publicOrigin(): string {
  return (process.env.PUBLIC_ORIGIN ?? 'https://jobs.wefaber.net').replace(
    /\/+$/,
    '',
  )
}

/**
 * El correo completo al log, solo en desarrollo: el mismo marcador explícito
 * que `account.ts` usa para decidir que el código sale por el log. Se lee en
 * cada llamada y no al cargar el módulo, por la misma razón que ahí.
 */
const logsFullMail = (): boolean =>
  process.env.ADMIN_INSECURE_COOKIES === 'true'

/**
 * El asunto, para la línea del log fuera de desarrollo: una línea, sin
 * direcciones, sin secuencias de cuatro dígitos o más (códigos) y sin
 * tokens largos. El resto de los asuntos son plantillas con el nombre de
 * la empresa o de la oferta, que no es un dato personal.
 */
const safeSubjectForLog = (subject: string): string =>
  subject
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\S+@\S+/g, '•••')
    .replace(/\b\d{4,}\b/g, '•••')
    .replace(/\b[A-Za-z0-9_-]{16,}\b/g, '•••')
    .slice(0, 120)

/** Que un secreto nunca salga en un error ni en un log, ni por rebote. */
const scrub = (secret: string, text: string): string =>
  secret === '' ? text : text.split(secret).join('•••')

const CONTACT_ERROR = 'no se pudo contactar al servicio de correo'

/** Un proveedor colgado no deja colgado el pedido de quien espera el código. */
const SEND_TIMEOUT_MS = 10_000
const REJECTED_ERROR = 'el servicio de correo rechazó el envío'

async function sendViaResend(mail: Mail): Promise<Result<void>> {
  let response: Response
  try {
    response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      headers: {
        authorization: `Bearer ${resendApiKey()}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: from(),
        to: [mail.to],
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
      }),
    })
  } catch {
    return { ok: false, error: CONTACT_ERROR }
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    console.error(
      `[jobit] resend respondió ${response.status}: ${scrub(resendApiKey(), detail).slice(0, 300)}`,
    )
    return { ok: false, error: REJECTED_ERROR }
  }
  return { ok: true, value: undefined }
}

interface CloudflareSendResponse {
  success?: unknown
  errors?: { message?: unknown }[]
  result?: {
    delivered?: unknown
    queued?: unknown
    permanent_bounces?: unknown
    suppressed_recipients?: unknown
  }
}

/** Las direcciones se comparan sin mayúsculas: el proveedor puede devolver
 * `Persona@` cuando se mandó a `persona@`, y un rebote no puede pasar por
 * entregado por eso. */
const sameAddress = (value: unknown, to: string): boolean =>
  typeof value === 'string' &&
  value.trim().toLowerCase() === to.trim().toLowerCase()

const includesRecipient = (value: unknown, to: string): boolean => {
  if (!Array.isArray(value)) return false
  return value.some((item) => {
    if (typeof item === 'string') return sameAddress(item, to)
    if (item === null || typeof item !== 'object') return false
    const record = item as Record<string, unknown>
    return (
      sameAddress(record.email, to) ||
      sameAddress(record.recipient, to) ||
      sameAddress(record.address, to)
    )
  })
}

async function sendViaCloudflare(mail: Mail): Promise<Result<void>> {
  const token = cloudflareToken()
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(cloudflareAccountId())}/email/sending/send`

  let response: Response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        to: mail.to,
        from: from(),
        subject: mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
      }),
    })
  } catch {
    return { ok: false, error: CONTACT_ERROR }
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    console.error(
      `[jobit] cloudflare respondió ${response.status}: ${scrub(token, detail).slice(0, 300)}`,
    )
    return { ok: false, error: REJECTED_ERROR }
  }

  let data: CloudflareSendResponse
  try {
    data = (await response.json()) as CloudflareSendResponse
  } catch {
    console.error('[jobit] cloudflare respondió un cuerpo que no es JSON')
    return { ok: false, error: REJECTED_ERROR }
  }

  if (data.success !== true) {
    const messages = (data.errors ?? [])
      .map((entry) => (typeof entry?.message === 'string' ? entry.message : ''))
      .filter((message) => message !== '')
    console.error(
      `[jobit] cloudflare rechazó el envío: ${scrub(token, messages.join('; ')).slice(0, 300)}`,
    )
    return { ok: false, error: REJECTED_ERROR }
  }

  if (includesRecipient(data.result?.permanent_bounces, mail.to)) {
    return {
      ok: false,
      error: 'el correo rebotó de forma permanente: la dirección fue rechazada',
    }
  }
  if (includesRecipient(data.result?.suppressed_recipients, mail.to)) {
    return {
      ok: false,
      error:
        'el correo no se pudo entregar: la dirección está suprimida en el proveedor',
    }
  }
  if (
    includesRecipient(data.result?.delivered, mail.to) ||
    includesRecipient(data.result?.queued, mail.to)
  ) {
    return { ok: true, value: undefined }
  }

  console.error(
    '[jobit] cloudflare confirmó el pedido pero no la entrega al destinatario',
  )
  return { ok: false, error: REJECTED_ERROR }
}

export async function sendMail(mail: Mail): Promise<Result<void>> {
  if (!mailEnabled()) {
    if (logsFullMail()) {
      console.log(
        `[jobit] correo para ${mail.to}: ${mail.subject}\n${mail.text}`,
      )
    } else {
      console.log(
        `[jobit] correo apagado: no se mandó «${safeSubjectForLog(mail.subject)}»`,
      )
    }
    return { ok: true, value: undefined }
  }

  return mailProvider() === 'cloudflare'
    ? sendViaCloudflare(mail)
    : sendViaResend(mail)
}
