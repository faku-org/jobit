import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { rubroLabel } from '../lib/rubros.ts'
import { CATEGORIES, type Company, type OfferInput } from './api.ts'

const LEVELS: { value: string; label: MessageKey }[] = [
  { value: 'entry', label: 'panel.level.entry' },
  { value: 'mid', label: 'panel.level.mid' },
  { value: 'senior', label: 'panel.level.senior' },
]

const REMOTES: { value: string; label: MessageKey }[] = [
  { value: '', label: 'panel.remote.onSite' },
  { value: 'hybrid', label: 'panel.remote.hybrid' },
  { value: 'remote', label: 'panel.remote.remote' },
]

const JOB_TYPES: { value: string; label: MessageKey }[] = [
  { value: 'full_time', label: 'panel.jobType.fullTime' },
  { value: 'part_time', label: 'panel.jobType.partTime' },
  { value: 'internship', label: 'panel.jobType.internship' },
]

const EMPTY = {
  company_id: '',
  title: '',
  category: 'otros',
  department: '',
  city: '',
  level: '',
  remote: '',
  job_type: 'full_time',
  salary_min: '',
  salary_max: '',
  closes_at: '',
  apply_url: '',
  description: '',
  no_experience: false,
}

/** El formulario junta texto; la API pide números y nulos. */
const amount = (value: string): number | null => {
  const parsed = Number(value.replace(/\D/g, ''))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

interface Props {
  companies: Company[]
  onCreate: (input: OfferInput) => Promise<void>
}

export function OfferForm({ companies, onCreate }: Props) {
  const t = useT()
  const [form, setForm] = useState(EMPTY)
  const [open, setOpen] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const set = <K extends keyof typeof EMPTY>(
    key: K,
    value: (typeof EMPTY)[K],
  ) => setForm((current) => ({ ...current, [key]: value }))

  const text = (key: keyof typeof EMPTY) => ({
    value: String(form[key]),
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => set(key, event.target.value as never),
  })

  const choice = (key: keyof typeof EMPTY) => ({
    value: String(form[key]),
    onChange: (event: React.ChangeEvent<HTMLSelectElement>) =>
      set(key, event.target.value as never),
  })

  const ready = form.company_id !== '' && form.title.trim() !== ''

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !ready) return

    setSending(true)
    setError('')
    onCreate({
      company_id: form.company_id,
      title: form.title.trim(),
      category: form.category,
      department: form.department.trim(),
      city: form.city.trim(),
      level: form.level,
      remote: form.remote,
      job_type: form.job_type,
      salary_min: amount(form.salary_min),
      salary_max: amount(form.salary_max),
      no_experience: form.no_experience,
      closes_at: form.closes_at,
      apply_url: form.apply_url.trim(),
      description: form.description.trim(),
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
        className="inline-flex items-center gap-1.5 rounded-xl border border-sky/70 bg-surface px-3 py-2 text-sm font-medium text-ink hover:border-brand hover:bg-mist disabled:opacity-50"
        disabled={companies.length === 0}
        title={
          companies.length === 0 ? t('admin.offers.approveFirst') : undefined
        }
        type="button"
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden className="size-4" />
        {t('admin.offers.publish')}
      </button>
    )
  }

  const field =
    'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink outline-none focus:border-brand'

  return (
    <form
      className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]"
      onSubmit={submit}
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <select className={field} required {...choice('company_id')}>
          <option value="">{t('admin.offers.company')}</option>
          {companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.name}
            </option>
          ))}
        </select>
        <input
          autoFocus
          className={field}
          placeholder={t('panel.form.title')}
          required
          {...text('title')}
        />

        <select className={field} {...choice('category')}>
          {CATEGORIES.map((category) => (
            <option key={category.slug} value={category.slug}>
              {rubroLabel(category.slug, category.label, t)}
            </option>
          ))}
        </select>
        <select className={field} {...choice('job_type')}>
          {JOB_TYPES.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.label)}
            </option>
          ))}
        </select>

        <input
          className={field}
          placeholder={t('panel.form.department')}
          {...text('department')}
        />
        <input
          className={field}
          placeholder={t('panel.form.city')}
          {...text('city')}
        />

        <select className={field} {...choice('level')}>
          <option value="">{t('panel.level.none')}</option>
          {LEVELS.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.label)}
            </option>
          ))}
        </select>
        <select className={field} {...choice('remote')}>
          {REMOTES.map((option) => (
            <option key={option.value} value={option.value}>
              {t(option.label)}
            </option>
          ))}
        </select>

        <input
          className={field}
          inputMode="numeric"
          placeholder={t('panel.form.salaryMin')}
          {...text('salary_min')}
        />
        <input
          className={field}
          inputMode="numeric"
          placeholder={t('panel.form.salaryMax')}
          {...text('salary_max')}
        />

        <label className="flex items-center gap-2 text-xs text-soft">
          <input
            checked={form.no_experience}
            className="size-4 accent-[var(--color-brand)]"
            type="checkbox"
            onChange={(event) => set('no_experience', event.target.checked)}
          />
          {t('panel.form.noExperience')}
        </label>
        <label className="flex items-center gap-2 text-xs text-muted">
          {t('panel.form.closes')}
          <input className={field} type="date" {...text('closes_at')} />
        </label>

        <input
          className={`${field} sm:col-span-2`}
          placeholder={t('panel.form.applyUrl')}
          {...text('apply_url')}
        />
        <textarea
          className={`${field} sm:col-span-2 resize-y`}
          placeholder={t('panel.form.description')}
          rows={4}
          {...text('description')}
        />
      </div>

      {error ? <p className="mt-2.5 text-xs text-red-600">{error}</p> : null}

      <div className="mt-3 flex items-center gap-2">
        <button
          className="rounded-lg bg-panel px-3 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60"
          disabled={sending || !ready}
          type="submit"
        >
          {t('admin.offers.create')}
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
          {t('admin.offers.draftHint')}
        </span>
      </div>
    </form>
  )
}
