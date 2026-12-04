const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  ntilde: 'ñ',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  Ntilde: 'Ñ',
}

function decodeEntities(value: string): string {
  return value.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, body: string) => {
    if (body.startsWith('#')) {
      const code =
        body[1] === 'x' || body[1] === 'X'
          ? Number.parseInt(body.slice(2), 16)
          : Number.parseInt(body.slice(1), 10)
      return Number.isFinite(code) && code > 0 && code < 0x110000
        ? String.fromCodePoint(code)
        : match
    }
    return ENTITIES[body] ?? match
  })
}

/** HTML (possibly entity-escaped by the API) to readable plain text. */
export function htmlToText(value: string | null | undefined): string {
  if (!value) return ''
  // Some APIs (Greenhouse) deliver the markup itself escaped: decode once first.
  const markup = /&lt;\s*\/?[a-z]/i.test(value) ? decodeEntities(value) : value
  return decodeEntities(
    markup
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, '')
      .replace(/<\s*(br|\/p|\/li|\/h[1-6]|\/div|\/tr)\s*\/?>/gi, '\n')
      .replace(/<li[^>]*>/gi, '- ')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Short stable hash for ids built from a URL or a title. */
export function shortHash(value: string): string {
  return new Bun.CryptoHasher('sha256').update(value).digest('hex').slice(0, 12)
}

export function isoDate(value: unknown): string | null {
  const date =
    typeof value === 'number'
      ? new Date(value)
      : typeof value === 'string' && value.trim()
        ? new Date(value)
        : null
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null
}
