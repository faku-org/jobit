import { Loader2, Send } from '../../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import {
  applyToOffer,
  LocalCopyError,
  saveLocalCopy,
} from '../../lib/postulaciones.ts'
import {
  type Answers,
  MAX_TEXT_ANSWER,
  type Question,
  missingAnswers,
  unmetRequirements,
} from '../../lib/questions.ts'
import { fieldClass } from '../../lib/styles.ts'

/** Lo mismo que acepta la API en el mensaje. */
const MAX_MESSAGE = 1000

const choiceClass = (selected: boolean) =>
  `rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
    selected
      ? 'border-brand bg-brand/15 text-ink'
      : 'border-sky/60 text-soft hover:border-brand hover:text-ink'
  }`

/**
 * El formulario de postulación de una oferta con preguntas. Solo se muestra con
 * sesión: sin cuenta, la ficha dice que hace falta y deja el aviso original a
 * un clic. Lo que se escribe viaja una sola vez al servidor, que lo guarda
 * cifrado. Después de enviar, se ofrece guardar una copia local cifrada con
 * una frase propia (nunca la contraseña de la cuenta, que la app no conserva):
 * si no se acepta, en el navegador no queda nada.
 */
export function ApplyQuestions({
  offerId,
  questions,
}: {
  offerId: string
  questions: Question[]
}) {
  const t = useT()
  const [answers, setAnswers] = useState<Answers>({})
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState<{
    applicationId: string
    answers: Answers
    message: string
  } | null>(null)
  const [passphrase, setPassphrase] = useState('')
  const [localSaved, setLocalSaved] = useState(false)
  const [localSkipped, setLocalSkipped] = useState(false)
  const [localError, setLocalError] = useState('')

  const missing = missingAnswers(questions, answers)
  const unmet = unmetRequirements(questions, answers)

  const answer = (id: string, value: string) =>
    setAnswers((current) => ({ ...current, [id]: value }))

  const submit = async () => {
    if (missing.length > 0 || status !== 'idle') return
    setStatus('sending')
    setError('')
    const cleanAnswers = Object.fromEntries(
      Object.entries(answers).filter(([, value]) => value.trim() !== ''),
    )
    const sent = await applyToOffer(offerId, {
      answers: cleanAnswers,
      message,
    })
    if (sent.ok) {
      setSubmitted({
        applicationId: sent.value.id,
        answers: cleanAnswers,
        message,
      })
      setAnswers({})
      setMessage('')
      setStatus('sent')
    } else {
      setError(sent.error)
      setStatus('idle')
    }
  }

  const saveLocal = async () => {
    if (!submitted) return
    setLocalError('')
    try {
      await saveLocalCopy(passphrase, {
        offer_id: offerId,
        application_id: submitted.applicationId,
        offer_title: null,
        questions,
        answers: submitted.answers,
        message: submitted.message,
        saved_on: new Date().toISOString().slice(0, 10),
      })
      setLocalSaved(true)
      setPassphrase('')
    } catch (cause) {
      setLocalError(
        cause instanceof LocalCopyError && cause.kind === 'unavailable'
          ? t('apply.localUnavailable')
          : t('apply.localWrong'),
      )
    }
  }

  if (status === 'sent') {
    return (
      <div className="space-y-3 border-t border-sky/50 pt-3">
        <p className="text-sm text-ink" role="status">
          {t('apply.sent')}{' '}
          <a
            className="font-medium text-link underline underline-offset-2"
            href="/?view=postulaciones"
          >
            {t('apply.mine')}
          </a>
        </p>

        {localSaved ? (
          <p className="text-xs text-soft" role="status">
            {t('apply.localSaved')}
          </p>
        ) : localSkipped ? null : (
          <form
            className="space-y-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (!passphrase) {
                setLocalError(t('apply.localPassphraseRequired'))
                event.currentTarget
                  .querySelector<HTMLInputElement>('input')
                  ?.focus()
                return
              }
              void saveLocal()
            }}
          >
            <h4 className="text-xs font-semibold text-muted">
              {t('apply.localTitle')}
            </h4>
            <p className="text-xs text-soft">{t('apply.localHint')}</p>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">
                {t('apply.localPassphrase')}
              </span>
              <input
                autoComplete="off"
                aria-invalid={localError ? true : undefined}
                className={`${fieldClass} px-3 py-2`}
                type="password"
                value={passphrase}
                onChange={(event) => {
                  setPassphrase(event.target.value)
                  if (localError) setLocalError('')
                }}
              />
            </label>
            {localError ? (
              <p className="text-xs text-danger" role="alert">
                {localError}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand focus:ring-4 focus:ring-brand/25"
                type="submit"
              >
                {t('apply.localSave')}
              </button>
              <button
                className="inline-flex min-h-10 items-center rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-mist"
                type="button"
                onClick={() => setLocalSkipped(true)}
              >
                {t('apply.localSkip')}
              </button>
            </div>
          </form>
        )}
      </div>
    )
  }

  return (
    <form
      className="space-y-3 border-t border-sky/50 pt-3"
      onSubmit={(event) => {
        event.preventDefault()
        if (status === 'sending') return
        if (missing.length > 0) {
          const firstId = missing[0]
          const field = event.currentTarget.querySelector<HTMLElement>(
            `[data-question="${firstId}"] input, [data-question="${firstId}"] button, [data-question="${firstId}"] textarea`,
          )
          field?.focus()
          return
        }
        void submit()
      }}
    >
      <h4 className="text-xs font-semibold text-muted">{t('apply.title')}</h4>

      {questions.map((question) => {
        const value = answers[question.id] ?? ''
        const labelId = `apply-${question.id}`
        return (
          <fieldset
            key={question.id}
            className="space-y-1.5"
            data-question={question.id}
          >
            <legend className="text-sm font-medium text-ink" id={labelId}>
              {question.label}
              {question.required ? ' *' : ''}
            </legend>

            {question.type === 'text' ? (
              <input
                aria-labelledby={labelId}
                className={`${fieldClass} px-3 py-2`}
                maxLength={MAX_TEXT_ANSWER}
                type="text"
                value={value}
                onChange={(event) => answer(question.id, event.target.value)}
              />
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {(question.type === 'yes_no'
                  ? [
                      { value: 'yes', label: t('apply.yes') },
                      { value: 'no', label: t('apply.no') },
                    ]
                  : question.options.map((option) => ({
                      value: option,
                      label: option,
                    }))
                ).map((choice) => (
                  <button
                    key={choice.value}
                    aria-pressed={value === choice.value}
                    className={choiceClass(value === choice.value)}
                    type="button"
                    onClick={() =>
                      answer(
                        question.id,
                        value === choice.value ? '' : choice.value,
                      )
                    }
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        )
      })}

      <label className="block space-y-1.5">
        <span className="text-sm font-medium text-ink">
          {t('apply.message')}
        </span>
        <textarea
          className={`${fieldClass} min-h-20 resize-y px-3 py-2`}
          maxLength={MAX_MESSAGE}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <span className="block text-xs text-muted">
          {t('apply.messageHint', { max: MAX_MESSAGE })}
        </span>
      </label>

      {unmet.length > 0 ? (
        <p className="text-xs text-soft" role="status">
          {t('apply.unmet')}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <button
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand focus:ring-4 focus:ring-brand/25 disabled:opacity-50"
        disabled={status === 'sending'}
        type="submit"
      >
        {status === 'sending' ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
        ) : (
          <Send aria-hidden className="size-3.5" />
        )}
        {status === 'sending' ? t('apply.sending') : t('apply.send')}
      </button>
      {missing.length > 0 ? (
        <p className="text-xs text-muted">{t('apply.missing')}</p>
      ) : null}
    </form>
  )
}
