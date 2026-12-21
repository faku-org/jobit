import { publicOrigin } from './mail.ts'

/**
 * La plantilla de los correos de JobIt: un renderer sin dependencias que arma
 * el HTML y el texto desde bloques tipados.
 *
 * El HTML es correo de verdad, no una página: layout en tablas con
 * `role="presentation"`, todo el estilo en línea (los clientes no garantizan
 * CSS externo ni variables —por eso los tokens de `DESIGN.md` van como hex
 * literal acá—, nada de flex/grid, bordes redondeados solo donde se apoyan)
 * y un contenedor de 600px que en el teléfono pasa a ancho completo. El
 * esquema es solo claro (`color-scheme: light only`): ningún cliente da
 * vuelta los colores por su cuenta.
 *
 * Todo valor dinámico (nombres de empresa, títulos de oferta, textos de
 * quien usa el panel) se escapa para HTML antes de entrar, y las URL de
 * botones solo se imprimen si son `http(s)`. El texto plano se arma en
 * paralelo, bloque por bloque: es lo que muestra quien no acepta HTML.
 */

export type MailBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'note'; text: string }
  | { type: 'code'; code: string }
  | { type: 'button'; label: string; url: string }
  | { type: 'divider' }
  | { type: 'kv'; items: readonly { label: string; value: string }[] }

export interface MailInput {
  subject: string
  /** Texto de vista previa que el cliente muestra junto al asunto. */
  preheader?: string
  blocks: readonly MailBlock[]
  /** Por qué llegó este correo: cierra el pie de la plantilla. */
  footerNote?: string
  /** Origen público para el logo y el enlace de privacidad. */
  origin?: string
}

export interface RenderedMail {
  subject: string
  html: string
  text: string
}

/* Los hex de `web/src/theme.css` (tema claro), escritos literales porque en
   el correo no hay variables CSS. `muted`/`faint` y `line` son las mezclas
   de `ink` del tema, resueltas a mano. */
const MIST = '#e3f2fd'
const SURFACE = '#ffffff'
const SKY = '#90caf9'
const INK = '#0d47a1'
const PANEL = '#0d47a1'
const LINK = '#1565c0'
const MUTED = '#2f61ae'
const LINE = '#d6e9fa'

const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
const MONO_STACK =
  "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace"

/** Escapa un valor para texto o atributo HTML. Nunca entra HTML crudo. */
export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case '&':
        return '&amp;'
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '"':
        return '&quot;'
      default:
        return '&#39;'
    }
  })

const escapeWithBreaks = (value: string): string =>
  escapeHtml(value).replace(/\n/g, '<br>')

/** El asunto en una línea: sin saltos que inyecten cabeceras. */
const cleanSubject = (subject: string): string =>
  subject.replace(/\s+/g, ' ').trim()

/** Solo `http(s)`: ningún botón apunta fuera de lo que la API misma armó. */
const safeUrl = (url: string): string | null => {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? url
      : null
  } catch {
    return null
  }
}

const blockText = (block: MailBlock): string => {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
    case 'note':
      return block.text
    case 'code':
      return block.code
    case 'button': {
      const url = safeUrl(block.url)
      return url ? `${block.label}: ${url}` : block.label
    }
    case 'divider':
      return '---'
    case 'kv':
      return block.items
        .map((item) => `${item.label}: ${item.value}`)
        .join('\n')
  }
}

const blockHtml = (block: MailBlock, last: boolean): string => {
  const gap = last ? '0px' : '18px'
  switch (block.type) {
    case 'heading':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-family:${FONT_STACK};font-size:22px;line-height:1.3;font-weight:600;color:${INK};padding:0 0 ${last ? gap : '20px'};">${escapeWithBreaks(block.text)}</td></tr></table>`
    case 'paragraph':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-family:${FONT_STACK};font-size:16px;line-height:1.6;color:${INK};padding:0 0 ${gap};">${escapeWithBreaks(block.text)}</td></tr></table>`
    case 'note':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-family:${FONT_STACK};font-size:14px;line-height:1.55;color:${MUTED};padding:0 0 ${gap};">${escapeWithBreaks(block.text)}</td></tr></table>`
    case 'code':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:2px 0 ${gap};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td bgcolor="${MIST}" style="background-color:${MIST};border:1px solid ${SKY};border-radius:12px;padding:18px 30px;text-align:center;"><span class="mail-code" style="font-family:${MONO_STACK};font-size:30px;line-height:1.2;font-weight:700;letter-spacing:8px;margin-left:8px;color:${INK};">${escapeHtml(block.code)}</span></td></tr></table>
      </td></tr></table>`
    case 'button': {
      const url = safeUrl(block.url)
      if (!url) {
        return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-family:${FONT_STACK};font-size:16px;line-height:1.6;color:${INK};padding:0 0 ${gap};">${escapeHtml(block.label)}</td></tr></table>`
      }
      const href = escapeHtml(url)
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:2px 0 ${gap};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td bgcolor="${PANEL}" style="background-color:${PANEL};border-radius:12px;">
          <a href="${href}" target="_blank" style="display:inline-block;padding:14px 30px;font-family:${FONT_STACK};font-size:16px;line-height:1.3;font-weight:600;color:${SURFACE};text-decoration:none;border-radius:12px;">${escapeHtml(block.label)}</a>
        </td></tr></table>
        <div style="font-family:${FONT_STACK};font-size:13px;line-height:1.55;color:${MUTED};padding-top:14px;">Si el botón no funciona, copiá este enlace:<br><a href="${href}" target="_blank" style="color:${LINK};text-decoration:underline;word-break:break-all;">${href}</a></div>
      </td></tr></table>`
    }
    case 'divider':
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:2px 0 ${gap};font-size:0;line-height:0;"><div style="border-top:1px solid ${LINE};font-size:0;line-height:0;">&nbsp;</div></td></tr></table>`
    case 'kv': {
      const rows = block.items
        .map(
          (item, index) =>
            `<tr><td valign="top" width="112" style="font-family:${FONT_STACK};font-size:12px;line-height:1.5;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;color:${MUTED};padding:${index === 0 ? '0' : '7px'} 14px 0 0;">${escapeHtml(item.label)}</td><td valign="top" style="font-family:${FONT_STACK};font-size:15px;line-height:1.5;font-weight:600;color:${INK};padding:${index === 0 ? '0' : '7px'} 0 0;">${escapeWithBreaks(item.value)}</td></tr>`,
        )
        .join('')
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:0 0 ${gap};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr></table>`
    }
  }
}

export function renderMail(input: MailInput): RenderedMail {
  const subject = cleanSubject(input.subject)
  const origin = (input.origin ?? publicOrigin()).replace(/\/+$/, '')
  const logoUrl = `${origin}/icon-192.png`
  const privacyUrl = `${origin}/privacidad`
  const heading = input.blocks.find((block) => block.type === 'heading')
  const firstParagraph = input.blocks.find(
    (block) => block.type === 'paragraph',
  )
  const preheader = (
    input.preheader ??
    (heading?.type === 'heading' ? heading.text : firstParagraph?.text) ??
    ''
  )
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140)

  const blocksHtml = input.blocks
    .map((block, index) => blockHtml(block, index === input.blocks.length - 1))
    .join('')

  const textParts = input.blocks.map(blockText)
  const footerLines = [
    '---',
    input.footerNote ?? '',
    'JobIt · WeFaber',
    `Privacidad: ${privacyUrl}`,
  ].filter((line) => line !== '')
  const text = [...textParts, footerLines.join('\n')].join('\n\n')

  const html = `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(subject)}</title>
<style>
  body { margin: 0; padding: 0; }
  table { border-collapse: collapse; }
  img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
  @media only screen and (max-width: 640px) {
    .mail-container { width: 100% !important; max-width: 100% !important; }
    .mail-card { padding: 28px 24px !important; }
    .mail-code { font-size: 26px !important; letter-spacing: 5px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${MIST};">
${preheader !== '' ? `<div style="display:none;font-size:11px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}${'&zwnj;&nbsp;'.repeat(12)}</div>` : ''}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${MIST}" style="background-color:${MIST};">
<tr><td align="center" style="padding:32px 16px 40px;">
  <table class="mail-container" role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="width:600px;max-width:600px;">
    <tr><td style="padding:0 6px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
        <td valign="middle" width="48"><img src="${escapeHtml(logoUrl)}" width="48" height="48" alt="JobIt" style="display:block;width:48px;height:48px;border-radius:12px;"></td>
        <td valign="middle" style="font-family:${FONT_STACK};font-size:22px;line-height:1.2;font-weight:700;color:${INK};padding-left:12px;">JobIt</td>
      </tr></table>
    </td></tr>
    <tr><td class="mail-card" bgcolor="${SURFACE}" style="background-color:${SURFACE};border:1px solid ${LINE};border-radius:16px;padding:36px 40px;font-family:${FONT_STACK};">
      ${blocksHtml}
    </td></tr>
    <tr><td align="center" style="font-family:${FONT_STACK};font-size:12px;line-height:1.6;color:${MUTED};padding:20px 10px 0;text-align:center;">
      ${input.footerNote !== '' && input.footerNote !== undefined ? `${escapeWithBreaks(input.footerNote)}<br>` : ''}JobIt · WeFaber<br><a href="${escapeHtml(privacyUrl)}" target="_blank" style="color:${LINK};text-decoration:underline;">Política de privacidad</a>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`

  return { subject, html, text }
}

export interface CodeMailInput {
  subject: string
  /** Título de apertura: todo correo abre con su heading. */
  heading: string
  preheader?: string
  intro: string
  code: string
  note?: string
  footerNote?: string
  origin?: string
}

/** Un correo de código de un solo uso: el código grande, para copiar. */
export function codeMail(input: CodeMailInput): RenderedMail {
  return renderMail({
    subject: input.subject,
    preheader: input.preheader,
    footerNote: input.footerNote,
    origin: input.origin,
    blocks: [
      { type: 'heading', text: input.heading },
      { type: 'paragraph', text: input.intro },
      { type: 'code', code: input.code },
      ...(input.note ? [{ type: 'note' as const, text: input.note }] : []),
    ],
  })
}

export interface LinkMailInput {
  subject: string
  /** Título de apertura: todo correo abre con su heading. */
  heading: string
  preheader?: string
  intro: string
  buttonLabel: string
  url: string
  note?: string
  footerNote?: string
  origin?: string
}

/** Un correo de enlace de un solo uso: botón y, debajo, la URL en texto. */
export function linkMail(input: LinkMailInput): RenderedMail {
  return renderMail({
    subject: input.subject,
    preheader: input.preheader,
    footerNote: input.footerNote,
    origin: input.origin,
    blocks: [
      { type: 'heading', text: input.heading },
      { type: 'paragraph', text: input.intro },
      { type: 'button', label: input.buttonLabel, url: input.url },
      ...(input.note ? [{ type: 'note' as const, text: input.note }] : []),
    ],
  })
}
