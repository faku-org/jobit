import { ListChecks, Loader2, Plus, Trash2, X } from '../lib/icons.tsx'
import { useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import {
  MAX_OPTIONS,
  MAX_QUESTIONS,
  QUESTION_TYPES,
  type Question,
  type QuestionType,
  TYPE_LABEL,
  blankQuestion,
  cleaned,
  retype,
} from '../lib/questions.ts'
import { getQuestions, saveQuestions } from './api.ts'

const field =
  'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink focus:border-brand'

/**
 * El editor de preguntas y requisitos de una oferta. Controlado: quien lo monta
 * guarda la lista. Un requisito descartable es una pregunta con una respuesta
 * que descarta; quien se postula lo ve antes de empezar.
 */
export function OfferQuestions({
  value,
  onChange,
}: {
  value: Question[]
  onChange: (next: Question[]) => void
}) {
  const t = useT()
  const patch = (id: string, change: Partial<Question>) =>
    onChange(
      value.map((question) =>
        question.id === id ? { ...question, ...change } : question,
      ),
    )

  const setOption = (question: Question, index: number, text: string) =>
    patch(question.id, {
      options: question.options.map((option, at) =>
        at === index ? text : option,
      ),
      /** Si se renombra una opción que descartaba, el descarte la sigue. */
      discard_on: question.discard_on.map((entry) =>
        entry === question.options[index] ? text : entry,
      ),
    })

  const toggleDiscard = (question: Question, option: string) =>
    patch(question.id, {
      discard_on: question.discard_on.includes(option)
        ? question.discard_on.filter((entry) => entry !== option)
        : [...question.discard_on, option],
    })

  return (
    <fieldset className="grid gap-2.5 sm:col-span-2">
      <legend className="mb-1 flex items-center gap-1.5 text-xs font-medium text-ink">
        <ListChecks aria-hidden className="size-3.5" />
        {t('panel.q.title')}
      </legend>
      <p className="text-xs text-muted">{t('panel.q.intro')}</p>

      {value.map((question, index) => (
        <div
          key={question.id}
          className="grid gap-2 rounded-lg border border-sky/60 bg-surface p-3"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs tabular-nums text-faint">{index + 1}</span>
            <select
              aria-label={t('panel.q.typeLabel')}
              className={`${field} max-w-40`}
              value={question.type}
              onChange={(event) =>
                onChange(
                  value.map((current) =>
                    current.id === question.id
                      ? retype(current, event.target.value as QuestionType)
                      : current,
                  ),
                )
              }
            >
              {QUESTION_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(TYPE_LABEL[type])}
                </option>
              ))}
            </select>
            <button
              aria-label={t('panel.q.removeQuestion')}
              className="ml-auto rounded-lg p-1.5 text-muted hover:bg-danger/10 hover:text-danger"
              type="button"
              onClick={() =>
                onChange(value.filter((current) => current.id !== question.id))
              }
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </div>

          <input
            aria-label={t('panel.q.questionPlaceholder')}
            className={field}
            maxLength={200}
            placeholder={t('panel.q.questionPlaceholder')}
            value={question.label}
            onChange={(event) =>
              patch(question.id, { label: event.target.value })
            }
          />

          {question.type === 'choice' ? (
            <div className="grid gap-1.5">
              {question.options.map((option, at) => (
                <div key={at} className="flex items-center gap-2">
                  <input
                    aria-label={t('panel.q.optionPlaceholder', { n: at + 1 })}
                    className={field}
                    maxLength={80}
                    placeholder={t('panel.q.optionPlaceholder', { n: at + 1 })}
                    value={option}
                    onChange={(event) =>
                      setOption(question, at, event.target.value)
                    }
                  />
                  <label className="flex shrink-0 items-center gap-1.5 text-xs text-soft">
                    <input
                      checked={question.discard_on.includes(option)}
                      className="size-4 accent-[var(--color-brand)]"
                      disabled={option.trim() === ''}
                      type="checkbox"
                      onChange={() => toggleDiscard(question, option)}
                    />
                    {t('panel.q.discards')}
                  </label>
                  <button
                    aria-label={t('panel.q.removeOption')}
                    className="rounded-lg p-1.5 text-muted hover:bg-mist disabled:opacity-40"
                    disabled={question.options.length <= 2}
                    type="button"
                    onClick={() =>
                      patch(question.id, {
                        options: question.options.filter(
                          (_, index) => index !== at,
                        ),
                        discard_on: question.discard_on.filter(
                          (entry) => entry !== option,
                        ),
                      })
                    }
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              ))}
              {question.options.length < MAX_OPTIONS ? (
                <button
                  className="inline-flex w-fit items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted hover:bg-mist"
                  type="button"
                  onClick={() =>
                    patch(question.id, { options: [...question.options, ''] })
                  }
                >
                  <Plus aria-hidden className="size-3.5" />
                  {t('panel.q.addOption')}
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {question.type === 'yes_no' ? (
              <label className="flex items-center gap-2 text-xs text-muted">
                {t('panel.q.discardIf')}
                <select
                  className={`${field} w-auto`}
                  value={question.discard_on[0] ?? ''}
                  onChange={(event) =>
                    patch(question.id, {
                      discard_on: event.target.value
                        ? [event.target.value]
                        : [],
                    })
                  }
                >
                  <option value="">{t('panel.q.nothing')}</option>
                  <option value="yes">{t('apply.yes')}</option>
                  <option value="no">{t('apply.no')}</option>
                </select>
              </label>
            ) : null}

            <label className="flex items-center gap-2 text-xs text-soft">
              <input
                checked={question.required || question.discard_on.length > 0}
                className="size-4 accent-[var(--color-brand)]"
                disabled={question.discard_on.length > 0}
                type="checkbox"
                onChange={(event) =>
                  patch(question.id, { required: event.target.checked })
                }
              />
              {t('questions.required')}
            </label>
          </div>
        </div>
      ))}

      {value.length < MAX_QUESTIONS ? (
        <button
          className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
          type="button"
          onClick={() => onChange([...value, blankQuestion(value)])}
        >
          <Plus aria-hidden className="size-3.5" />
          {t('panel.q.addQuestion')}
        </button>
      ) : null}
    </fieldset>
  )
}

/**
 * Las preguntas de una oferta que ya existe: las carga, deja editarlas y las
 * guarda aparte de la oferta.
 */
export function OfferQuestionsPanel({ offerId }: { offerId: string }) {
  const t = useT()
  const [questions, setQuestions] = useState<Question[] | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let alive = true
    getQuestions(offerId)
      .then((data) => alive && setQuestions(data.questions))
      .catch((cause: unknown) => {
        if (alive) {
          setQuestions([])
          setMessage(
            cause instanceof Error ? cause.message : t('panel.q.failed'),
          )
        }
      })
    return () => {
      alive = false
    }
  }, [offerId])

  if (questions === null) {
    return (
      <Loader2 aria-hidden className="mt-3 size-4 animate-spin text-faint" />
    )
  }

  const save = () => {
    setSaving(true)
    setMessage('')
    saveQuestions(offerId, cleaned(questions))
      .then((data) => {
        setQuestions(data.questions)
        setMessage(t('panel.q.saved'))
      })
      .catch((cause: unknown) =>
        setMessage(
          cause instanceof Error ? cause.message : t('panel.q.failed'),
        ),
      )
      .finally(() => setSaving(false))
  }

  return (
    <div className="mt-3 grid">
      <OfferQuestions value={questions} onChange={setQuestions} />
      <div className="mt-2.5 flex items-center gap-2">
        <button
          className="rounded-lg bg-panel px-3 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60"
          disabled={saving}
          type="button"
          onClick={save}
        >
          {t('panel.q.save')}
        </button>
        {message ? (
          <p aria-live="polite" className="text-xs text-muted">
            {message}
          </p>
        ) : null}
      </div>
    </div>
  )
}
