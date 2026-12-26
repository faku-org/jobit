import { BadgeCheck, Loader2, Mail, Trash2 } from '../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { useAutosave } from '../lib/useAutosave.ts'
import { SaveStatus } from '../components/ui/SaveStatus.tsx'
import {
  type Company,
  type CompanyEmail,
  type CompanyEmailKind,
  EMAIL_KINDS,
  EMAIL_KIND_HINT,
  EMAIL_KIND_LABEL,
  removeEmail,
  resendEmail,
  setEmail,
} from './api.ts'

const input =
  'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink focus:border-brand'

export function CompanyEmails({
  company,
  onUpdated,
  onFail,
}: {
  company: Company
  onUpdated: (company: Company) => void
  onFail: (cause: unknown) => void
}) {
  const t = useT()

  const apply = (emails: CompanyEmail[]) => {
    onUpdated({ ...company, emails })
  }

  return (
    <section>
      <h2 className="text-sm font-semibold text-ink">
        {t('panel.emails.title')}
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-faint">
        {t('panel.emails.hint')}
      </p>

      <div className="mt-3 space-y-3">
        {EMAIL_KINDS.map((kind) => (
          <EmailRow
            key={kind}
            entry={company.emails.find((item) => item.kind === kind)}
            kind={kind}
            onApply={apply}
            onFail={onFail}
          />
        ))}
      </div>
    </section>
  )
}

function EmailRow({
  kind,
  entry,
  onApply,
  onFail,
}: {
  kind: CompanyEmailKind
  entry: CompanyEmail | undefined
  onApply: (emails: CompanyEmail[]) => void
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const [value, setValue] = useState(entry?.email ?? '')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const labelId = `email-${kind}-label`

  const autosave = useAutosave({
    value,
    delay: 900,
    enabled: value.trim() !== '' && value.trim() !== (entry?.email ?? ''),
    save: (next) =>
      setEmail(kind, next.trim()).then((result) => {
        onApply(result.emails)
        setSent(true)
      }),
    onError: onFail,
  })

  const run = (task: () => Promise<void>) => {
    setBusy(true)
    setSent(false)
    task()
      .catch(onFail)
      .finally(() => setBusy(false))
  }

  const resend = () =>
    run(async () => {
      await resendEmail(kind)
      setSent(true)
    })

  const remove = () =>
    run(async () => {
      const result = await removeEmail(kind)
      onApply(result.emails)
      setValue('')
    })

  return (
    <div className="rounded-xl border border-sky/60 bg-surface p-3">
      <div className="flex items-center gap-2">
        <Mail aria-hidden className="size-3.5 shrink-0 text-muted" />
        <span className="text-xs font-medium text-ink" id={labelId}>
          {t(EMAIL_KIND_LABEL[kind])}
        </span>
        {entry?.email ? (
          entry.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-wash px-2 py-0.5 text-caption font-medium text-ink">
              <BadgeCheck aria-hidden className="size-3" />
              {t('panel.emails.verified')}
            </span>
          ) : (
            <span className="rounded-full bg-wash px-2 py-0.5 text-caption font-medium text-ink">
              {t('panel.emails.unverified')}
            </span>
          )
        ) : null}
      </div>
      <p className="mt-1 text-caption text-faint">{t(EMAIL_KIND_HINT[kind])}</p>

      <div className="mt-2 flex items-center gap-2">
        <input
          aria-labelledby={labelId}
          className={input}
          placeholder={t('panel.emails.placeholder')}
          type="email"
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            setSent(false)
          }}
        />
        {entry?.email && !entry.verified ? (
          <button
            className="shrink-0 rounded-lg border border-sky/70 px-2.5 py-2 text-xs font-medium text-ink hover:bg-mist disabled:opacity-60"
            disabled={busy}
            type="button"
            onClick={resend}
          >
            {t('panel.emails.resend')}
          </button>
        ) : null}
        {entry?.email ? (
          <button
            aria-label={t('panel.emails.remove', {
              kind: t(EMAIL_KIND_LABEL[kind]),
            })}
            className="shrink-0 rounded-lg p-2 text-muted hover:bg-mist hover:text-danger disabled:opacity-60"
            disabled={busy}
            type="button"
            onClick={remove}
          >
            {busy ? (
              <Loader2 aria-hidden className="size-3.5 animate-spin" />
            ) : (
              <Trash2 aria-hidden className="size-3.5" />
            )}
          </button>
        ) : null}
      </div>

      {sent ? (
        <p className="mt-2 text-caption text-ink">{t('panel.emails.sent')}</p>
      ) : null}
      <SaveStatus
        className="mt-2"
        onRetry={autosave.retry}
        state={autosave.state}
      />
    </div>
  )
}
