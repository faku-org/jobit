import { m } from 'motion/react'
import { useT } from '../../hooks/useLocale.ts'
import { ArrowRight } from '../../lib/icons.tsx'
import { press } from '../../lib/motion.ts'
import { EtherCompanion } from '../ether/EtherCompanion.tsx'

interface OnboardingReminderProps {
  /** Abre el onboarding desde el primer paso. */
  onStart: () => void
  /** «Ahora no»: lo pospone sin marcar el onboarding como hecho. */
  onSnooze: () => void
}

/**
 * El recordatorio de Ether en el tablero. No tapa la app ni abre el
 * onboarding: aparece cuando ya hubo algo de uso (o una acción concreta como
 * guardar una oferta), cuenta los beneficios y deja decidir. Es parte de la
 * capa perezosa del onboarding para no meter el orbe en el bundle inicial.
 */
export function OnboardingReminder({
  onStart,
  onSnooze,
}: OnboardingReminderProps) {
  const t = useT()

  return (
    <m.section
      aria-label={t('onboarding.reminder.label')}
      className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-hairline)]"
      data-onboarding-reminder
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-start gap-3">
        <EtherCompanion
          className="mt-0.5 shrink-0"
          facing="right"
          mood="greet"
          size={52}
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            {t('onboarding.reminder.title')}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-soft">
            {t('onboarding.reminder.body')}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <m.button
              className="inline-flex items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-semibold text-onpanel shadow-[var(--shadow-panel)] transition-opacity hover:opacity-90"
              type="button"
              whileTap={press}
              onClick={onStart}
            >
              {t('onboarding.reminder.start')}
              <ArrowRight aria-hidden className="size-3.5" />
            </m.button>
            <button
              className="rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
              type="button"
              onClick={onSnooze}
            >
              {t('onboarding.reminder.later')}
            </button>
          </div>
        </div>
      </div>
    </m.section>
  )
}
