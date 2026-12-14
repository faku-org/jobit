import { X } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import {
  addHighlights,
  commitSeparatedInput,
  splitHighlightInput,
} from './tags.ts'

/**
 * Los destacados como pills dentro del mismo campo: se escribe, y Enter, una
 * coma o pegar «a, b, c» deja cada pieza como pastilla con su ×. Con el campo
 * vacío, Backspace quita la última. El formato que guarda la empresa no
 * cambia: sigue siendo `string[]`, y la validación (máx. 3, 24 caracteres)
 * la sigue mostrando Identidad con el mismo mensaje.
 */
export function HighlightTags({
  id,
  value,
  invalid,
  onChange,
  onBlur,
}: {
  id: string
  value: string[]
  invalid?: boolean
  onChange: (next: string[]) => void
  onBlur?: () => void
}) {
  const t = useT()
  const [draft, setDraft] = useState('')

  const commitDraft = () => {
    const pieces = splitHighlightInput(draft)
    if (pieces.length === 0) return
    onChange(addHighlights(value, pieces))
    setDraft('')
  }

  return (
    <div
      className="mt-1.5 flex min-h-10.5 flex-wrap items-center gap-1.5 rounded-xl border border-sky/70 bg-mist px-2 py-1.5 focus-within:border-brand"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          commitDraft()
          onBlur?.()
        }
      }}
    >
      {value.map((item, index) => (
        <span
          className="inline-flex items-center gap-1 rounded-full border border-sky/70 bg-surface py-0.5 pr-1 pl-2.5 text-xs text-ink"
          key={`${item}-${index}`}
        >
          {item}
          <button
            aria-label={t('panel.identity.highlightsRemove', { item })}
            className="grid size-5 shrink-0 place-items-center rounded-full text-muted outline-none hover:bg-mist hover:text-ink focus:ring-2 focus:ring-brand/40"
            type="button"
            onClick={() =>
              onChange(value.filter((_, current) => current !== index))
            }
          >
            <X aria-hidden className="size-3" />
          </button>
        </span>
      ))}
      <input
        aria-invalid={invalid || undefined}
        className="min-w-32 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-faint"
        id={id}
        placeholder={
          value.length === 0
            ? t('panel.identity.highlightsPlaceholder')
            : undefined
        }
        type="text"
        value={draft}
        onChange={(event) => {
          const next = event.target.value
          const committed = commitSeparatedInput(value, next)
          if (committed.pills !== value) onChange(committed.pills)
          setDraft(committed.draft)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            commitDraft()
          } else if (
            event.key === 'Backspace' &&
            draft === '' &&
            value.length > 0
          ) {
            event.preventDefault()
            onChange(value.slice(0, -1))
          }
        }}
      />
    </div>
  )
}
