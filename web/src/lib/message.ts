import { type Locale, type MessageKey, translate } from './i18n.ts'
import {
  LANGUAGE_LEVEL_LABEL,
  type MessageKind,
  type Resume,
} from './resume.ts'
import type { Job } from './types.ts'

/** El nombre de cada variante; el texto de la plantilla es el que se manda. */
export const MESSAGE_KEY: Record<MessageKind, MessageKey> = {
  formal: 'message.kind.formal',
  short: 'message.kind.short',
  first: 'message.kind.first',
}

/** Las plantillas de fábrica. Lo que la persona guarda las reemplaza, y puede
 * volver a ellas cuando quiera. */
export const DEFAULT_TEMPLATES: Record<MessageKind, string> = {
  formal: `Buenos días,

Me llamo {nombre} y me postulo al puesto de {puesto} en {empresa}. Les adjunto {adjuntos} para que revisen mi postulación.

Quedo a disposición para ampliar cualquier dato o coordinar una entrevista.

Saludos cordiales,
{nombre}`,
  short: `Hola, soy {nombre} y me postulo al puesto de {puesto} en {empresa}. Les adjunto {adjuntos}. ¡Gracias!`,
  first: `Hola, soy {nombre} y me postulo al puesto de {puesto} en {empresa}. Es mi primer empleo formal, pero tengo muchas ganas de aprender y de comprometerme con el trabajo. Les adjunto {adjuntos} para que lo revisen.

Quedo a la espera de su respuesta.

Saludos,
{nombre}`,
}

/** Lo que se puede escribir entre llaves en una plantilla. */
export const PLACEHOLDERS = [
  'nombre',
  'puesto',
  'empresa',
  'adjuntos',
  'idiomas',
  'links',
] as const

export type Placeholder = (typeof PLACEHOLDERS)[number]

/** La plantilla vigente de una variante: la guardada, o la de fábrica. */
export const templateFor = (resume: Resume, kind: MessageKind): string =>
  resume.messages[kind] ?? DEFAULT_TEMPLATES[kind]

const languageText = (resume: Resume): string =>
  resume.languages
    .map((l) => `${l.name} (${LANGUAGE_LEVEL_LABEL[l.level].toLowerCase()})`)
    .join(', ')

const linksText = (resume: Resume): string =>
  resume.links.map((l) => l.url).join(', ')

/** Los valores con los que se completa, tomados del perfil y de la oferta. */
export function messageValues(
  job: Job,
  resume: Resume,
): Record<Placeholder, string> {
  return {
    nombre: resume.name.trim(),
    puesto: job.title,
    empresa: job.company ?? 'su empresa',
    adjuntos: resume.attachments.trim() || 'mi CV',
    idiomas: languageText(resume),
    links: linksText(resume),
  }
}

/**
 * Un mensaje de presentación corto para el campo de presentación o un
 * formulario de un portal, armado con lo que ya está en el perfil. Reusa la
 * misma lista de idiomas y links que el mensaje de postulación (#71). Para una
 * oferta concreta con puesto y empresa, «Armar mensaje» es el que va.
 */
export function presentationMessage(resume: Resume): string {
  const name = resume.name.trim()
  const role = resume.role.trim()
  const parts = [name === '' ? 'Hola.' : `Hola, soy ${name}.`]
  parts.push(
    role === ''
      ? 'Busco trabajo y me gustaría que me tengan en cuenta.'
      : `Busco trabajo como ${role}.`,
  )
  const languages = languageText(resume)
  if (languages !== '') parts.push(`Idiomas: ${languages}.`)
  const links = linksText(resume)
  if (links !== '') parts.push(`Links: ${links}.`)
  parts.push('Quedo a disposición para ampliar cualquier dato.')
  return parts.join(' ')
}

const TOKEN = new RegExp(`\\{(${PLACEHOLDERS.join('|')})\\}`, 'g')

/** Completa las llaves de la plantilla. Lo que no es una llave conocida queda
 * como lo escribió la persona. */
export function fillTemplate(
  template: string,
  values: Record<Placeholder, string>,
): string {
  return template.replace(TOKEN, (_, key: Placeholder) => values[key]).trim()
}

/* Una dirección de mail, sin pretender ser la gramática completa del RFC: sólo
   lo que se ve en un aviso. El dominio termina en letras, así que un punto de
   cierre de oración no entra. */
const EMAIL =
  /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g
const EXACT = new RegExp(`^${EMAIL.source}$`)

/* Lo que parece un mail y no lo es: archivos con @2x, casillas que no leen, y
   el dominio de ejemplo. */
const NOT_A_CONTACT = [
  /^(?:no-?reply|do-?not-?reply|noresponder|no-?responder)/i,
  /\.(?:png|jpe?g|gif|svg|webp|pdf|css|js)$/i,
  /@(?:example|ejemplo|test|dominio|email)\.[a-z]+$/i,
]

const isContact = (address: string): boolean =>
  !NOT_A_CONTACT.some((rule) => rule.test(address))

/** Una dirección de contacto ya resuelta fuera del aviso (scraping), sólo si
 * tiene forma de mail y no es de las que no leen (`NOT_A_CONTACT`). */
function resolvedContactEmail(job: Job): string | null {
  const raw = job.contact_email?.trim() ?? ''
  if (raw === '') return null
  let address: string
  try {
    address = decodeURIComponent(
      raw.replace(/^mailto:/i, '').split('?')[0] ?? '',
    ).trim()
  } catch {
    return null
  }
  return EXACT.test(address) && isContact(address) ? address : null
}

/** De dónde salió el mail resuelto, para decirlo sin inventar: el aviso mismo
 * o el sitio de la empresa (con su dominio cuando se puede saber). */
export interface ContactEmailSource {
  kind: 'offer' | 'site' | 'unknown'
  /** Dominio o página de donde salió, cuando aporta algo; si no, `null`. */
  detail: string | null
  /** Si la dirección ganadora es `job.contact_email`, la resuelta en el scraping. */
  fromContactEmail: boolean
}

function siteDetail(raw: string, email: string): string | null {
  const trimmed = raw.trim()
  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    )
    return url.hostname.replace(/^www\./i, '') || null
  } catch {
    return email.split('@')[1] ?? null
  }
}

/**
 * El origen de `findContactEmail(job)`, o `null` si no hay mail resoluble. La
 * pista sale de `contact_email_source` del scraping: `'offer'` es el aviso,
 * `'site'` el sitio de la empresa, y una URL/página habla del sitio con su
 * dominio. Sin ese dato, un mail que no salió del texto queda como contacto
 * de la empresa sin origen afirmado.
 */
export function contactEmailSource(job: Job): ContactEmailSource | null {
  const email = findContactEmail(job)
  if (email === null) return null
  const resolved = resolvedContactEmail(job)
  /* El mail del texto/`mailto:` del aviso también es "del aviso". */
  if (resolved === null || resolved.toLowerCase() !== email.toLowerCase()) {
    return { kind: 'offer', detail: null, fromContactEmail: false }
  }
  const raw = job.contact_email_source?.trim() ?? ''
  if (/^offer$/i.test(raw)) {
    return { kind: 'offer', detail: null, fromContactEmail: true }
  }
  if (/^site$/i.test(raw)) {
    return {
      kind: 'site',
      detail: email.split('@')[1] ?? null,
      fromContactEmail: true,
    }
  }
  if (raw !== '' && raw.includes('.')) {
    return {
      kind: 'site',
      detail: siteDetail(raw, email),
      fromContactEmail: true,
    }
  }
  return { kind: 'unknown', detail: null, fromContactEmail: true }
}

/**
 * El mail de contacto de una oferta, sólo si ya está en ella. Primero el que
 * el scraping ya resolvió (`contact_email` válido): si no vale, cae a lo de
 * siempre. Después un `mailto:` en el enlace de postulación, que es lo más
 * explícito; si no, la descripción y los requisitos. Con más de una dirección
 * distinta no se adivina cuál es: devuelve nada y la persona usa "Copiar".
 */
export function findContactEmail(job: Job): string | null {
  const resolved = resolvedContactEmail(job)
  if (resolved !== null) return resolved

  if (/^mailto:/i.test(job.apply_url)) {
    const address = decodeURIComponent(
      job.apply_url.slice('mailto:'.length).split('?')[0] ?? '',
    ).trim()
    return EXACT.test(address) && isContact(address) ? address : null
  }

  const found = new Map<string, string>()
  for (const text of [job.description, job.requirements ?? '']) {
    for (const match of text.matchAll(EMAIL)) {
      const key = match[0].toLowerCase()
      if (isContact(match[0]) && !found.has(key)) found.set(key, match[0])
    }
  }
  return found.size === 1 ? ([...found.values()][0] ?? null) : null
}

/** Un `mailto` más largo que esto lo cortan algunos clientes de correo. */
export const MAX_MAILTO_CHARS = 1800

/**
 * El enlace que abre el cliente de correo con todo cargado, o `null` si el
 * mensaje no entra: truncarlo en silencio mandaría una postulación cortada. Los
 * saltos de línea van como CRLF, que es lo que pide RFC 6068.
 */
export function buildMailto(
  to: string,
  subject: string,
  body: string,
): string | null {
  const url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    body.replace(/\r?\n/g, '\r\n'),
  )}`
  return url.length <= MAX_MAILTO_CHARS ? url : null
}

export const mailSubject = (job: Job, name: string): string =>
  name.trim() === ''
    ? `Postulación: ${job.title}`
    : `Postulación: ${job.title} - ${name.trim()}`

/**
 * Lo que dice "Qué adjuntás" partido en piezas, para mostrarlas como adjuntos
 * en la vista previa: "mi CV, carta y certificados" son tres. Vacío vale "mi CV",
 * igual que `{adjuntos}` en la plantilla.
 */
export function attachmentList(text: string): string[] {
  const parts = text
    .split(/\s*(?:,|;|\sy\s|\se\s)\s*/i)
    .map((part) => part.trim())
    .filter((part) => part !== '')
  return parts.length > 0 ? parts : ['mi CV']
}

/**
 * Lo que dice el pie de la página de armar: la nota (copiado, guardado…) manda;
 * sin nombre no dice nada (el pie pide el nombre); si no, a dónde va. Con `null`
 * la pantalla muestra "falta tu nombre".
 */
export function sendStatus(
  note: string,
  ready: boolean,
  email: string | null,
  mailto: string | null,
  locale: Locale = 'es',
): string | null {
  if (note) return note
  if (!ready) return null
  if (email === null) return translate(locale, 'message.status.noEmail')
  if (mailto === null) return translate(locale, 'message.status.long')
  return translate(locale, 'message.status.to', { email })
}

/** La aclaración bajo la vista previa: cómo sale y qué queda de tu lado. */
export function sendHint(
  email: string | null,
  mailto: string | null,
  locale: Locale = 'es',
): string {
  if (email === null) return translate(locale, 'message.hint.noEmail')
  if (mailto === null) return translate(locale, 'message.hint.long', { email })
  return translate(locale, 'message.hint.attachments')
}
