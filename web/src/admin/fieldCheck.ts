/**
 * Qué falta en un formulario de entrada del panel, sin tocar la pantalla.
 *
 * Un campo **falta** si está vacío y **no cierra** si está completo pero no
 * alcanza (un código de seis dígitos con cinco, una contraseña más corta que el
 * mínimo). El servidor vuelve a validar todo: esto solo evita el viaje y dice
 * qué arreglar antes de enviar.
 */
export interface FieldSpec {
  /** El `id` del input: sirve de clave y para enlazar el mensaje de error. */
  id: string
  value: string
  /** Por defecto se ignoran los espacios de los costados. Las contraseñas no. */
  trim?: boolean
  minLength?: number
  pattern?: RegExp
}

export type IssueKind = 'missing' | 'invalid'

export interface Issue {
  id: string
  kind: IssueKind
}

/** Los problemas, en el mismo orden que los campos: el primero recibe el foco. */
export function checkFields(specs: readonly FieldSpec[]): Issue[] {
  const issues: Issue[] = []

  for (const spec of specs) {
    const value = spec.trim === false ? spec.value : spec.value.trim()

    if (value.length === 0) {
      issues.push({ id: spec.id, kind: 'missing' })
    } else if (
      (spec.minLength !== undefined && value.length < spec.minLength) ||
      (spec.pattern !== undefined && !spec.pattern.test(value))
    ) {
      issues.push({ id: spec.id, kind: 'invalid' })
    }
  }

  return issues
}

export const idsOf = (issues: readonly Issue[], kind: IssueKind): string[] =>
  issues.filter((issue) => issue.kind === kind).map((issue) => issue.id)

/** Seis dígitos, con o sin espacios en el medio, como los muestran las apps. */
export const CODE_PATTERN = /^\d{3}\s?\d{3}$/

/** El mínimo de la política de contraseñas del servidor (`password.ts`). */
export const MIN_PASSWORD = 10
