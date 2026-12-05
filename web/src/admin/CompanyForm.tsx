import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { CompanyInput } from './api.ts'

const EMPTY = { name: '', email: '', website: '' }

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

  const field = (key: keyof typeof EMPTY) => ({
    value: form[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value })),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !form.name.trim()) return

    setSending(true)
    setError('')
    onCreate({
      name: form.name.trim(),
      email: form.email.trim(),
      website: form.website.trim(),
    })
      .then(() => {
        setForm(EMPTY)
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
    'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink outline-none focus:border-brand'

  return (
    <form
      className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]"
      onSubmit={submit}
    >
      <div className="grid gap-2.5 sm:grid-cols-3">
        <input
          autoFocus
          className={input}
          placeholder={t('admin.company.name')}
          required
          {...field('name')}
        />
        <input
          className={input}
          placeholder={t('admin.company.email')}
          type="email"
          {...field('email')}
        />
        <input
          className={input}
          placeholder={t('admin.company.website')}
          {...field('website')}
        />
      </div>

      {error ? <p className="mt-2.5 text-xs text-red-600">{error}</p> : null}

      <div className="mt-3 flex items-center gap-2">
        <button
          className="rounded-lg bg-panel px-3 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60"
          disabled={sending || !form.name.trim()}
          type="submit"
        >
          {t('admin.company.create')}
        </button>
        <button
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-mist"
          type="button"
          onClick={() => {
            setOpen(false)
            setError('')
          }}
        >
          {t('panel.cancel')}
        </button>
        <span className="ml-auto text-[0.6875rem] text-faint">
          {t('admin.company.pendingHint')}
        </span>
      </div>
    </form>
  )
}
