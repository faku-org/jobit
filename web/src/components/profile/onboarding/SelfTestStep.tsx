import { Check, ClipboardCheck } from '../../../lib/icons.tsx'
import { useT } from '../../../hooks/useLocale.ts'
import { useTestDuration } from '../../../hooks/useTestDuration.ts'
import {
  ITEM_COUNT,
  SECTION_COUNT,
  completedSections,
  isComplete,
  readTest,
} from '../../../lib/selfTest.ts'
import { testTimeText } from '../../../lib/selfTestTime.ts'

interface SelfTestStepProps {
  /** Guarda el onboarding y abre el test. */
  onTakeTest: () => void
  /** Sigue con el onboarding sin el test. */
  onLater: () => void
}

/**
 * Paso opcional del onboarding que ofrece el test de autoconocimiento. Si el
 * test ya se hizo en este navegador, lo dice en vez de volver a ofrecerlo.
 */
export function SelfTestStep({ onTakeTest, onLater }: SelfTestStepProps) {
  const t = useT()
  const duration = useTestDuration()
  const { answers } = readTest()
  const done = isComplete(answers)
  const sectionsDone = completedSections(answers).length

  if (done) {
    return (
      <p className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-3 text-sm leading-relaxed text-onpanel/80">
        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
        {t('onboarding.test.done')}
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <p className="flex gap-2.5 text-sm leading-relaxed text-onpanel/80">
        <ClipboardCheck
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-sky"
        />
        <span>
          {t('onboarding.test.body', {
            count: ITEM_COUNT,
            sections: SECTION_COUNT,
            time: testTimeText(duration, t),
          })}
          {sectionsDone > 0
            ? ` ${t('onboarding.test.progress', {
                done: sectionsDone,
                total: SECTION_COUNT,
              })}`
            : ''}
        </span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sky/85 pointer-coarse:min-h-11"
          type="button"
          onClick={onTakeTest}
        >
          {sectionsDone > 0 ? t('selftest.resume') : t('onboarding.test.now')}
        </button>
        <button
          className="inline-flex items-center rounded-xl px-3 py-2 text-sm font-medium text-onpanel/70 transition-colors hover:bg-onpanel-wash hover:text-onpanel pointer-coarse:min-h-11"
          type="button"
          onClick={onLater}
        >
          {t('onboarding.test.later')}
        </button>
      </div>
    </div>
  )
}
