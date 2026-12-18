import { Check, ExternalLink, Loader2, Pause, Trash2 } from '../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { useAutosave } from '../lib/useAutosave.ts'
import { SaveStatus } from '../components/ui/SaveStatus.tsx'
import { type Company, type CompanyStatus, STATUS_LABEL } from './api.ts'

const BADGE: Record<CompanyStatus, string> = {
  pending: 'bg-wash text-ink',
  approved: 'bg-brand/15 text-ink',
  suspended: 'bg-wash text-muted',
}

interface Props {
  company: Company
  busy: boolean
  onSetStatus: (status: CompanyStatus) => void
  onSetNotes: (notes: string) => Promise<void>
  onRemove: () => void
}

export function CompanyRow({
  company,
  busy,
  onSetStatus,
  onSetNotes,
  onRemove,
}: Props) {
  const t = useT()
  const [notes, setNotes] = useState(company.notes)
  /** Un borrado no se deshace, así que el botón pide una segunda vez. */
  const [confirming, setConfirming] = useState(false)
  const autosave = useAutosave({
    value: notes,
    delay: 900,
    save: (next) => onSetNotes(next.trim()),
  })

  return (
    <li className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-sm font-semibold tracking-tight text-ink">
          {company.name}
        </h3>
        <span
          className={`rounded-lg px-1.5 py-0.5 text-caption font-medium ${BADGE[company.status]}`}
        >
          {t(STATUS_LABEL[company.status])}
        </span>
        <code className="text-caption text-faint">/{company.slug}</code>
        {busy ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin text-faint" />
        ) : null}
      </div>

      {company.email || company.website ? (
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted">
          {company.email ? <span>{company.email}</span> : null}
          {company.website ? (
            <a
              className="inline-flex items-center gap-1 text-link hover:underline"
              href={company.website}
              rel="noreferrer noopener"
              target="_blank"
            >
              {t('admin.company.site')}
              <ExternalLink aria-hidden className="size-3" />
            </a>
          ) : null}
        </p>
      ) : null}

      <textarea
        aria-label={t('admin.company.notes')}
        className="mt-3 w-full resize-y rounded-lg border border-sky/60 bg-mist px-2.5 py-2 text-xs text-ink focus:border-brand"
        placeholder={t('admin.company.notes')}
        rows={2}
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
      />

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <SaveStatus
          className="mr-auto"
          onRetry={autosave.retry}
          state={autosave.state}
        />

        {company.status !== 'approved' ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
            disabled={busy}
            type="button"
            onClick={() => onSetStatus('approved')}
          >
            <Check aria-hidden className="size-3.5" />
            {t('admin.company.approve')}
          </button>
        ) : null}

        {company.status !== 'suspended' ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
            disabled={busy}
            type="button"
            onClick={() => onSetStatus('suspended')}
          >
            <Pause aria-hidden className="size-3.5" />
            {t('admin.company.suspend')}
          </button>
        ) : null}

        <button
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/10"
          disabled={busy}
          type="button"
          onBlur={() => setConfirming(false)}
          onClick={() => (confirming ? onRemove() : setConfirming(true))}
        >
          <Trash2 aria-hidden className="size-3.5" />
          {confirming ? t('panel.confirm') : t('panel.delete')}
        </button>
      </div>
    </li>
  )
}
