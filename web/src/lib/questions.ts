/**
 * Las preguntas de una oferta, del lado del navegador: los tipos que comparte
 * el panel de la empresa y la ficha, y las reglas puras (cuáles requisitos
 * descartan, si las respuestas están completas). La API valida lo mismo; esto
 * es para que quien postula lo sepa antes de mandar nada.
 */
import { type MessageKey, translate } from './i18n.ts'

export type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

export const QUESTION_TYPES = ['yes_no', 'choice', 'text'] as const
export type QuestionType = (typeof QUESTION_TYPES)[number]

export const MAX_QUESTIONS = 10
export const MAX_OPTIONS = 8
export const MAX_TEXT_ANSWER = 300

export interface Question {
  id: string
  type: QuestionType
  label: string
  required: boolean
  options: string[]
  discard_on: string[]
}

export type Answers = Record<string, string>

export const TYPE_LABEL: Record<QuestionType, MessageKey> = {
  yes_no: 'panel.q.typeYesNo',
  choice: 'panel.q.typeChoice',
  text: 'panel.q.typeText',
}

/** Una pregunta nueva, con un id que no choca con los que ya hay. */
export function blankQuestion(
  existing: Question[],
  type: QuestionType = 'yes_no',
): Question {
  const used = new Set(existing.map((question) => question.id))
  let n = existing.length + 1
  while (used.has(`q${n}`)) n += 1
  return {
    id: `q${n}`,
    type,
    label: '',
    required: false,
    options: type === 'choice' ? ['', ''] : [],
    discard_on: [],
  }
}

/** Cambiar de tipo tira lo que ya no corresponde (opciones, descarte). */
export function retype(question: Question, type: QuestionType): Question {
  return {
    ...question,
    type,
    options:
      type === 'choice'
        ? question.options.length
          ? question.options
          : ['', '']
        : [],
    discard_on: [],
  }
}

/** Las preguntas que hay que mandar: sin opciones vacías y sin las que no dicen nada. */
export function cleaned(questions: Question[]): Question[] {
  return questions
    .map((question) => ({
      ...question,
      label: question.label.trim(),
      options:
        question.type === 'choice'
          ? question.options.map((option) => option.trim()).filter(Boolean)
          : [],
    }))
    .filter((question) => question.label !== '')
    .map((question) => ({
      ...question,
      discard_on: question.discard_on.filter(
        (value) =>
          question.type !== 'choice' || question.options.includes(value),
      ),
    }))
}

/** Los ids de los requisitos que esas respuestas no cumplen. */
export function unmetRequirements(
  questions: Question[],
  answers: Answers,
): string[] {
  return questions
    .filter((question) => {
      const answer = answers[question.id]
      return (
        question.discard_on.length > 0 &&
        answer !== undefined &&
        question.discard_on.includes(answer)
      )
    })
    .map((question) => question.id)
}

/** Las obligatorias que faltan, por id. */
export function missingAnswers(
  questions: Question[],
  answers: Answers,
): string[] {
  return questions
    .filter(
      (question) => question.required && !(answers[question.id] ?? '').trim(),
    )
    .map((question) => question.id)
}

/** Lo que le decimos a la persona sobre un requisito, en sus palabras. */
export function requirementText(
  question: Question,
  say: Translate = (key, params) => translate('es', key, params),
): string | null {
  if (question.discard_on.length === 0) return null
  if (question.type === 'yes_no') {
    return say(
      question.discard_on[0] === 'yes'
        ? 'questions.needNo'
        : 'questions.needYes',
    )
  }
  const passing = question.options.filter(
    (option) => !question.discard_on.includes(option),
  )
  return say('questions.needOne', { list: passing.join(', ') })
}

/** Una respuesta como la lee la empresa: sí/no en palabras, el resto tal cual. */
export function answerLabel(question: Question, value: string | undefined) {
  if (value === undefined || value === '') return '—'
  if (question.type === 'yes_no') return value === 'yes' ? 'Sí' : 'No'
  return value
}

/** El filtro sin las preguntas que quedaron en "cualquiera". */
export function activeFilter(filter: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(filter).filter(([, value]) => value !== ''),
  )
}
