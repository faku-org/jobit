import { Inbox, Loader2, MessageCircle, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ConversationThread } from '../components/postulaciones/ConversationThread.tsx'
import { type Translate, useT } from '../hooks/useLocale.ts'
import { type Question, activeFilter, answerLabel } from '../lib/questions.ts'
import {
  type OfferApplication,
  applicationConversationAction,
  discardApplications,
  fetchApplicationConversation,
  listApplications,
  sendApplicationConversationMessage,
} from './api.ts'

const field =
  'rounded-lg border border-sky/70 bg-mist px-2.5 py-1.5 text-xs text-ink outline-none focus:border-brand'

/** Las opciones de filtro de una pregunta; el texto libre no se filtra. */
const filterOptions = (question: Question, t: Translate): [string, string][] =>
  question.type === 'yes_no'
    ? [
        ['yes', t('apply.yes')],
        ['no', t('apply.no')],
      ]
    : question.type === 'choice'
      ? question.options.map((option) => [option, option])
      : []

/**
 * Las postulaciones de una oferta: respuestas, requisitos que no cumplen
 * marcados, filtro por respuesta y descarte en bloque. Descartar borra del
 * servidor y le avisa a la persona; por eso pide confirmar una segunda vez.
 */
export function OfferApplications({ offerId }: { offerId: string }) {
  const t = useT()
  const [openConversation, setOpenConversation] = useState<string | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [items, setItems] = useState<OfferApplication[]>([])
  const [filter, setFilter] = useState<Record<string, string>>({})
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState<'picked' | 'unmet' | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(
    (next: Record<string, string>) =>
      listApplications(offerId, activeFilter(next))
        .then((data) => {
          setQuestions(data.questions)
          setItems(data.applications)
          setPicked(
            (current) =>
              new Set(
                data.applications
                  .map((entry) => entry.id)
                  .filter((id) => current.has(id)),
              ),
          )
          setError('')
        })
        .catch((cause: unknown) =>
          setError(
            cause instanceof Error ? cause.message : t('panel.apps.loadError'),
          ),
        )
        .finally(() => setLoading(false)),
    [offerId],
  )

  useEffect(() => {
    void load({})
  }, [load])

  const setAnswerFilter = (id: string, value: string) => {
    const next = { ...filter, [id]: value }
    setFilter(next)
    setConfirm(null)
    void load(next)
  }

  const toggle = (id: string) => {
    setConfirm(null)
    setPicked((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const run = (input: { ids?: string[]; unmet?: boolean }) => {
    setBusy(true)
    discardApplications(offerId, input)
      .then(() => {
        setConfirm(null)
        setPicked(new Set())
        return load(filter)
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error ? cause.message : t('panel.apps.discardError'),
        ),
      )
      .finally(() => setBusy(false))
  }

  const unmetCount = items.filter((entry) => entry.unmet.length > 0).length
  const byId = new Map(questions.map((question) => [question.id, question]))
  const filterable = questions.filter(
    (question) => filterOptions(question, t).length > 0,
  )

  if (loading) {
    return <p className="mt-3 text-xs text-muted">{t('panel.loading')}</p>
  }

  return (
    <section className="mt-3 grid gap-3 border-t border-sky/50 pt-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-ink">
        <Inbox aria-hidden className="size-3.5" />
        {t('panel.offers.applications')}
        <span className="tabular-nums text-faint">{items.length}</span>
      </p>
      <p className="text-xs text-muted">{t('panel.apps.intro')}</p>

      {filterable.length > 0 ? (
        <div className="flex flex-wrap items-end gap-2">
          {filterable.map((question) => (
            <label key={question.id} className="grid gap-1 text-xs text-muted">
              <span className="max-w-48 truncate">{question.label}</span>
              <select
                className={field}
                value={filter[question.id] ?? ''}
                onChange={(event) =>
                  setAnswerFilter(question.id, event.target.value)
                }
              >
                <option value="">{t('panel.apps.any')}</option>
                {filterOptions(question, t).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-sky/70 px-3 py-5 text-center text-xs text-muted">
          {Object.keys(activeFilter(filter)).length > 0
            ? t('panel.apps.emptyFilter')
            : t('panel.apps.empty')}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-50"
              disabled={busy || picked.size === 0}
              type="button"
              onBlur={() => setConfirm(null)}
              onClick={() =>
                confirm === 'picked'
                  ? run({ ids: [...picked] })
                  : setConfirm('picked')
              }
            >
              <Trash2 aria-hidden className="size-3.5" />
              {confirm === 'picked'
                ? t('panel.apps.discardPickedSure', { n: picked.size })
                : t('panel.apps.discardPicked', { n: picked.size })}
            </button>
            {unmetCount > 0 ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-50"
                disabled={busy}
                type="button"
                onBlur={() => setConfirm(null)}
                onClick={() =>
                  confirm === 'unmet'
                    ? run({ unmet: true })
                    : setConfirm('unmet')
                }
              >
                <Trash2 aria-hidden className="size-3.5" />
                {confirm === 'unmet'
                  ? t('panel.apps.discardUnmetSure')
                  : t('panel.apps.discardUnmet', { n: unmetCount })}
              </button>
            ) : null}
            {busy ? (
              <Loader2
                aria-hidden
                className="size-3.5 animate-spin text-faint"
              />
            ) : null}
          </div>

          <ul className="grid gap-2">
            {items.map((entry) => (
              <li
                key={entry.id}
                className="rounded-lg border border-sky/60 bg-surface p-3"
              >
                <label className="flex items-start gap-2.5">
                  <input
                    checked={picked.has(entry.id)}
                    className="mt-0.5 size-4 accent-[var(--color-brand)]"
                    type="checkbox"
                    onChange={() => toggle(entry.id)}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium text-ink">
                      {entry.applicant.display_name || entry.applicant.handle}
                      <span className="text-xs font-normal text-muted">
                        @{entry.applicant.handle} · {entry.created_on}
                      </span>
                      {entry.kept ? (
                        <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800">
                          {t('applications.kept')}
                        </span>
                      ) : null}
                    </span>

                    <dl className="mt-1.5 grid gap-1 text-xs">
                      {questions.map((question) => {
                        const failed = entry.unmet.includes(question.id)
                        return (
                          <div key={question.id} className="flex gap-2">
                            <dt className="max-w-[45%] shrink-0 text-muted">
                              {question.label}
                            </dt>
                            <dd
                              className={
                                failed ? 'font-medium text-red-600' : 'text-ink'
                              }
                            >
                              {answerLabel(
                                byId.get(question.id) ?? question,
                                entry.answers[question.id],
                              )}
                              {failed ? t('panel.apps.unmetSuffix') : ''}
                            </dd>
                          </div>
                        )
                      })}
                    </dl>

                    {entry.message ? (
                      <p className="mt-2 whitespace-pre-wrap rounded-md bg-mist px-2.5 py-2 text-xs text-ink">
                        {entry.message}
                      </p>
                    ) : null}
                  </span>
                </label>
                <div className="mt-2">
                  <button
                    aria-expanded={openConversation === entry.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
                    type="button"
                    onClick={() =>
                      setOpenConversation((current) =>
                        current === entry.id ? null : entry.id,
                      )
                    }
                  >
                    <MessageCircle aria-hidden className="size-3.5" />
                    {t('applications.conversation')}
                  </button>
                  {openConversation === entry.id ? (
                    <ConversationThread
                      client={{
                        load: () => fetchApplicationConversation(entry.id),
                        send: (body) =>
                          sendApplicationConversationMessage(entry.id, body),
                        act: (action) =>
                          applicationConversationAction(entry.id, action),
                      }}
                      side="company"
                    />
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
