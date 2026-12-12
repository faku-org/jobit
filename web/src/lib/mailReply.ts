import { isValidDate, isValidTime } from './followup.ts'

/**
 * Análisis local de una respuesta pegada a mano (etapa 2 del #74).
 *
 * Puro y sin red: heurísticas de palabras clave en es/en/pt, fecha y hora si
 * aparecen escritas, y un resumen armado con las primeras líneas con sentido.
 * No es IA generativa ni un modelo: la interfaz lo dice y pide revisar el
 * resumen antes de guardar. Nunca lanza: entrada rara sale `other` con campos
 * nulos.
 */

export type MailReplyKind = 'rejection' | 'interview' | 'other'

export interface MailReplyAnalysis {
  kind: MailReplyKind
  summary: string
  subject: string | null
  suggestedDate: string | null
  suggestedTime: string | null
}

const MAX_SUMMARY = 400
const MAX_SUBJECT = 200

const REJECTION = [
  'lamentamos informar',
  'lamentamos comunicarle',
  'no seguirá',
  'no seguira',
  'no continuará',
  'no continuara',
  'hemos decidido no',
  'decidido seguir con otro',
  'otro candidato',
  'otra candidata',
  'no ha sido seleccionado',
  'no fue seleccionado',
  'no ha sido seleccionada',
  'no fue seleccionada',
  'puesto cubierto',
  'proceso cerrado',
  'gracias por postularte',
  'gracias por su postulación',
  'gracias por tu postulación',
  'we regret to inform',
  'we are sorry to inform',
  'will not be moving forward',
  'not be moving forward',
  'decided to move forward with another',
  'moved forward with another candidate',
  'not selected',
  'position has been filled',
  'role has been filled',
  'thank you for applying',
  'thank you for your application',
  'lamentamos informar-lhe',
  'não seguirá',
  'não seguira',
  'não continuará',
  'outro candidato',
  'outra candidata',
  'não foi selecionado',
  'não foi selecionada',
  'vaga preenchida',
  'processo encerrado',
  'obrigado por se candidatar',
  'obrigado pela candidatura',
]

const INTERVIEW = [
  'queremos invitarte',
  'te invitamos a',
  'invitarte a una entrevista',
  'invitación a una entrevista',
  'invitacion a una entrevista',
  'concertar una entrevista',
  'agendar una entrevista',
  'coordinar una entrevista',
  'entrevista el',
  'entrevista mañana',
  'entrevista manana',
  'reunión con el equipo',
  'reunion con el equipo',
  'would like to invite you',
  'invite you to interview',
  'interview invitation',
  'schedule an interview',
  'set up an interview',
  'meet with the team',
  'gostaríamos de convidar',
  'gostariamos de convidar',
  'convidar você para uma entrevista',
  'convidar voce para uma entrevista',
  'convite para entrevista',
  'agendar uma entrevista',
  'marcar uma entrevista',
  'entrevista em',
]

const stripAccents = (value: string): string =>
  value.normalize('NFD').replace(/[̀-ͯ]/g, '')

const countHits = (text: string, needles: string[]): number =>
  needles.reduce((total, needle) => total + (text.includes(needle) ? 1 : 0), 0)

const MONTHS: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
  janeiro: 1,
  fevereiro: 2,
  março: 3,
  marco: 3,
  maio: 5,
  junho: 6,
  julho: 7,
  setembro: 9,
  outubro: 10,
  novembro: 11,
  dezembro: 12,
}

const pad = (value: number): string => String(value).padStart(2, '0')

const isoDate = (year: number, month: number, day: number): string | null => {
  const candidate = `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`
  return isValidDate(candidate) ? candidate : null
}

function extractDate(text: string): string | null {
  const iso = /(\d{4})-(\d{2})-(\d{2})/.exec(text)
  if (iso) {
    const found = isoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]))
    if (found) return found
  }

  const slash = /(\d{1,2})[/](\d{1,2})[/](\d{4})/.exec(text)
  if (slash) {
    const first = Number(slash[1])
    const second = Number(slash[2])
    const year = Number(slash[3])
    /* Formato de la región (día/mes); si el primero no puede ser día, va mes/día. */
    const found =
      first > 12
        ? isoDate(year, second, first)
        : (isoDate(year, first > 0 && second > 12 ? second : second, first) ??
          isoDate(year, first, second))
    if (found) return found
  }

  const monthNames = Object.keys(MONTHS).join('|')
  const named = new RegExp(
    `(\\d{1,2})\\s+(?:de\\s+)?(${monthNames})\\s+(?:de\\s+)?(\\d{4})`,
    'i',
  ).exec(text)
  if (named) {
    const month = MONTHS[stripAccents(named[2] ?? '').toLowerCase()]
    if (month) {
      const found = isoDate(Number(named[3]), month, Number(named[1]))
      if (found) return found
    }
  }

  const english = new RegExp(
    `(${monthNames})\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})`,
    'i',
  ).exec(text)
  if (english) {
    const month = MONTHS[stripAccents(english[1] ?? '').toLowerCase()]
    if (month) {
      const found = isoDate(Number(english[3]), month, Number(english[2]))
      if (found) return found
    }
  }

  return null
}

function extractTime(text: string): string | null {
  const withMeridiem = /\b(\d{1,2}):(\d{2})\s*(a\.?m\.?|p\.?m\.?)\b/i.exec(text)
  if (withMeridiem) {
    let hour = Number(withMeridiem[1])
    const minute = Number(withMeridiem[2])
    const meridiem = (withMeridiem[3] ?? '').toLowerCase()
    if (hour >= 1 && hour <= 12 && minute <= 59) {
      if (meridiem.startsWith('p') && hour !== 12) hour += 12
      if (meridiem.startsWith('a') && hour === 12) hour = 0
      const candidate = `${pad(hour)}:${pad(minute)}`
      if (isValidTime(candidate)) return candidate
    }
  }
  const plain = /\b([01]\d|2[0-3]):([0-5]\d)\b/.exec(text)
  if (plain) {
    const candidate = `${plain[1]}:${plain[2]}`
    if (isValidTime(candidate)) return candidate
  }
  return null
}

function extractSubject(text: string): string | null {
  const match = /^(?:subject|asunto|assunto)\s*:\s*(.+)$/im.exec(text)
  const subject = match?.[1]?.trim().slice(0, MAX_SUBJECT) ?? ''
  return subject === '' ? null : subject
}

const HEADER_LINE = /^(from|to|cc|bcc|date|sent|de|para|data|enviado)\s*:/i
const SUBJECT_LINE = /^(subject|asunto|assunto)\s*:/i

function buildSummary(text: string, subject: string | null): string {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block !== '')
    .filter((block) => !HEADER_LINE.test(block) && !SUBJECT_LINE.test(block))

  const firstLines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(
      (line) =>
        line !== '' && !HEADER_LINE.test(line) && !SUBJECT_LINE.test(line),
    )

  const chosen =
    paragraphs.length > 0 ? paragraphs.slice(0, 2) : firstLines.slice(0, 3)
  let summary = chosen.join(' ').replace(/\s+/g, ' ').trim()
  if (summary === '' && subject) summary = subject
  if (summary.length > MAX_SUMMARY) {
    summary = `${summary.slice(0, MAX_SUMMARY - 1).trim()}…`
  }
  return summary
}

export function analyzeMailReply(raw: unknown): MailReplyAnalysis {
  const empty: MailReplyAnalysis = {
    kind: 'other',
    summary: '',
    subject: null,
    suggestedDate: null,
    suggestedTime: null,
  }
  try {
    if (typeof raw !== 'string' || raw.trim() === '') return empty
    const text = raw.slice(0, 100_000)
    const normalized = stripAccents(text).toLowerCase()
    const rejectionHits = countHits(normalized, REJECTION.map(stripAccents))
    const interviewHits = countHits(normalized, INTERVIEW.map(stripAccents))

    let kind: MailReplyKind = 'other'
    if (rejectionHits > 0 && rejectionHits >= interviewHits) kind = 'rejection'
    else if (interviewHits > 0) kind = 'interview'

    const subject = extractSubject(text)
    return {
      kind,
      summary: buildSummary(text, subject),
      subject,
      suggestedDate: extractDate(text),
      suggestedTime: extractTime(text),
    }
  } catch {
    return empty
  }
}
