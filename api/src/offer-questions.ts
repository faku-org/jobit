import { dayOf, pdb } from './postulaciones-db.ts'
import type { Result } from './types.ts'

/**
 * Las preguntas de una oferta. Tres tipos (sí/no, opción, texto corto) y un
 * requisito descartable es una pregunta con una respuesta que descarta: quien
 * se postula lo ve antes y decide si le cierra; a la empresa le sirve para
 * filtrar sin leer de a una.
 *
 * Van en su propia tabla, atadas a la oferta, y se validan acá: lo que llega
 * del panel nunca se guarda tal cual.
 */
export const QUESTION_TYPES = ['yes_no', 'choice', 'text'] as const
export type QuestionType = (typeof QUESTION_TYPES)[number]

export const MAX_QUESTIONS = 10
export const MAX_LABEL = 200
export const MAX_OPTIONS = 8
export const MAX_OPTION = 80
export const MAX_TEXT_ANSWER = 300

export interface Question {
  id: string
  type: QuestionType
  label: string
  required: boolean
  /** Solo en `choice`: las opciones entre las que se elige. */
  options: string[]
  /**
   * Respuestas que descartan. `yes_no`: `['yes']` o `['no']`; `choice`: un
   * subconjunto propio de `options`; `text` no descarta (no hay cómo decidirlo
   * sin leer).
   */
  discard_on: string[]
}

export type Answers = Record<string, string>

const isType = (value: unknown): value is QuestionType =>
  typeof value === 'string' &&
  (QUESTION_TYPES as readonly string[]).includes(value)

const clean = (value: unknown): string =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''

/**
 * Valida y normaliza la lista que manda el panel. Los ids que ya vienen se
 * respetan (las respuestas guardadas apuntan a ellos); los que faltan se
 * asignan. Devuelve el primer problema, con el número de pregunta.
 */
export function validateQuestions(input: unknown): Result<Question[]> {
  if (!Array.isArray(input)) {
    return { ok: false, error: 'las preguntas tienen que ser una lista' }
  }
  if (input.length > MAX_QUESTIONS) {
    return { ok: false, error: `como máximo ${MAX_QUESTIONS} preguntas` }
  }

  const out: Question[] = []
  const used = new Set<string>()

  for (const [index, raw] of input.entries()) {
    const at = `pregunta ${index + 1}`
    if (typeof raw !== 'object' || raw === null) {
      return { ok: false, error: `${at}: formato inválido` }
    }
    const item = raw as Record<string, unknown>

    if (!isType(item.type)) {
      return {
        ok: false,
        error: `${at}: el tipo tiene que ser sí/no, opción o texto`,
      }
    }
    const type = item.type

    const label = clean(item.label)
    if (!label) return { ok: false, error: `${at}: falta el enunciado` }
    if (label.length > MAX_LABEL) {
      return {
        ok: false,
        error: `${at}: el enunciado pasa de ${MAX_LABEL} caracteres`,
      }
    }

    let id = clean(item.id).slice(0, 40)
    if (!id || used.has(id)) {
      let n = index + 1
      while (used.has(`q${n}`)) n += 1
      id = `q${n}`
    }
    used.add(id)

    let options: string[] = []
    if (type === 'choice') {
      const rawOptions = Array.isArray(item.options) ? item.options : []
      options = rawOptions.map(clean).filter(Boolean)
      if (new Set(options).size !== options.length) {
        return { ok: false, error: `${at}: hay opciones repetidas` }
      }
      if (options.length < 2) {
        return { ok: false, error: `${at}: hacen falta al menos 2 opciones` }
      }
      if (options.length > MAX_OPTIONS) {
        return {
          ok: false,
          error: `${at}: como máximo ${MAX_OPTIONS} opciones`,
        }
      }
      if (options.some((option) => option.length > MAX_OPTION)) {
        return {
          ok: false,
          error: `${at}: una opción pasa de ${MAX_OPTION} caracteres`,
        }
      }
    }

    const rawDiscard = Array.isArray(item.discard_on)
      ? item.discard_on.map(clean).filter(Boolean)
      : []
    const discardOn = [...new Set(rawDiscard)]

    if (type === 'text' && discardOn.length > 0) {
      return {
        ok: false,
        error: `${at}: una pregunta de texto no puede descartar`,
      }
    }
    if (type === 'yes_no') {
      if (
        discardOn.length > 1 ||
        discardOn.some((value) => value !== 'yes' && value !== 'no')
      ) {
        return {
          ok: false,
          error: `${at}: solo puede descartar con "sí" o con "no"`,
        }
      }
    }
    if (type === 'choice') {
      if (discardOn.some((value) => !options.includes(value))) {
        return {
          ok: false,
          error: `${at}: descarta con una opción que no existe`,
        }
      }
      if (discardOn.length >= options.length) {
        return {
          ok: false,
          error: `${at}: no puede descartar todas las opciones`,
        }
      }
    }

    /** Descartar con una respuesta que no se puede dar no es un requisito. */
    const required = item.required === true || discardOn.length > 0

    out.push({ id, type, label, required, options, discard_on: discardOn })
  }

  return { ok: true, value: out }
}

/**
 * Valida lo que respondió la persona contra las preguntas. Las opcionales sin
 * respuesta no se guardan. Devuelve las respuestas ya limpias.
 */
export function validateAnswers(
  questions: Question[],
  input: unknown,
): Result<Answers> {
  const given: Record<string, unknown> =
    typeof input === 'object' && input !== null && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {}

  const known = new Set(questions.map((question) => question.id))
  if (Object.keys(given).some((key) => !known.has(key))) {
    return {
      ok: false,
      error: 'hay una respuesta a una pregunta que no existe',
    }
  }

  const out: Answers = {}
  for (const question of questions) {
    const raw = clean(given[question.id])

    if (!raw) {
      if (question.required) {
        return { ok: false, error: `falta responder: ${question.label}` }
      }
      continue
    }

    if (question.type === 'yes_no' && raw !== 'yes' && raw !== 'no') {
      return { ok: false, error: `respuesta inválida: ${question.label}` }
    }
    if (question.type === 'choice' && !question.options.includes(raw)) {
      return { ok: false, error: `respuesta inválida: ${question.label}` }
    }
    if (question.type === 'text' && raw.length > MAX_TEXT_ANSWER) {
      return {
        ok: false,
        error: `la respuesta pasa de ${MAX_TEXT_ANSWER} caracteres: ${question.label}`,
      }
    }
    out[question.id] = raw
  }

  return { ok: true, value: out }
}

/**
 * Los requisitos que esas respuestas no cumplen, por id de pregunta. Pura: el
 * panel la usa para marcar y descartar en bloque, y quien se postula la usa del
 * lado del cliente para saber antes si le cierra.
 */
export function unmetRequirements(
  questions: Question[],
  answers: Answers,
): string[] {
  return questions
    .filter((question) => {
      if (question.discard_on.length === 0) return false
      const answer = answers[question.id]
      return answer !== undefined && question.discard_on.includes(answer)
    })
    .map((question) => question.id)
}

/** Las respuestas que filtra el panel: pregunta → respuesta exacta. */
export type AnswerFilter = Record<string, string>

export const matchesFilter = (
  answers: Answers,
  filter: AnswerFilter,
): boolean =>
  Object.entries(filter).every(([id, value]) => answers[id] === value)

/* --- Persistencia --------------------------------------------------------- */

export function forOffer(offerId: string): Question[] {
  const row = pdb()
    .query<{ questions: string }, [string]>(
      'SELECT questions FROM offer_questions WHERE offer_id = ?',
    )
    .get(offerId)
  if (!row) return []

  try {
    const parsed = validateQuestions(JSON.parse(row.questions))
    return parsed.ok ? parsed.value : []
  } catch {
    return []
  }
}

/** Reemplaza las preguntas de la oferta. Una lista vacía las borra. */
export function save(offerId: string, input: unknown): Result<Question[]> {
  const questions = validateQuestions(input)
  if (!questions.ok) return questions

  if (questions.value.length === 0) {
    pdb().run('DELETE FROM offer_questions WHERE offer_id = ?', [offerId])
    return questions
  }

  pdb().run(
    `INSERT INTO offer_questions (offer_id, questions, updated_on)
     VALUES (?, ?, ?)
     ON CONFLICT (offer_id) DO UPDATE SET
       questions = excluded.questions, updated_on = excluded.updated_on`,
    [offerId, JSON.stringify(questions.value), dayOf()],
  )
  return questions
}
