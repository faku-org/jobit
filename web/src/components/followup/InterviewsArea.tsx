import {
  CalendarPlus,
  CalendarClock,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
  TriangleAlert,
  UserRound,
} from '../../lib/icons.tsx'
import { useId, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  type CalendarErrorKind,
  type CalendarProvider,
  type CalendarResult,
  configuredCalendarProviders,
  createCalendarEvent,
  disconnectCalendar,
  isCalendarTokenValid,
  loadCalendarToken,
  startCalendarConnect,
} from '../../lib/calendarConnect.ts'
import {
  type Interview,
  type InterviewDraft,
  type InterviewField,
  interviewIssues,
  MAX_CONTACT,
  MAX_LINK,
  MAX_PLACE,
} from '../../lib/followup.ts'
import { formatInterviewWhen } from '../../lib/format.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { allows, type Privacy } from '../../lib/privacy.ts'
import { fieldClass } from '../../lib/styles.ts'
import { ConfirmDelete } from './ConfirmDelete.tsx'

interface InterviewsAreaProps {
  applicationId: string
  interviews: Interview[]
  onSave: (draft: Omit<InterviewDraft, 'id'> & { id?: string }) => void
  onRemove: (id: string) => void
  /** Baja el .ics de esta entrevista. */
  onCalendar: (interview: Interview) => void
  /** Qué puede salir del navegador; sin `calendar` no hay conexión, solo .ics. */
  privacy?: Privacy
  /** Título y empresa de la postulación, para el asunto del evento creado. */
  title?: string
  company?: string | null
}

const PROVIDER_LABEL: Record<CalendarProvider, string> = {
  google: 'Google',
  microsoft: 'Outlook',
}

const PROVIDER_CONNECT_KEY: Record<CalendarProvider, MessageKey> = {
  google: 'followup.calendar.connectGoogle',
  microsoft: 'followup.calendar.connectOutlook',
}

const ERROR_KEY: Record<CalendarErrorKind, MessageKey> = {
  expired: 'followup.calendar.expired',
  forbidden: 'followup.calendar.forbidden',
  network: 'followup.calendar.network',
  error: 'followup.calendar.error',
}

const primaryClass =
  'rounded-xl bg-panel px-3.5 py-2 text-sm font-medium text-onpanel transition-colors hover:bg-brand focus:ring-4 focus:ring-brand/25 '

const quietClass =
  'rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-mist hover:text-ink'

const secondaryClass =
  'inline-flex items-center gap-1.5 rounded-xl border border-sky px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist'

const rowButtonClass =
  'inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink'

const FIELD_KEY: Record<InterviewField, MessageKey> = {
  date: 'followup.interview.field.date',
  time: 'followup.interview.field.time',
  link: 'followup.interview.field.link',
}

interface Values {
  date: string
  time: string
  place: string
  link: string
  contact: string
}

const emptyValues: Values = {
  date: '',
  time: '',
  place: '',
  link: '',
  contact: '',
}

function InterviewForm({
  existing,
  applicationId,
  onSave,
  onCancel,
}: {
  existing: Interview | null
  applicationId: string
  onSave: InterviewsAreaProps['onSave']
  onCancel: () => void
}) {
  const base = useId()
  const t = useT()
  const [values, setValues] = useState<Values>(
    existing
      ? {
          date: existing.date,
          time: existing.time,
          place: existing.place,
          link: existing.link,
          contact: existing.contact,
        }
      : emptyValues,
  )
  const [touched, setTouched] = useState<Set<InterviewField>>(new Set())
  const [submitted, setSubmitted] = useState(false)

  const fieldId = (name: keyof Values) => `${base}-${name}`
  const issues = interviewIssues(values)
  const shown = (field: InterviewField) => submitted || touched.has(field)

  const invalidShown = issues.invalid.filter(shown)
  const missingShown = issues.missing.filter(shown)
  const problems = [...missingShown, ...invalidShown]

  const touch = (field: InterviewField) =>
    setTouched((current) => new Set(current).add(field))

  const focusField = (field: InterviewField) =>
    document.getElementById(fieldId(field))?.focus()

  const set = (name: keyof Values) => (value: string) =>
    setValues((current) => ({ ...current, [name]: value }))

  const errorOf = (field: InterviewField): string | null => {
    if (!shown(field)) return null
    if (issues.missing.includes(field)) {
      return field === 'date'
        ? t('followup.interview.pickDate')
        : t('followup.interview.pickTime')
    }
    if (issues.invalid.includes(field)) {
      return field === 'link'
        ? t('followup.interview.invalidLink')
        : t('followup.interview.invalidValue')
    }
    return null
  }

  const fieldLabel = (field: InterviewField) => t(FIELD_KEY[field])
  const joinFields = (fields: InterviewField[]) =>
    fields.map(fieldLabel).join(` ${t('followup.interview.and')} `)

  const fieldClassFor = (field: InterviewField) =>
    `${fieldClass} mt-1 px-3 py-2 ${errorOf(field) ? 'border-danger' : ''}`

  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(true)
        const first = [...issues.missing, ...issues.invalid][0]
        if (first) {
          focusField(first)
          return
        }
        onSave({
          ...(existing ? { id: existing.id } : {}),
          applicationId,
          ...values,
        })
        onCancel()
      }}
    >
      <p className="text-sm font-medium text-ink">
        {existing
          ? t('followup.interview.editTitle')
          : t('followup.interview.newTitle')}
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label
            className="block text-xs font-medium text-soft"
            htmlFor={fieldId('date')}
          >
            {t('followup.interview.dateLabel')}
          </label>
          <input
            aria-describedby={`${fieldId('date')}-error`}
            aria-label={t('followup.interview.dateLabel')}
            aria-invalid={errorOf('date') ? true : undefined}
            className={fieldClassFor('date')}
            id={fieldId('date')}
            type="date"
            value={values.date}
            onBlur={() => touch('date')}
            onChange={(event) => set('date')(event.target.value)}
          />
          <p
            className="mt-1 min-h-4 text-caption text-danger"
            id={`${fieldId('date')}-error`}
          >
            {errorOf('date')}
          </p>
        </div>

        <div>
          <label
            className="block text-xs font-medium text-soft"
            htmlFor={fieldId('time')}
          >
            {t('followup.interview.timeLabel')}
          </label>
          <input
            aria-describedby={`${fieldId('time')}-error`}
            aria-label={t('followup.interview.timeLabel')}
            aria-invalid={errorOf('time') ? true : undefined}
            className={fieldClassFor('time')}
            id={fieldId('time')}
            type="time"
            value={values.time}
            onBlur={() => touch('time')}
            onChange={(event) => set('time')(event.target.value)}
          />
          <p
            className="mt-1 min-h-4 text-caption text-danger"
            id={`${fieldId('time')}-error`}
          >
            {errorOf('time')}
          </p>
        </div>
      </div>

      <div>
        <label
          className="block text-xs font-medium text-soft"
          htmlFor={fieldId('place')}
        >
          {t('followup.interview.placeLabel')}
        </label>
        <input
          aria-describedby={`${fieldId('place')}-help`}
          aria-label={t('followup.interview.placeLabel')}
          className={`${fieldClass} mt-1 px-3 py-2`}
          id={fieldId('place')}
          maxLength={MAX_PLACE}
          type="text"
          value={values.place}
          onChange={(event) => set('place')(event.target.value)}
        />
        <p
          className="mt-1 text-caption text-muted"
          id={`${fieldId('place')}-help`}
        >
          {t('followup.interview.placeHelp')}
        </p>
      </div>

      <div>
        <label
          className="block text-xs font-medium text-soft"
          htmlFor={fieldId('link')}
        >
          {t('followup.interview.linkLabel')}
        </label>
        <input
          aria-describedby={`${fieldId('link')}-help`}
          aria-invalid={errorOf('link') ? true : undefined}
          autoComplete="off"
          className={fieldClassFor('link')}
          id={fieldId('link')}
          inputMode="url"
          maxLength={MAX_LINK}
          placeholder={t('followup.interview.linkPlaceholder')}
          type="url"
          value={values.link}
          onBlur={() => touch('link')}
          onChange={(event) => set('link')(event.target.value)}
        />
        <p
          className={`mt-1 text-caption ${errorOf('link') ? 'text-danger' : 'text-muted'}`}
          id={`${fieldId('link')}-help`}
        >
          {errorOf('link') ?? t('followup.interview.linkHelp')}
        </p>
      </div>

      <div>
        <label
          className="block text-xs font-medium text-soft"
          htmlFor={fieldId('contact')}
        >
          {t('followup.interview.contactLabel')}
        </label>
        <input
          aria-describedby={`${fieldId('contact')}-help`}
          aria-label={t('followup.interview.contactLabel')}
          className={`${fieldClass} mt-1 px-3 py-2`}
          id={fieldId('contact')}
          maxLength={MAX_CONTACT}
          type="text"
          value={values.contact}
          onChange={(event) => set('contact')(event.target.value)}
        />
        <p
          className="mt-1 text-caption text-muted"
          id={`${fieldId('contact')}-help`}
        >
          {t('followup.interview.contactHelp')}
        </p>
      </div>

      <div aria-live="polite" className="text-xs text-danger">
        {problems.length > 0 ? (
          <div className="flex gap-1.5">
            <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            <p>
              {[
                missingShown.length > 0
                  ? t('followup.interview.missing', {
                      fields: joinFields(missingShown),
                    })
                  : '',
                invalidShown.length > 0
                  ? t('followup.interview.invalid', {
                      fields: joinFields(invalidShown),
                    })
                  : '',
              ]
                .filter(Boolean)
                .join(' ')}{' '}
              {problems.map((field) => (
                <button
                  key={field}
                  className="underline underline-offset-2"
                  type="button"
                  onClick={() => focusField(field)}
                >
                  {t('followup.interview.goTo', { field: fieldLabel(field) })}
                </button>
              ))}
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex gap-2">
        <button className={primaryClass} type="submit">
          {t('followup.interview.save')}
        </button>
        <button className={quietClass} type="button" onClick={onCancel}>
          {t('confirm.cancel')}
        </button>
      </div>
    </form>
  )
}

function InterviewRow({
  interview,
  onEdit,
  onRemove,
  onCalendar,
  directLabel,
  onAddDirect,
}: {
  interview: Interview
  onEdit: () => void
  onRemove: (id: string) => void
  onCalendar: (interview: Interview) => void
  /** Etiqueta del botón de creación directa; sin token conectado no va. */
  directLabel?: string
  onAddDirect?: (interview: Interview) => Promise<CalendarResult>
}) {
  const t = useT()
  const locale = useLocale()
  const [asking, setAsking] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [calendarMsg, setCalendarMsg] = useState<MessageKey | null>(null)
  const [creating, setCreating] = useState(false)

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-1.5 text-sm font-medium text-ink first-letter:uppercase">
            <CalendarClock aria-hidden className="size-4 shrink-0 text-brand" />
            {formatInterviewWhen(interview.date, interview.time, locale)}
          </p>
          {interview.place ? (
            <p className="flex items-start gap-1.5 text-xs text-soft">
              <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span className="[overflow-wrap:anywhere]">
                {interview.place}
              </span>
            </p>
          ) : null}
          {interview.link ? (
            <p className="flex items-start gap-1.5 text-xs text-soft">
              <ExternalLink aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <a
                className="[overflow-wrap:anywhere] underline underline-offset-2 hover:text-brand"
                href={interview.link}
                rel="noopener noreferrer"
                target="_blank"
              >
                {t('followup.interview.joinCall')}
              </a>
            </p>
          ) : null}
          {interview.contact ? (
            <p className="flex items-start gap-1.5 text-xs text-soft">
              <UserRound aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span className="[overflow-wrap:anywhere]">
                {interview.contact}
              </span>
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 gap-1">
          <button
            aria-label={t('followup.interview.edit')}
            className={rowButtonClass}
            type="button"
            onClick={onEdit}
          >
            <Pencil aria-hidden className="size-4" />
          </button>
          <button
            aria-expanded={asking}
            aria-label={t('followup.interview.delete')}
            className={rowButtonClass}
            type="button"
            onClick={() => setAsking((current) => !current)}
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <button
          className={secondaryClass}
          type="button"
          onClick={() => {
            onCalendar(interview)
            setDownloaded(true)
            setTimeout(() => setDownloaded(false), 5000)
          }}
        >
          <CalendarPlus aria-hidden className="size-4" />
          {t('followup.interview.addCalendar')}
        </button>
        {directLabel && onAddDirect ? (
          <button
            className={secondaryClass}
            disabled={creating}
            type="button"
            onClick={async () => {
              setCreating(true)
              setCalendarMsg(null)
              const result = await onAddDirect(interview)
              setCreating(false)
              setCalendarMsg(
                result.ok
                  ? 'followup.calendar.created'
                  : ERROR_KEY[result.error],
              )
            }}
          >
            <CalendarPlus aria-hidden className="size-4" />
            {directLabel}
          </button>
        ) : null}
        <p aria-live="polite" className="text-caption text-muted">
          {downloaded
            ? t('followup.interview.downloaded')
            : t('followup.interview.icsHelp')}
        </p>
        {calendarMsg ? (
          <p aria-live="polite" className="text-caption text-muted">
            {t(calendarMsg)}
          </p>
        ) : null}
      </div>

      {asking ? (
        <ConfirmDelete
          question={t('followup.interview.deleteQuestion')}
          onCancel={() => setAsking(false)}
          onConfirm={() => onRemove(interview.id)}
        />
      ) : null}
    </li>
  )
}

/** Fecha, hora, lugar o enlace y con quién; con botón para llevarla al
 * calendario. */
export function InterviewsArea({
  applicationId,
  interviews,
  onSave,
  onRemove,
  onCalendar,
  privacy,
  title = '',
  company = null,
}: InterviewsAreaProps) {
  const t = useT()
  /** `'new'`, el id de la que se edita o nada. */
  const [editing, setEditing] = useState<'new' | string | null>(null)
  /** Sube al conectar/desconectar/vencer: el token se lee de la sesión. */
  const [, setTokenTick] = useState(0)
  const [connectError, setConnectError] = useState<MessageKey | null>(null)
  const current =
    editing && editing !== 'new'
      ? (interviews.find((item) => item.id === editing) ?? null)
      : null

  const storedToken = loadCalendarToken()
  const validToken = isCalendarTokenValid(storedToken) ? storedToken : null
  const configured = configuredCalendarProviders()
  const calendarAllowed =
    privacy !== undefined &&
    allows(privacy, 'calendar') &&
    configured.length > 0

  const addDirect = async (interview: Interview): Promise<CalendarResult> => {
    if (!validToken) return { ok: false, error: 'expired' }
    const result = await createCalendarEvent(validToken, {
      interview,
      title,
      company,
    })
    if (!result.ok && result.error === 'expired') setTokenTick((n) => n + 1)
    return result
  }

  return (
    <div className="space-y-4">
      {editing ? (
        <InterviewForm
          key={editing}
          applicationId={applicationId}
          existing={current}
          onCancel={() => setEditing(null)}
          onSave={onSave}
        />
      ) : (
        <button
          className={secondaryClass}
          type="button"
          onClick={() => setEditing('new')}
        >
          <CalendarPlus aria-hidden className="size-4" />
          {t('followup.interview.add')}
        </button>
      )}

      {calendarAllowed ? (
        <div className="space-y-2">
          {validToken ? (
            <div className="flex flex-wrap items-center gap-2">
              <p aria-live="polite" className="text-xs text-muted">
                {t('followup.calendar.connected', {
                  provider: PROVIDER_LABEL[validToken.provider],
                })}
              </p>
              <button
                className={quietClass}
                type="button"
                onClick={async () => {
                  const logout = await disconnectCalendar()
                  setTokenTick((n) => n + 1)
                  if (logout) window.open(logout, '_blank', 'noopener')
                }}
              >
                {t('followup.calendar.disconnect')}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {configured.map((provider) => (
                <button
                  key={provider}
                  className={secondaryClass}
                  type="button"
                  onClick={async () => {
                    setConnectError(null)
                    try {
                      await startCalendarConnect(provider)
                    } catch {
                      setConnectError('followup.calendar.error')
                    }
                  }}
                >
                  <CalendarPlus aria-hidden className="size-4" />
                  {t(PROVIDER_CONNECT_KEY[provider])}
                </button>
              ))}
            </div>
          )}
          {connectError ? (
            <p aria-live="polite" className="text-xs text-danger">
              {t(connectError)}
            </p>
          ) : null}
        </div>
      ) : null}

      {interviews.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky px-4 py-5 text-center text-xs text-muted">
          {t('followup.interview.empty')}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {interviews.map((interview) => (
            <InterviewRow
              key={interview.id}
              directLabel={
                validToken && calendarAllowed
                  ? t('followup.calendar.addDirect', {
                      provider: PROVIDER_LABEL[validToken.provider],
                    })
                  : undefined
              }
              interview={interview}
              onAddDirect={
                validToken && calendarAllowed ? addDirect : undefined
              }
              onCalendar={onCalendar}
              onEdit={() => setEditing(interview.id)}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
