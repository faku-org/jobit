/**
 * Limpieza del texto de una oferta antes de darle forma. Las fuentes lo entregan
 * como un solo bloque, con párrafos de diez oraciones, líneas repetidas y listas
 * sin viñetas. Lo usan la ficha que sirve la API (`api/src/pages.ts`) y la app
 * (`web/src/lib/description.ts`): viven acá para que las dos lean lo mismo.
 *
 * Todo es texto a texto: entra un string y sale otro con viñetas "- ", títulos
 * "## " y párrafos separados por una línea en blanco, que es lo que ya entienden
 * los dos parsers.
 */

/**
 * Las fuentes pierden los emojis y dejan sus bytes como signos de pregunta:
 * "???? Ofrecemos:" o "cosmética??". Se saca la corrida de dos o más `?` junto
 * con los espacios horizontales que la rodean; un `?` suelto y los `¿...?`
 * legítimos quedan como están.
 */
export function cleanLostSymbols(text: string): string {
  return (
    text
      .replace(/\?{2,}/g, ' ')
      .replace(/[ \t]{2,}/g, ' ')
      // Tras la línea de arriba no quedan corridas: uno por punta alcanza.
      .replace(/^[ \t]|[ \t]$/gm, '')
      .trim()
  )
}

/** Abreviaturas después de las que un punto NO termina la oración. */
const ABBREVIATIONS = new Set([
  'art',
  'arts',
  'nº',
  'n°',
  'nro',
  'nros',
  'núm',
  'num',
  'prof',
  'profa',
  'dr',
  'dra',
  'lic',
  'ing',
  'cr',
  'cra',
  'sr',
  'sra',
  'srta',
  'cap',
  'inc',
  'apdo',
  'pág',
  'págs',
  'vs',
  'ej',
  'aprox',
  'depto',
  'dpto',
  'av',
  'adj',
  'etc',
  'cía',
  'ltda',
  'tel',
  'int',
  'res',
  'dec',
  'ord',
  'gral',
  'dir',
  'coord',
  'secr',
  'sec',
])

const CAPITAL_START = /^[A-ZÁÉÍÓÚÑ¿¡"“(\d]/

/** ¿El punto que cierra `before` termina una oración? */
function endsSentence(before: string, after: string): boolean {
  if (!CAPITAL_START.test(after)) return false
  let word = ''
  if (before.endsWith('.')) {
    let start = before.length - 1
    while (start > 0 && /[\p{L}\p{N}°º.]/u.test(before[start - 1]!)) start--
    word = before.slice(start, -1).toLowerCase()
  }
  const bare = word.replace(/\.$/, '')
  if (ABBREVIATIONS.has(bare)) return false
  /* "1. PERFIL", "2. SE VALORARÁ": un numeral suelto, no el fin de una oración. */
  if (/^\d+$/.test(bare)) return false
  /* Una inicial: "J. Pérez". */
  if (/(?:^|\s)\p{Lu}\.$/u.test(before)) return false
  /* Un decimal o una hora ("11.00") no deja espacio antes de la mayúscula, así
   * que nunca llega acá; sí llega "20.10.2026. Se", que es un fin legítimo. */
  return true
}

/** Parte un texto en oraciones sin cortar abreviaturas, iniciales ni numerales. */
export function sentences(text: string): string[] {
  const parts = text.split(/(?<=[.!?])\s+/)
  const out: string[] = []
  for (const part of parts) {
    const last = out[out.length - 1]
    if (last !== undefined && !endsSentence(last, part)) {
      out[out.length - 1] = `${last} ${part}`
    } else {
      out.push(part)
    }
  }
  return out.filter((part) => part.trim() !== '')
}

export interface SplitOptions {
  /** Largo desde el que un párrafo se parte. */
  max?: number
  /** Oraciones por párrafo antes de cortar. */
  perChunk?: number
}

/**
 * Un párrafo largo en párrafos más cortos: un corte cada 2 o 3 oraciones o
 * cuando llega a unos 280 caracteres, siempre en un límite de oración. Un
 * párrafo corto, o de una sola oración, queda como está.
 */
export function splitParagraph(
  text: string,
  { max = 280, perChunk = 3 }: SplitOptions = {},
): string[] {
  if (text.length <= max) return [text]
  const all = sentences(text)
  if (all.length < 2) return [text]

  const chunks: string[] = []
  let current: string[] = []
  const flush = (): void => {
    if (current.length > 0) chunks.push(current.join(' '))
    current = []
  }

  for (const sentence of all) {
    const size = current.join(' ').length + 1 + sentence.length
    if (current.length >= perChunk || (current.length > 0 && size > max))
      flush()
    current.push(sentence)
  }
  flush()

  /* Una cola mínima se pega al párrafo anterior. */
  const tail = chunks[chunks.length - 1]
  if (chunks.length > 1 && tail !== undefined && tail.length < 40) {
    chunks.pop()
    chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${tail}`
  }
  return chunks
}

const BULLET = /^\s*(?:[-–—•*·▪●]|\d+[.)])\s+/
const PLACE_LABEL =
  /^(?:lugar(?: de trabajo)?|direcci[oó]n|ubicaci[oó]n|sede)\s*:?\s*$/i
const PLACE_LINE =
  /^(?:lugar(?: de trabajo)?|direcci[oó]n|ubicaci[oó]n|sede)\s*:\s*(\S.*)$/i
const HOURS =
  /^(?:horario(?: de atenci[oó]n)?\s*:\s*)?(de\s+\p{L}+\s+a\s+\p{L}+\s+de\s+[\d.:]+\s*(?:a|-|–)\s*[\d.:]+\s*(?:h|hs|horas)?\.?)$/iu
/** "PERFIL DEL CARGO: Tal como…": un título gritado seguido de su texto. */
const SHOUTED_LEAD =
  /^(?:\d+[.)]\s*)?([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ()/,-]{3,60}):\s+(\S.*)$/

const sentenceCase = (text: string): string => {
  const lower = text.toLowerCase().trim()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

const norm = (line: string): string =>
  line.trim().replace(/\s+/g, ' ').toLowerCase()

/** Una línea que cierra con ":" abre una lista si le siguen líneas cortas, sin
 * punto final y que no sean pares "etiqueta: valor". */
const LIST_ITEM_MAX = 120

export interface NormalizeOptions {
  /** Saca el lugar y el horario de atención del texto y los devuelve aparte. */
  extractPlace?: boolean
  max?: number
  perChunk?: number
}

export interface Normalized {
  text: string
  /** Dirección o lugar, con el nombre del sitio si venía pegado arriba. */
  place: string | null
  /** "De Lunes a Viernes de 11.00 a 15.00 h". */
  hours: string | null
}

export function normalizeDescription(
  input: string,
  { extractPlace = false, max, perChunk }: NormalizeOptions = {},
): Normalized {
  const raw = input.split(/\r?\n/).map((line) => cleanLostSymbols(line.trim()))

  /* 1. Líneas que repiten exactamente una anterior. */
  const seen = new Set<string>()
  let lines: string[] = []
  for (const line of raw) {
    const key = norm(line)
    if (key.length >= 6 && seen.has(key)) continue
    if (key.length >= 6) seen.add(key)
    lines.push(line)
  }

  /* 2. Lugar y horario de atención. */
  let place: string | null = null
  let hours: string | null = null
  if (extractPlace) {
    const kept: string[] = []
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] ?? ''
      const inline = PLACE_LINE.exec(line)
      const dangling = PLACE_LABEL.test(line)
      const next = dangling ? (lines[i + 1] ?? '').trim() : ''
      const value = inline
        ? (inline[1] ?? '')
        : dangling && next !== '' && !PLACE_LABEL.test(next)
          ? next
          : null

      if (value !== null && place === null) {
        const before = (kept[kept.length - 1] ?? '').trim()
        const named =
          before !== '' &&
          before.length <= 60 &&
          !/[.:]$/.test(before) &&
          !BULLET.test(before)
        place = `${named ? `${before}, ` : ''}${value.trim().replace(/[\s.]+$/, '')}`
        if (named) kept.pop()
        if (dangling && !inline) i += 1
        continue
      }
      if (value !== null) {
        if (dangling && !inline) i += 1
        continue
      }

      const time = HOURS.exec(line)
      if (time && hours === null) {
        hours = (time[1] ?? '').replace(/\.$/, '')
        hours = hours.charAt(0).toUpperCase() + hours.slice(1)
        continue
      }
      if (time) continue
      kept.push(line)
    }
    lines = kept
  }

  /* 3. Líneas que terminan en ":" y le siguen líneas cortas: una lista. */
  const listed: string[] = []
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? ''
    listed.push(line)
    if (!line.endsWith(':') || BULLET.test(line)) continue

    const items: string[] = []
    let j = i + 1
    while (j < lines.length) {
      const next = lines[j] ?? ''
      if (
        next === '' ||
        next.length > LIST_ITEM_MAX ||
        next.endsWith('.') ||
        next.endsWith(':') ||
        BULLET.test(next) ||
        /:\s/.test(next)
      ) {
        break
      }
      items.push(next)
      j += 1
    }
    if (items.length >= 2) {
      for (const item of items) listed.push(`- ${item}`)
      i = j - 1
    }
  }

  /* 4. Títulos gritados con su texto pegado y párrafos largos. */
  const out: string[] = []
  for (const line of listed) {
    if (line === '' || (BULLET.test(line) && /^\s*[-–—•*·▪●]/.test(line))) {
      out.push(line)
      continue
    }

    let body = line
    const lead = SHOUTED_LEAD.exec(line)
    if (lead?.[1] && lead[2]) {
      out.push(`## ${sentenceCase(lead[1])}`, '')
      body = lead[2]
    }

    const numbered = BULLET.exec(body)
    if (numbered) {
      const [first, ...rest] = splitParagraph(body, { max, perChunk })
      out.push(first ?? body)
      for (const chunk of rest) out.push('', chunk)
      continue
    }

    const chunks = splitParagraph(body, { max, perChunk })
    out.push(chunks.join('\n\n'))
  }

  /* Los blancos que dejaron las líneas sacadas se juntan en uno. */
  const text = out
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return { text, place, hours }
}

/**
 * "Ley N°19.996 de 3 de noviembre de 2021" → su texto en IMPO, que los
 * identifica por número y año (`/bases/leyes/19996-2021`). Sin año en el texto
 * no se enlaza: el número solo no alcanza para armar la dirección.
 */
export function lawUrl(text: string): string | null {
  const number = /(\d{2})\.?(\d{3})/.exec(text)
  const year = /(\d{4})\s*$/.exec(text.trim())
  if (!number || !year) return null
  return `https://www.impo.com.uy/bases/leyes/${number[1]}${number[2]}-${year[1]}`
}
