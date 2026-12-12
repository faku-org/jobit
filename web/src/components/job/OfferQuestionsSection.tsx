import { ListChecks } from 'lucide-react'
import { useT } from '../../hooks/useLocale.ts'
import { useSession } from '../../hooks/useSession.ts'
import {
  type Question,
  type QuestionType,
  requirementText,
} from '../../lib/questions.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { chipClass } from '../../lib/styles.ts'
import { ApplyQuestions } from './ApplyQuestions.tsx'

const TYPE_KEY: Record<QuestionType, MessageKey> = {
  yes_no: 'questions.yesNo',
  choice: 'questions.choice',
  text: 'questions.text',
}

/**
 * Lo que la empresa pregunta, a la vista antes de postularse y sin cuenta: así
 * se sabe de entrada si un requisito te cierra. Postularse desde acá sí pide
 * cuenta; buscar y abrir el aviso original no piden nada.
 */
export function OfferQuestionsSection({
  offerId,
  questions,
}: {
  offerId: string
  questions: Question[]
}) {
  const t = useT()
  const { user, ready } = useSession()
  if (questions.length === 0) return null

  return (
    <section>
      <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted uppercase">
        <ListChecks aria-hidden className="size-3.5 text-brand" />
        {t('questions.title')}
      </h3>
      <div className="mt-2 space-y-3 rounded-xl border border-sky/50 px-3 py-3">
        <p className="text-xs text-muted">{t('questions.lead')}</p>
        <ol className="space-y-3">
          {questions.map((question, index) => {
            const rule = requirementText(question, t)
            return (
              <li key={question.id} className="text-sm">
                <p className="font-medium text-ink">
                  <span className="mr-1.5 text-xs tabular-nums text-faint">
                    {index + 1}
                  </span>
                  {question.label}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className={`${chipClass} bg-mist text-soft`}>
                    {t(TYPE_KEY[question.type])}
                  </span>
                  {question.required ? (
                    <span className={`${chipClass} bg-brand/15 text-ink`}>
                      {t('questions.required')}
                    </span>
                  ) : null}
                </p>
                {question.type === 'choice' ? (
                  <p className="mt-1 text-xs text-soft">
                    {question.options.join(' · ')}
                  </p>
                ) : null}
                {rule ? (
                  <p className="mt-1 text-xs text-muted">{rule}</p>
                ) : null}
              </li>
            )
          })}
        </ol>
        {ready && !user ? (
          <p className="text-xs text-soft">
            {t('questions.account')}{' '}
            <a
              className="font-medium text-brand underline underline-offset-2"
              href="/?view=settings"
            >
              {t('apply.settings')}
            </a>
          </p>
        ) : null}
        {user ? (
          <ApplyQuestions offerId={offerId} questions={questions} />
        ) : null}
      </div>
    </section>
  )
}
