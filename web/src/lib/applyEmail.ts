import type { SourceQuestion } from './types.ts'

/**
 * Respuestas a las preguntas de la empresa, por índice de pregunta: cada una
 * es la lista de opciones elegidas (una sola, salvo `multiple`). Vive sólo en
 * el estado del compositor; nunca se guarda.
 */
export type SourceAnswers = Readonly<Record<number, readonly string[]>>

/** Índices de las preguntas obligatorias sin respuesta, en orden. */
export function missingRequiredAnswers(
  questions: readonly SourceQuestion[],
  answers: SourceAnswers,
): number[] {
  const missing: number[] = []
  questions.forEach((question, index) => {
    if (!question.required) return
    const chosen = answers[index] ?? []
    if (!chosen.some((value) => value.trim() !== '')) missing.push(index)
  })
  return missing
}

/**
 * El bloque con las preguntas respondidas, listo para pegar al final del
 * cuerpo del mensaje. Sin respuestas no hay bloque: devuelve vacío.
 */
export function formatSourceAnswers(
  questions: readonly SourceQuestion[],
  answers: SourceAnswers,
  heading = 'Preguntas de la empresa:',
): string {
  const lines: string[] = []
  questions.forEach((question, index) => {
    const chosen = (answers[index] ?? [])
      .map((value) => value.trim())
      .filter((value) => value !== '')
    if (chosen.length === 0) return
    if (lines.length === 0) lines.push(heading)
    lines.push(`${index + 1}. ${question.label} ${chosen.join(', ')}`)
  })
  return lines.join('\n')
}

/**
 * Suma el bloque de respuestas al final del cuerpo. Idempotente: si el cuerpo
 * ya termina con ese bloque exacto, no lo duplica — el cuerpo se recompone de
 * la plantilla en cada render y el bloque va siempre aparte.
 */
export function appendSourceAnswers(
  body: string,
  questions: readonly SourceQuestion[],
  answers: SourceAnswers,
  heading?: string,
): string {
  const block = formatSourceAnswers(questions, answers, heading)
  if (block === '') return body
  const trimmed = body.trimEnd()
  if (trimmed.endsWith(block)) return trimmed
  return trimmed === '' ? block : `${trimmed}\n\n${block}`
}
