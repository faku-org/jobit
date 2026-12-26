import {
  Loader2,
  MessageCircleQuestion,
  SendHorizontal,
} from '../../lib/icons.tsx'
import { useEffect, useState } from 'react'
import {
  type FaqAnswer,
  type FaqInfo,
  askFaq,
  getFaqInfo,
} from '../../lib/faq.ts'
import { isValidAiKey } from '../../lib/byok.ts'
import { useAiKey } from '../../hooks/useAiKey.ts'
import { useT } from '../../hooks/useLocale.ts'
import type { Job } from '../../lib/types.ts'

/** Solo las ofertas propias de JobIt tienen asistente: el id es el de la oferta. */
const OWN_SOURCE = 'jobit'
const TEXT_PROVIDER = 'anthropic'
const OWN_PROVIDER = 'Anthropic'

/**
 * Preguntas sobre una oferta. Sin clave propia usa el proveedor de la empresa
 * cuando lo tiene; con la clave de Anthropic guardada en este navegador, esa
 * clave reemplaza a la de JobIt para esa pregunta y no se guarda ni se registra
 * en el servidor. Antes de la primera pregunta se avisa qué tercero procesa y
 * se pide aceptarlo. La pregunta no se guarda en el navegador.
 */
export function OfferFaq({ job }: { job: Job }) {
  const t = useT()
  const own = job.source === OWN_SOURCE
  const ownKey = useAiKey(TEXT_PROVIDER)
  const [info, setInfo] = useState<FaqInfo | null>(null)
  const [accepted, setAccepted] = useState(false)
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [answer, setAnswer] = useState<FaqAnswer | null>(null)

  useEffect(() => {
    setInfo(null)
    setAccepted(false)
    setQuestion('')
    setAnswer(null)
    setError('')
    if (!own) return

    const controller = new AbortController()
    void getFaqInfo(job.id, controller.signal).then((next) => {
      if (!controller.signal.aborted) setInfo(next)
    })
    return () => controller.abort()
  }, [job.id, own])

  const usingOwn = ownKey !== '' && isValidAiKey(ownKey)
  if (!own || !info || (!info.available && !usingOwn)) return null

  const clean = question.trim()
  const ready =
    accepted &&
    !busy &&
    clean.length >= info.min_question &&
    clean.length <= info.max_question
  const provider =
    (usingOwn ? (info.own?.provider ?? OWN_PROVIDER) : info.provider) ??
    t('ai.providerFallback')
  const model = usingOwn ? (info.own?.model ?? null) : info.model
  const who = model ? `${provider} (${model})` : provider

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!ready) return
    setBusy(true)
    setError('')
    setAnswer(null)
    askFaq(job.id, clean, usingOwn ? { key: ownKey } : undefined)
      .then(setAnswer)
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : t('ai.faq.failed')),
      )
      .finally(() => setBusy(false))
  }

  return (
    <section>
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <MessageCircleQuestion aria-hidden className="size-3.5" />
        {t('ai.faq.title', { company: info.company })}
      </h3>

      <form
        className="mt-2 rounded-xl border border-sky/50 bg-surface px-3 py-2.5"
        onSubmit={submit}
      >
        <p className="text-xs leading-snug text-muted">
          {t('ai.faq.intro', { company: info.company, who })}
        </p>
        {usingOwn ? (
          <p className="mt-1 text-xs leading-snug text-muted">
            {t('ai.faq.ownKey', { provider })}
          </p>
        ) : null}

        <label className="mt-2 flex items-start gap-2 text-xs text-soft">
          <input
            checked={accepted}
            className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]"
            type="checkbox"
            onChange={(event) => setAccepted(event.target.checked)}
          />
          {t('ai.faq.accept', {
            provider: usingOwn
              ? provider
              : (info.provider ?? t('ai.thirdPartyFallback')),
          })}
        </label>

        <div className="mt-2 flex items-center gap-2">
          <input
            className="min-w-0 flex-1 rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink focus:border-brand disabled:opacity-60"
            disabled={!accepted}
            maxLength={info.max_question}
            placeholder={t('ai.faq.placeholder')}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button
            aria-label={t('ai.faq.send')}
            className="inline-flex size-9 pointer-coarse:size-11 shrink-0 items-center justify-center rounded-lg bg-panel text-onpanel disabled:opacity-60"
            disabled={!ready}
            type="submit"
          >
            {busy ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : (
              <SendHorizontal aria-hidden className="size-4" />
            )}
          </button>
        </div>

        {error ? <p className="mt-2 text-xs text-danger">{error}</p> : null}

        {answer ? (
          <div
            aria-live="polite"
            className="mt-2.5 border-t border-sky/40 pt-2.5"
          >
            <p className="text-sm whitespace-pre-wrap text-ink">
              {answer.answer}
            </p>
            {answer.sources.length > 0 ? (
              <p className="mt-1.5 text-xs text-muted">
                {t('ai.faq.sources', {
                  sources: answer.sources
                    .map((source) => source.title)
                    .join(' · '),
                })}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-muted">
              {t('ai.faq.credit', {
                who: answer.model
                  ? `${answer.provider} (${answer.model})`
                  : answer.provider,
              })}
            </p>
          </div>
        ) : null}
      </form>
    </section>
  )
}
