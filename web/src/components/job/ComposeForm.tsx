import { RotateCcw, Save } from 'lucide-react'
import { type Ref, useId } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { DEFAULT_TEMPLATES, MESSAGE_KEY } from '../../lib/message.ts'
import {
  MAX_MESSAGE_CHARS,
  MESSAGE_KINDS,
  type MessageKind,
  type Resume,
} from '../../lib/resume.ts'

const fieldClass =
  'w-full rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/25 focus:outline-none'

const smallClass =
  'inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:text-ink disabled:opacity-40 disabled:hover:text-muted'

interface ComposeFormProps {
  resume: Resume
  onChangeResume: (resume: Resume) => void
  kind: MessageKind
  onKind: (kind: MessageKind) => void
  template: string
  onTemplate: (text: string) => void
  /** Hay cambios sin guardar en la variante abierta. */
  dirty: boolean
  /** La variante abierta ya es una versión propia. */
  customized: boolean
  onKeep: () => void
  onRestore: () => void
  nameRef: Ref<HTMLInputElement>
  /** El nombre falta y la persona ya lo vio: se marca el campo. */
  missingName: boolean
  onNameTouched: () => void
}

/**
 * Lo que se edita para armar el mensaje: variante, nombre, adjuntos y la
 * plantilla. Cuál se ve en el teléfono lo decide quien lo monta.
 */
export function ComposeForm({
  resume,
  onChangeResume,
  kind,
  onKind,
  template,
  onTemplate,
  dirty,
  customized,
  onKeep,
  onRestore,
  nameRef,
  missingName,
  onNameTouched,
}: ComposeFormProps) {
  const id = useId()
  const t = useT()

  return (
    <>
      <div
        aria-label={t('message.variant')}
        className="flex flex-wrap gap-1.5"
        role="group"
      >
        {MESSAGE_KINDS.map((option) => (
          <button
            key={option}
            aria-pressed={kind === option}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              kind === option
                ? 'bg-panel text-onpanel'
                : 'bg-mist text-soft hover:text-ink'
            }`}
            type="button"
            onClick={() => onKind(option)}
          >
            {t(MESSAGE_KEY[option])}
            {resume.messages[option] !== undefined ? ' *' : ''}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            className="block text-xs font-medium text-soft"
            htmlFor={`${id}-name`}
          >
            {t('message.name')}
          </label>
          <input
            ref={nameRef}
            aria-describedby={missingName ? `${id}-name-error` : undefined}
            aria-invalid={missingName}
            autoComplete="name"
            className={`${fieldClass} ${missingName ? 'border-red-600 dark:border-red-400' : ''}`}
            id={`${id}-name`}
            maxLength={80}
            placeholder={t('message.namePlaceholder')}
            type="text"
            value={resume.name}
            onBlur={onNameTouched}
            onChange={(event) =>
              onChangeResume({ ...resume, name: event.target.value })
            }
          />
          {missingName ? (
            <p
              className="text-xs text-red-600 dark:text-red-400"
              id={`${id}-name-error`}
            >
              {t('message.nameMissing')}
            </p>
          ) : null}
        </div>

        <div className="space-y-1">
          <label
            className="block text-xs font-medium text-soft"
            htmlFor={`${id}-attachments`}
          >
            {t('message.attachments')}
          </label>
          <input
            autoComplete="off"
            className={fieldClass}
            id={`${id}-attachments`}
            maxLength={120}
            placeholder={t('message.attachmentsPlaceholder')}
            type="text"
            value={resume.attachments}
            onChange={(event) =>
              onChangeResume({ ...resume, attachments: event.target.value })
            }
          />
          {/* Con el aire del radio del campo (`rounded-xl`): el texto empieza
              donde termina la curva de abajo a la izquierda. */}
          <p className="pl-3 text-xs text-muted">
            {t('message.attachmentsHint')}
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <label
          className="block text-xs font-medium text-soft"
          htmlFor={`${id}-template`}
        >
          {t('message.template')}
        </label>
        <textarea
          className={`${fieldClass} no-scrollbar min-h-56 resize-y leading-relaxed lg:min-h-72`}
          id={`${id}-template`}
          maxLength={MAX_MESSAGE_CHARS}
          rows={11}
          value={template}
          onChange={(event) => onTemplate(event.target.value)}
        />
        <p className="text-xs text-muted">{t('message.templateHint')}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          className={smallClass}
          disabled={!dirty}
          type="button"
          onClick={onKeep}
        >
          <Save aria-hidden className="size-3.5" />
          {t('message.keep')}
        </button>
        <button
          className={smallClass}
          disabled={!customized && template === DEFAULT_TEMPLATES[kind]}
          type="button"
          onClick={onRestore}
        >
          <RotateCcw aria-hidden className="size-3.5" />
          {t('message.restore')}
        </button>
      </div>
    </>
  )
}
