import { escapeHtml } from './html.ts'
import { icon } from './icons.ts'
import { lawUrl } from '@jobit/worker/description-text'

/* --- Descripción con forma --------------------------------------------------
 * Las fuentes entregan un solo texto. Adentro hay estructura: viñetas, títulos
 * ("REQUISITOS:") y pares "Organismo: Facultad". Es una versión corta de
 * `web/src/lib/description.ts`: lo suficiente para dar listas y títulos sin
 * React. */

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'fields'; rows: { label: string; value: string }[] }
  | { kind: 'paragraph'; lines: string[] }

const BULLET = /^\s*(?:[-–—•*·▪●]|\d+[.)])\s+(.*)$/
const WORD = 'A-Za-zÁÉÍÓÚÑÜáéíóúñü'
const HEADING_COLON = new RegExp(
  `^([${WORD}][\\w${WORD} ¿?()/.,-]{2,48}):\\s*$`,
)
const FIELD = new RegExp(
  `^([${WORD}][\\w${WORD} ()/.-]{2,32}):\\s*(\\S.{0,100})$`,
)
const MD_HEADING = /^#{1,3}\s+(\S.*?)[\s#]*$/
const SECTION = new Set([
  'requisitos',
  'requerimientos',
  'responsabilidades',
  'funciones',
  'tareas',
  'ofrecemos',
  'se ofrece',
  'beneficios',
  'perfil',
  'condiciones',
  'conocimientos',
])

const sentenceCase = (text: string): string => {
  const lower = text.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function headingOf(line: string): string | null {
  const md = MD_HEADING.exec(line)
  if (md) return md[1] ?? null
  const colon = HEADING_COLON.exec(line)
  if (colon) return colon[1] ?? null
  const bare = line.replace(/[:\s]+$/, '')
  if (SECTION.has(bare.toLowerCase())) return bare
  const shouting =
    line.length <= 48 &&
    line === line.toUpperCase() &&
    /[A-ZÁÉÍÓÚÑ]{3}/.test(line) &&
    !/[.!?]$/.test(line)
  return shouting ? sentenceCase(line) : null
}

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let current: Block | null = null
  const flush = (): void => {
    if (current) blocks.push(current)
    current = null
  }

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }

    const bullet = BULLET.exec(line)
    if (bullet) {
      if (current?.kind !== 'list') {
        flush()
        current = { kind: 'list', items: [] }
      }
      current.items.push(bullet[1] ?? '')
      continue
    }

    const heading = headingOf(line)
    if (heading) {
      flush()
      blocks.push({ kind: 'heading', text: heading })
      continue
    }

    const field = FIELD.exec(line)
    if (field && !field[2]?.startsWith('//')) {
      if (current?.kind !== 'fields') {
        flush()
        current = { kind: 'fields', rows: [] }
      }
      current.rows.push({ label: field[1] ?? '', value: field[2] ?? '' })
      continue
    }

    if (current?.kind !== 'paragraph') {
      flush()
      current = { kind: 'paragraph', lines: [] }
    }
    current.lines.push(line)
  }
  flush()
  return blocks
}

/** Texto con enlaces: las direcciones web y las leyes con su fecha. El `)` que
 * cierra un paréntesis y la puntuación final no entran en el enlace. */
const INLINE_LINKS =
  /(https?:\/\/[^\s<>()]+)|(Ley\s+(?:N[°º.]?\s*)?\d{2}\.?\d{3}\s+de\s+\d{1,2}\s+de\s+[a-záéíóúñ]+\s+de\s+\d{4})/gi

export function inline(text: string): string {
  let out = ''
  let last = 0
  for (const match of text.matchAll(INLINE_LINKS)) {
    const url = match[1]?.replace(/[.,;:!?]+$/, '')
    const law = match[2]
    const href = url ?? (law ? lawUrl(law) : null)
    const shown = url ?? law ?? ''
    out += escapeHtml(text.slice(last, match.index))
    out += href
      ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer nofollow" target="_blank">${escapeHtml(shown)}</a>`
      : escapeHtml(shown)
    last = match.index + shown.length
  }
  return out + escapeHtml(text.slice(last))
}

const richBlock = (block: Block): string => {
  if (block.kind === 'heading') return `<h3>${escapeHtml(block.text)}</h3>`
  if (block.kind === 'list') {
    return `<ul class="bullets">${block.items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`
  }
  if (block.kind === 'fields') {
    return `<dl class="fields">${block.rows
      .map(
        (row) =>
          `<dt>${escapeHtml(row.label)}</dt><dd>${inline(row.value)}</dd>`,
      )
      .join('')}</dl>`
  }
  return `<p>${block.lines.map(inline).join('<br/>')}</p>`
}

export const richText = (text: string): string =>
  `<div class="rich">${parseBlocks(text).map(richBlock).join('')}</div>`

/** Los requisitos son una lista de cosas que se tienen o no: cada línea es un
 * ítem con su tilde, no un párrafo más. */
export function requirementsHtml(text: string): string {
  const tick = `<span class="tick">${icon('check', 16, 3)}</span>`
  const items = (list: string[]): string =>
    `<ul class="checks">${list.map((item) => `<li>${tick}<span>${item}</span></li>`).join('')}</ul>`

  const out: string[] = []
  for (const block of parseBlocks(text)) {
    if (block.kind === 'heading') {
      out.push(`<div class="rich"><h3>${escapeHtml(block.text)}</h3></div>`)
    } else if (block.kind === 'list') {
      out.push(items(block.items.map(inline)))
    } else if (block.kind === 'fields') {
      out.push(
        items(
          block.rows.map(
            (row) =>
              `<strong>${escapeHtml(row.label)}:</strong> ${inline(row.value)}`,
          ),
        ),
      )
    } else {
      out.push(items(block.lines.map(inline)))
    }
  }
  return out.join('')
}

export const paragraphs = (text: string): string =>
  text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br/>')}</p>`)
    .join('')
