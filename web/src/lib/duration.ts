import type { Job } from './types.ts'

/**
 * Cuánto dura un trabajo que lo dice: "12 meses en carácter provisorio",
 * "contrato por 6 meses", "duración: 1 año". Solo cuenta lo que la oferta
 * declara para el cargo; "6 meses de experiencia" no es una duración.
 */
const NUMBER_UNIT = '(\\d{1,2})\\s*(meses|mes|años|año|anos|ano)'

const PATTERNS: RegExp[] = [
  new RegExp(`${NUMBER_UNIT}\\s+en\\s+car[aá]cter`, 'i'),
  new RegExp(`duraci[oó]n[^.\\n\\d]{0,24}${NUMBER_UNIT}`, 'i'),
  new RegExp(
    `(?:contrato|plazo|pasant[ií]a|zafra)[^.\\n\\d]{0,24}(?:por|de|a)\\s+(?:un\\s+(?:plazo|per[ií]odo)\\s+de\\s+)?${NUMBER_UNIT}`,
    'i',
  ),
  new RegExp(
    `por\\s+(?:un\\s+(?:plazo|per[ií]odo)\\s+de\\s+)?${NUMBER_UNIT}`,
    'i',
  ),
]

/** Con "de experiencia" o "de antigüedad" es un requisito, no la duración. */
const NOT_DURATION = /^\s*de\s+(?:experiencia|antig[uü]edad|trayectoria)/i

/** Los meses que dura el cargo, o `null` si la oferta no lo dice. */
export function durationMonths(text: string): number | null {
  for (const pattern of PATTERNS) {
    const match = pattern.exec(text)
    if (!match) continue
    const after = text.slice(match.index + match[0].length)
    if (NOT_DURATION.test(after)) continue

    const amount = Number(match[1])
    const unit = (match[2] ?? '').toLowerCase()
    const months = unit.startsWith('a') ? amount * 12 : amount
    if (months > 0 && months <= 120) return months
  }
  return null
}

export interface DurationEnd {
  /** Cuánto dura. */
  months: number
  /** Cuándo termina si se empieza hoy. */
  earliest: Date
  /** Cuándo termina si se empieza al cierre de la convocatoria; `null` si la
   * oferta no tiene cierre futuro (entonces solo hay el "si empezás hoy"). */
  latest: Date | null
}

const addMonths = (from: Date, months: number): Date => {
  const next = new Date(from)
  next.setMonth(next.getMonth() + months)
  return next
}

/** La duración de una oferta con el rango en que terminaría. */
export function durationOf(
  job: Pick<Job, 'description' | 'requirements' | 'closes_at'>,
  now: Date = new Date(),
): DurationEnd | null {
  const months = durationMonths(`${job.description}\n${job.requirements ?? ''}`)
  if (months === null) return null

  const closes = job.closes_at ? new Date(job.closes_at) : null
  const future = closes !== null && closes.getTime() > now.getTime()
  return {
    months,
    earliest: addMonths(now, months),
    latest: future ? addMonths(closes, months) : null,
  }
}
