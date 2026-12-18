import { Plus } from '../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { rubroLabel } from '../lib/rubros.ts'
import { CATEGORIES, type Company, type OfferInput } from './api.ts'
import { FieldError, FormSummary, useFormCheck } from './FormCheck.tsx'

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

const LABELS: Record<string, MessageKey> = {
  'offer-company': 'filters.company',
  'offer-title': 'panel.form.title',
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
  const check = useFormCheck([
    { id: 'offer-company', value: form.company_id },
    { id: 'offer-title', value: form.title },
  ])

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

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !check.attempt()) return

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
        {t('admin.offers.publish')}
      </button>
    )
  }

  const field =
    'mt-1.5 w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink focus:border-brand aria-invalid:border-danger'
  const label = 'block text-xs font-medium text-soft'

  return (
    <form
      className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]"
      noValidate
      onSubmit={submit}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="offer-company">
            {t('filters.company')}
          </label>
          <select
            className={field}
            id="offer-company"
            {...choice('company_id')}
            {...check.bind('offer-company')}
          >
            <option value="">
              {companies.length === 0
                ? t('admin.offers.approveFirst')
                : t('admin.offers.company')}
            </option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          <FieldError id="offer-company" kind={check.kindOf('offer-company')} />
        </div>

        <div>
          <label className={label} htmlFor="offer-title">
            {t('panel.form.title')}
          </label>
          <input
            autoFocus
            className={field}
            id="offer-title"
            {...text('title')}
            {...check.bind('offer-title')}
          />
          <FieldError id="offer-title" kind={check.kindOf('offer-title')} />
        </div>

        <div>
          <label className={label} htmlFor="offer-category">
            {t('filters.category')}
          </label>
          <select className={field} id="offer-category" {...choice('category')}>
            {CATEGORIES.map((category) => (
              <option key={category.slug} value={category.slug}>
                {rubroLabel(category.slug, category.label, t)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="offer-job-type">
            {t('filters.jobType')}
          </label>
          <select className={field} id="offer-job-type" {...choice('job_type')}>
            {JOB_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={label} htmlFor="offer-department">
            {t('panel.form.department')}
          </label>
          <input
            className={field}
            id="offer-department"
            {...text('department')}
          />
        </div>
        <div>
          <label className={label} htmlFor="offer-city">
            {t('panel.form.city')}
          </label>
          <input className={field} id="offer-city" {...text('city')} />
        </div>

        <div>
          <label className={label} htmlFor="offer-level">
            {t('filters.level')}
          </label>
          <select className={field} id="offer-level" {...choice('level')}>
            <option value="">{t('panel.level.none')}</option>
            {LEVELS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="offer-remote">
            {t('filters.mode')}
          </label>
          <select className={field} id="offer-remote" {...choice('remote')}>
            {REMOTES.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={label} htmlFor="offer-salary-min">
            {t('panel.form.salaryMin')}
          </label>
          <input
            className={field}
            id="offer-salary-min"
            inputMode="numeric"
            {...text('salary_min')}
          />
        </div>
        <div>
          <label className={label} htmlFor="offer-salary-max">
            {t('panel.form.salaryMax')}
          </label>
          <input
            className={field}
            id="offer-salary-max"
            inputMode="numeric"
            {...text('salary_max')}
          />
        </div>

        <div>
          <label className={label} htmlFor="offer-closes">
            {t('panel.form.closes')}
          </label>
          <input
            className={field}
            id="offer-closes"
            type="date"
            {...text('closes_at')}
          />
        </div>
        <label className="mt-5 flex items-center gap-2 text-xs text-soft">
          <input
            checked={form.no_experience}
            className="size-4 accent-[var(--color-brand)]"
            type="checkbox"
            onChange={(event) => set('no_experience', event.target.checked)}
          />
          {t('panel.form.noExperience')}
        </label>

        <div className="sm:col-span-2">
          <label className={label} htmlFor="offer-apply-url">
            {t('panel.form.applyUrl')}
          </label>
          <input
            className={field}
            id="offer-apply-url"
            {...text('apply_url')}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={label} htmlFor="offer-description">
            {t('panel.form.description')}
          </label>
          <textarea
            className={`${field} resize-y`}
            id="offer-description"
            rows={4}
            {...text('description')}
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
          {t('admin.offers.create')}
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
          {t('admin.offers.draftHint')}
        </span>
      </div>
    </form>
  )
}
