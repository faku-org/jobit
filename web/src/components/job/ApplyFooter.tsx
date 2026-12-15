import {
  ArrowUpRight,
  CheckCheck,
  Clock3,
  Mail,
  MessageSquareText,
} from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'
import type { ApplyFlow } from '../../hooks/useApplyFlow.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { opensOn } from '../../lib/format.ts'
import { contactEmailSource, findContactEmail } from '../../lib/message.ts'
import { fadeUpTransition } from '../../lib/motion.ts'
import { chipClass } from '../../lib/styles.ts'
import type { Job } from '../../lib/types.ts'

interface ApplyFooterProps {
  job: Job
  isApplied: boolean
  /** La pregunta de "¿te postulaste?" y lo que cuenta salir a postular. */
  flow: ApplyFlow
  /** "Armar mensaje": abre la página de componer de la ficha. */
  onCompose: () => void
  /** Slot for whatever the host wants on the left of the row. */
  left?: ReactNode
  /**
   * Va dentro de la pastilla flotante de la ficha: los botones toman el radio
   * concéntrico (`float-pill-action`). Fuera de ella, rounded-xl de siempre.
   */
  inPill?: boolean
}

const answerClass =
  'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors'

/**
 * Opens the offer on the job board and, back in the tab, asks whether the
 * application was actually sent: only a yes puts it on the follow-up list.
 * Armar el mensaje no pasa acá: es otra página de la ficha, no algo que se
 * abre dentro del pie.
 */
export function ApplyFooter({
  job,
  isApplied,
  flow,
  onCompose,
  left,
  inPill = false,
}: ApplyFooterProps) {
  const t = useT()
  const locale = useLocale()
  const radius = inPill ? 'float-pill-action' : 'rounded-xl'
  const primaryClass = `inline-flex flex-1 shrink-0 items-center justify-center gap-1 ${radius} bg-panel px-3.5 py-2.5 max-md:min-h-11 text-sm font-medium text-onpanel transition-colors hover:bg-brand sm:flex-none sm:py-2 focus:ring-4 focus:ring-brand/25 focus:outline-none`
  /* La fuente dice que las inscripciones abren más adelante: no hay nada a
     qué postularse hoy, así que ni el enlace ni el mensaje se ofrecen. */
  const upcoming = opensOn(job.opens_at, locale)
  /* Con un correo de la empresa resoluble, "Postularme" abre el compositor
     adentro (sin salir a la fuente ni contar la salida todavía: eso pasa al
     enviar). Sin correo, el enlace externo de siempre. */
  const email = findContactEmail(job)
  const emailSource = email !== null ? contactEmailSource(job) : null
  const open = !isApplied && !upcoming
  const emailLine =
    email === null
      ? null
      : emailSource?.kind === 'offer'
        ? t('card.emailFromOffer', { email })
        : emailSource?.kind === 'site' &&
            emailSource.detail !== null &&
            emailSource.detail !== email.split('@')[1]
          ? t('card.emailFromSiteDomain', {
              detail: emailSource.detail,
              email,
            })
          : emailSource?.kind === 'site'
            ? t('card.emailFromSite', { email })
            : t('card.emailLine', { email })
  const questionCount = job.source_questions?.length ?? 0
  const questionsHint =
    questionCount === 1
      ? t('card.companyQuestionsOne')
      : questionCount > 1
        ? t('card.companyQuestionsMany', { count: questionCount })
        : null
  return (
    <div className="space-y-3">
      <AnimatePresence initial={false}>
        {flow.asking && !upcoming ? (
          <m.div
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            initial={{ opacity: 0, y: -4 }}
            transition={fadeUpTransition}
          >
            <div
              className={`flex flex-wrap items-center justify-between gap-2 ${radius} border border-brand/50 bg-mist px-3 py-2.5`}
            >
              <p className="text-xs text-soft">{t('card.asked')}</p>
              <div className="flex gap-1.5">
                <button
                  className={`${answerClass} bg-panel text-onpanel hover:bg-brand`}
                  type="button"
                  onClick={flow.confirm}
                >
                  {t('card.askedYes')}
                </button>
                <button
                  className={`${answerClass} text-muted hover:bg-sky/25 hover:text-ink`}
                  type="button"
                  onClick={flow.dismiss}
                >
                  {t('card.askedNo')}
                </button>
              </div>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>

      {open && emailLine !== null ? (
        <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-soft">
          <Mail aria-hidden className="size-3.5 shrink-0" />
          <span className="min-w-0 break-all">{emailLine}</span>
          {questionsHint !== null ? (
            <span className="text-muted">· {questionsHint}</span>
          ) : null}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {left ?? <span />}

        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          {isApplied ? (
            <span className={`${chipClass} bg-brand/15 text-ink`}>
              <CheckCheck aria-hidden className="size-3.5" />
              {t('card.tracking')}
            </span>
          ) : null}

          {upcoming ? (
            <span
              aria-disabled="true"
              className={`inline-flex flex-1 shrink-0 cursor-not-allowed items-center justify-center gap-1.5 ${radius} border border-sky/70 bg-surface px-3.5 py-2.5 text-sm font-medium text-muted sm:flex-none sm:py-2`}
            >
              <Clock3 aria-hidden className="size-4" />
              {upcoming}
            </span>
          ) : (
            <>
              {isApplied ? null : (
                <button
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 ${radius} border border-sky/70 bg-surface px-3.5 py-2.5 max-md:min-h-11 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-mist sm:py-2 focus:ring-4 focus:ring-brand/25 focus:outline-none`}
                  type="button"
                  onClick={onCompose}
                >
                  <MessageSquareText aria-hidden className="size-4" />
                  {t('card.compose')}
                </button>
              )}

              {open && email !== null ? (
                <m.button
                  className={primaryClass}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onCompose}
                >
                  {t('card.apply')}
                </m.button>
              ) : (
                <m.a
                  className={primaryClass}
                  href={job.apply_url}
                  rel="noreferrer noopener"
                  target="_blank"
                  whileTap={{ scale: 0.97 }}
                  onClick={flow.begin}
                >
                  {isApplied ? t('card.viewPost') : t('card.apply')}
                  <ArrowUpRight aria-hidden className="size-4" />
                </m.a>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
