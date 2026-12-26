import { Plus } from '../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import type { CompanyInput } from './api.ts'
import { FieldError, FormSummary, useFormCheck } from './FormCheck.tsx'

const EMPTY = { name: '', email: '', website: '' }

const LABELS: Record<string, MessageKey> = {
  'company-name': 'admin.company.name',
}

export function CompanyForm({
  onCreate,
}: {
  onCreate: (input: CompanyInput) => Promise<void>
}) {
  const t = useT()
  const [form, setForm] = useState(EMPTY)
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const check = useFormCheck([{ id: 'company-name', value: form.name }])

  const field = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value })),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !check.attempt()) return

    setSending(true)
    setError('')
    onCreate({
      name: form.name.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
    })
      .then(() => {
        setForm(EMPTY)
        check.reset()
        setOpen(false)
      })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : t('panel.failed')),
      )
      .finally(() => setSending(false))
  }

  if (!open) {
    return (
      <button
        className="inline-flex items-center gap-1.5 rounded-xl border border-sky/70 bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-brand hover:bg-mist"
        type="button"
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden className="size-4" />
        {t('admin.company.add')}
      </button>
    )
  }

  const input =
    'mt-1.5 w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink focus:border-brand aria-invalid:border-danger'
  const label = 'block text-xs font-medium text-soft'

  return (
    <form
      className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]"
      noValidate
      onSubmit={submit}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className={label} htmlFor="company-name">
            {t('admin.company.name')}
          </label>
          <input
            autoFocus
            className={input}
            id="company-name"
            {...field('name')}
            {...check.bind('company-name')}
          />
          <FieldError id="company-name" kind={check.kindOf('company-name')} />
        </div>
        <div>
          <label className={label} htmlFor="company-email">
            {t('admin.company.email')}
          </label>
          <input
            className={input}
            id="company-email"
            type="email"
            {...field('email')}
          />
        </div>
        <div>
          <label className={label} htmlFor="company-website">
            {t('admin.company.websiteLabel')}
          </label>
          <input
            className={input}
            id="company-website"
            placeholder={t('admin.company.website')}
            {...field('website')}
          />
        </div>
      </div>

      <FormSummary check={check} labels={LABELS} />

      {error ? (
        <p className="mt-2.5 text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-3 flex items-center gap-2">
        <button
          className="rounded-lg bg-panel px-3 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60"
          disabled={sending}
          type="submit"
          onMouseDown={(event) => event.preventDefault()}
        >
          {t('admin.company.create')}
        </button>
        <button
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-mist"
          type="button"
          onClick={() => {
            setOpen(false)
            setError('')
            check.reset()
          }}
        >
          {t('panel.cancel')}
        </button>
        <span className="ml-auto text-caption text-faint">
          {t('admin.company.pendingHint')}
        </span>
      </div>
    </form>
  )
}
