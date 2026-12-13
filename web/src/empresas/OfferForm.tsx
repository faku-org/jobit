import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { type Question, cleaned } from '../lib/questions.ts'
import { rubroLabel } from '../lib/rubros.ts'
import { useDraftForm } from '../lib/useDraft.ts'
import { AiDraftPanel } from './AiDraftPanel.tsx'
import { CATEGORIES, type Offer, type OfferInput } from './api.ts'
import { DescriptionField } from './DescriptionField.tsx'
import { OfferQuestions } from './OfferQuestions.tsx'

const LEVELS: { value: string; label: MessageKey }[] = [
  { value: '', label: 'panel.level.none' },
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
  requirements: '',
  no_experience: false,
}

/** Los campos de una oferta ya creada, como los muestra el formulario. */
const formOf = (offer: Offer): typeof EMPTY => ({
  title: offer.title,
  category: offer.category,
  department: offer.department,
  city: offer.city,
  level: offer.level,
  remote: offer.remote,
  job_type: offer.job_type,
  salary_min: offer.salary_min === null ? '' : String(offer.salary_min),
  salary_max: offer.salary_max === null ? '' : String(offer.salary_max),
  closes_at: offer.closes_at,
  apply_url: offer.apply_url,
  description: offer.description,
  requirements: offer.requirements,
  no_experience: offer.no_experience,
})

/** El formulario junta texto; la API pide números y nulos. */
const amount = (value: string): number | null => {
  const parsed = Number(value.replace(/\D/g, ''))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null
}

const field =
  'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink outline-none focus:border-brand'

interface Props {
  onSubmit: (input: OfferInput, questions: Question[]) => Promise<void>
  /** Con una oferta, el formulario la edita: arranca abierto y no toca su estado. */
  initial?: Offer
  onClose?: () => void
}

export function OfferForm({ onSubmit, initial, onClose }: Props) {
  const t = useT()
  const editing = initial !== undefined
  const [form, setForm] = useState(initial ? formOf(initial) : EMPTY)
  const [questions, setQuestions] = useState<Question[]>([])

  /** Borrador solo al crear: editar una oferta existente no se pisa con lo
   * que se escribió otra vez. Sin secretos en este formulario. */
  const offerDraft = useDraftForm(
    'empresa-oferta-nueva',
    {
      title: form.title,
      category: form.category,
      department: form.department,
      city: form.city,
      level: form.level,
      remote: form.remote,
      job_type: form.job_type,
      salary_min: form.salary_min,
      salary_max: form.salary_max,
      closes_at: form.closes_at,
      apply_url: form.apply_url,
      description: form.description,
      requirements: form.requirements,
    },
    (draft) => {
      setForm((current) => ({
        ...current,
        ...(draft.title !== undefined ? { title: draft.title } : {}),
        ...(draft.category !== undefined ? { category: draft.category } : {}),
        ...(draft.department !== undefined
          ? { department: draft.department }
          : {}),
        ...(draft.city !== undefined ? { city: draft.city } : {}),
        ...(draft.level !== undefined ? { level: draft.level } : {}),
        ...(draft.remote !== undefined ? { remote: draft.remote } : {}),
        ...(draft.job_type !== undefined ? { job_type: draft.job_type } : {}),
        ...(draft.salary_min !== undefined
          ? { salary_min: draft.salary_min }
          : {}),
        ...(draft.salary_max !== undefined
          ? { salary_max: draft.salary_max }
          : {}),
        ...(draft.closes_at !== undefined
          ? { closes_at: draft.closes_at }
          : {}),
        ...(draft.apply_url !== undefined
          ? { apply_url: draft.apply_url }
          : {}),
        ...(draft.description !== undefined
          ? { description: draft.description }
          : {}),
        ...(draft.requirements !== undefined
          ? { requirements: draft.requirements }
          : {}),
      }))
    },
    !editing,
  )
  const [open, setOpen] = useState(editing)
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

  const ready = form.title.trim() !== ''

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !ready) return

    setSending(true)
    setError('')
    onSubmit(
      {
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
        requirements: form.requirements.trim(),
        ...(editing ? {} : { status: 'draft' as const }),
      },
      cleaned(questions),
    )
      .then(() => {
        offerDraft.clear()
        if (editing) {
          onClose?.()
          return
        }
        setForm(EMPTY)
        setQuestions([])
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
        {t('panel.form.new')}
      </button>
    )
  }

  return (
    <form
      className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]"
      onSubmit={submit}
    >
      <div className="grid gap-2.5 sm:grid-cols-2">
        <input
          autoFocus
          className={`${field} sm:col-span-2`}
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
              {option.label}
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
          {LEVELS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select className={field} {...choice('remote')}>
          {REMOTES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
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
        <DescriptionField
          className={field}
          label={t('panel.form.description')}
          placeholder={t('panel.form.description')}
          rows={5}
          value={form.description}
          onChange={(value) => set('description', value)}
        />
        <DescriptionField
          className={field}
          label={t('panel.form.requirements')}
          placeholder={t('panel.form.requirementsHint')}
          rows={3}
          value={form.requirements}
          onChange={(value) => set('requirements', value)}
        />
        <AiDraftPanel
          description={form.description}
          fields={{
            title: form.title.trim(),
            category: form.category,
            department: form.department.trim(),
            city: form.city.trim(),
            level: form.level,
            remote: form.remote,
            job_type: form.job_type,
            no_experience: form.no_experience,
          }}
          onDescription={(value) => set('description', value)}
          onRequirements={(value) => set('requirements', value)}
        />
        {!editing ? (
          <OfferQuestions value={questions} onChange={setQuestions} />
        ) : null}
      </div>

      {error ? <p className="mt-2.5 text-xs text-red-600">{error}</p> : null}

      <div className="mt-3 flex items-center gap-2">
        <button
          className="rounded-lg bg-panel px-3 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60"
          disabled={sending || !ready}
          type="submit"
        >
          {editing ? t('panel.form.save') : t('panel.form.create')}
        </button>
        <button
          className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-mist"
          type="button"
          onClick={() => {
            setError('')
            if (editing) onClose?.()
            else setOpen(false)
          }}
        >
          {t('panel.cancel')}
        </button>
      </div>
    </form>
  )
}
