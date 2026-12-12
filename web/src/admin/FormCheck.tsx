import { useRef, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import {
  type FieldSpec,
  type IssueKind,
  checkFields,
  idsOf,
} from './fieldCheck.ts'

/**
 * Lo que DESIGN.md pide de un formulario: el botón de enviar nunca se
 * deshabilita; el error aparece en el campo una vez que se tocó (o se intentó
 * enviar), un resumen en vivo dice qué falta, y si se envía con algo pendiente
 * el foco va al primer campo con problema.
 */
export function useFormCheck(specs: readonly FieldSpec[]) {
  const issues = checkFields(specs)
  const [touched, setTouched] = useState<readonly string[]>([])
  const [attempted, setAttempted] = useState(false)
  const inputs = useRef(new Map<string, HTMLElement | null>())

  const shown = (id: string): IssueKind | undefined =>
    attempted || touched.includes(id)
      ? issues.find((issue) => issue.id === id)?.kind
      : undefined

  const focus = (id: string) => inputs.current.get(id)?.focus()

  return {
    /** Lo que se ve: solo los problemas de campos tocados o ya intentados. */
    visible: issues.filter((issue) => shown(issue.id) !== undefined),
    kindOf: shown,
    focus,
    /** Para el `<input>`: el ref, el aviso al salir y el estado accesible. */
    bind: (id: string) => ({
      ref: (element: HTMLElement | null) => {
        inputs.current.set(id, element)
      },
      onBlur: () =>
        setTouched((current) =>
          current.includes(id) ? current : [...current, id],
        ),
      'aria-invalid': shown(id) ? (true as const) : undefined,
      'aria-describedby': shown(id) ? `${id}-error` : undefined,
    }),
    /** Al enviar: `true` si se puede seguir; si no, marca todo y enfoca el primero. */
    attempt: (): boolean => {
      setAttempted(true)
      const first = issues[0]
      if (!first) return true
      focus(first.id)
      return false
    },
    /** Al cambiar de paso el formulario empieza limpio. */
    reset: () => {
      setTouched([])
      setAttempted(false)
    },
  }
}

export type FormCheck = ReturnType<typeof useFormCheck>

/** El mensaje bajo el campo, en el rojo de `danger`. */
export function FieldError({
  id,
  kind,
  invalid,
}: {
  id: string
  kind: IssueKind | undefined
  /** Qué decir cuando el campo está completo pero no cierra. */
  invalid?: MessageKey
}) {
  const t = useT()
  if (!kind) return null

  return (
    <p className="mt-1.5 text-xs text-danger" id={`${id}-error`}>
      {kind === 'missing' || !invalid ? t('admin.form.missing') : t(invalid)}
    </p>
  )
}

/**
 * Arriba del botón: qué falta y qué no cierra, en una región `polite`. Cada
 * ítem es un botón que lleva el foco a su campo.
 */
export function FormSummary({
  check,
  labels,
}: {
  check: FormCheck
  labels: Record<string, MessageKey>
}) {
  const t = useT()
  const missing = idsOf(check.visible, 'missing')
  const invalid = idsOf(check.visible, 'invalid')

  const group = (title: MessageKey, ids: string[]) =>
    ids.length === 0 ? null : (
      <p>
        {t(title)}{' '}
        {ids.map((id, index) => (
          <span key={id}>
            {index > 0 ? ', ' : ''}
            <button
              className="font-medium underline underline-offset-2"
              type="button"
              onClick={() => check.focus(id)}
            >
              {labels[id] ? t(labels[id]) : id}
            </button>
          </span>
        ))}
        .
      </p>
    )

  return (
    <div
      aria-live="polite"
      className={
        check.visible.length > 0
          ? 'mt-4 space-y-1 text-xs leading-relaxed text-danger'
          : undefined
      }
      role="status"
    >
      {group('admin.form.summaryMissing', missing)}
      {group('admin.form.summaryInvalid', invalid)}
    </div>
  )
}
