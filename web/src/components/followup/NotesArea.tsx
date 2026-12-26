import { Pencil, Trash2, TriangleAlert } from '../../lib/icons.tsx'
import { useId, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { MAX_NOTE, type Note } from '../../lib/followup.ts'
import { formatDay } from '../../lib/format.ts'
import { fieldClass } from '../../lib/styles.ts'
import { ConfirmDelete } from './ConfirmDelete.tsx'

interface NotesAreaProps {
  notes: Note[]
  onAdd: (text: string) => void
  onEdit: (id: string, text: string) => void
  onRemove: (id: string) => void
}

const primaryClass =
  'rounded-xl bg-panel px-3.5 py-2 text-sm font-medium text-onpanel transition-colors hover:bg-brand focus:ring-4 focus:ring-brand/25 '

const quietClass =
  'rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-mist hover:text-ink'

const rowButtonClass =
  'inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink'

/** Un cuadro de texto que valida mientras se escribe y no se deshabilita. */
function NoteField({
  label,
  help,
  initial,
  action,
  onSubmit,
  onCancel,
}: {
  label: string
  help?: string
  initial: string
  action: string
  onSubmit: (text: string) => void
  onCancel?: () => void
}) {
  const id = useId()
  const t = useT()
  const [value, setValue] = useState(initial)
  const [touched, setTouched] = useState(false)
  const empty = value.trim() === ''
  const showError = touched && empty

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setTouched(true)
        if (empty) {
          document.getElementById(id)?.focus()
          return
        }
        onSubmit(value)
        setValue('')
        setTouched(false)
      }}
    >
      <label className="block text-xs font-medium text-soft" htmlFor={id}>
        {label}
      </label>
      <textarea
        aria-describedby={`${id}-help`}
        aria-invalid={showError ? true : undefined}
        className={`${fieldClass} mt-1 min-h-20 resize-y px-3 py-2 ${
          showError ? 'border-danger' : ''
        }`}
        id={id}
        maxLength={MAX_NOTE}
        rows={3}
        value={value}
        onBlur={() => setTouched(true)}
        onChange={(event) => setValue(event.target.value)}
      />
      <p
        aria-live="polite"
        className={`mt-1 flex items-center gap-1.5 text-caption ${
          showError ? 'text-danger' : 'text-muted'
        }`}
        id={`${id}-help`}
      >
        {showError ? (
          <>
            <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
            {t('followup.notes.emptyError')}
          </>
        ) : (
          (help ?? '')
        )}
      </p>
      <div className="mt-2 flex gap-2">
        <button className={primaryClass} type="submit">
          {action}
        </button>
        {onCancel ? (
          <button className={quietClass} type="button" onClick={onCancel}>
            {t('confirm.cancel')}
          </button>
        ) : null}
      </div>
    </form>
  )
}

function NoteRow({
  note,
  onEdit,
  onRemove,
}: {
  note: Note
  onEdit: (id: string, text: string) => void
  onRemove: (id: string) => void
}) {
  const t = useT()
  const locale = useLocale()
  const [editing, setEditing] = useState(false)
  const [asking, setAsking] = useState(false)
  const edited = note.updatedAt !== note.createdAt

  if (editing) {
    return (
      <li className="py-3">
        <NoteField
          action={t('followup.notes.saveEdit')}
          initial={note.text}
          label={t('followup.notes.editLabel')}
          onCancel={() => setEditing(false)}
          onSubmit={(text) => {
            onEdit(note.id, text)
            setEditing(false)
          }}
        />
      </li>
    )
  }

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap text-ink">
          {note.text}
        </p>
        <div className="flex shrink-0 gap-1">
          <button
            aria-label={t('followup.notes.editAria')}
            className={rowButtonClass}
            type="button"
            onClick={() => setEditing(true)}
          >
            <Pencil aria-hidden className="size-4" />
          </button>
          <button
            aria-expanded={asking}
            aria-label={t('followup.notes.deleteAria')}
            className={rowButtonClass}
            type="button"
            onClick={() => setAsking((current) => !current)}
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <p className="mt-1 text-caption text-faint tabular-nums">
        {formatDay(note.createdAt, locale)}
        {edited
          ? ` ${t('followup.notes.edited', {
              date: formatDay(note.updatedAt, locale),
            })}`
          : ''}
      </p>
      {asking ? (
        <ConfirmDelete
          question={t('followup.notes.deleteQuestion')}
          onCancel={() => setAsking(false)}
          onConfirm={() => onRemove(note.id)}
        />
      ) : null}
    </li>
  )
}

/** Qué preguntaron, con quién se habló, próximos pasos. */
export function NotesArea({ notes, onAdd, onEdit, onRemove }: NotesAreaProps) {
  const t = useT()

  return (
    <div className="space-y-4">
      <NoteField
        action={t('followup.notes.save')}
        help={t('followup.notes.help')}
        initial=""
        label={t('followup.notes.label')}
        onSubmit={onAdd}
      />

      {notes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky px-4 py-5 text-center text-xs text-muted">
          {t('followup.notes.empty')}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {notes.map((note) => (
            <NoteRow
              key={note.id}
              note={note}
              onEdit={onEdit}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
