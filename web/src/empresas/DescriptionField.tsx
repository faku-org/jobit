import { Eye, Pencil } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { EMPTY_PROFILE } from '../lib/profile.ts'

/** El mismo dibujo que ve quien busca trabajo, cargado solo si se pide. */
const JobDescription = lazy(() =>
  import('../components/job/JobDescription.tsx').then((module) => ({
    default: module.JobDescription,
  })),
)

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder: string
  rows: number
  className: string
  /** Para distinguir los campos en la pantalla y en las pruebas. */
  label: string
}

/**
 * Texto plano con markdown liviano. Lo escrito se guarda tal cual y el tablero
 * lo dibuja como tramos de texto (nunca HTML), con las mismas reglas que las
 * ofertas de otras fuentes: la vista previa llama a ese mismo componente.
 */
export function DescriptionField({
  value,
  onChange,
  placeholder,
  rows,
  className,
  label,
}: Props) {
  const t = useT()
  const [preview, setPreview] = useState(false)

  return (
    <div className="sm:col-span-2">
      <div className="mb-1 flex items-center justify-between gap-2">
        <p className="text-[0.6875rem] text-muted">
          {t('panel.desc.format')} <code>{t('panel.desc.heading')}</code>,{' '}
          <code>{t('panel.desc.item')}</code> {t('panel.desc.forLists')}{' '}
          <code>{t('panel.desc.bold')}</code>. {t('panel.desc.links')}
        </p>
        <button
          aria-pressed={preview}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
          type="button"
          onClick={() => setPreview((current) => !current)}
        >
          {preview ? (
            <Pencil aria-hidden className="size-3.5" />
          ) : (
            <Eye aria-hidden className="size-3.5" />
          )}
          {preview ? t('panel.desc.keepWriting') : t('panel.desc.preview')}
        </button>
      </div>

      {preview ? (
        <div
          aria-label={t('panel.desc.previewOf', { label })}
          className="min-h-24 rounded-lg border border-sky/70 bg-surface px-3 py-2.5"
        >
          {value.trim() === '' ? (
            <p className="text-sm text-muted">{t('panel.desc.empty')}</p>
          ) : (
            <Suspense
              fallback={
                <p className="text-sm text-muted">{t('panel.loading')}</p>
              }
            >
              <JobDescription profile={EMPTY_PROFILE} text={value} />
            </Suspense>
          )}
        </div>
      ) : (
        <textarea
          aria-label={label}
          className={`${className} resize-y`}
          placeholder={placeholder}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  )
}
