import { Check, Info } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import type { SectionProgress } from '../../lib/selfTest.ts'

/** El aviso que va antes de empezar y de nuevo en el resultado. */
export function Notice() {
  const t = useT()
  return (
    <div className="flex gap-2.5 rounded-xl bg-mist px-3.5 py-3">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
      <p className="text-xs leading-relaxed text-soft">
        <strong className="font-semibold text-ink">
          {t('selftest.notice.strong')}
        </strong>{' '}
        {t('selftest.notice.body')}
      </p>
    </div>
  )
}

export function Card({
  children,
  label,
}: {
  children: React.ReactNode
  label?: string
}) {
  return (
    <section
      aria-label={label}
      className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      {children}
    </section>
  )
}

/** Una barra de avance con nombre para el lector de pantalla. */
export function ProgressBar({
  value,
  max,
  label,
  valueText,
}: {
  value: number
  max: number
  label: string
  valueText: string
}) {
  const percent = max === 0 ? 0 : Math.round((value / max) * 100)
  return (
    <div
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={0}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className="h-1.5 overflow-hidden rounded-full bg-mist"
      role="progressbar"
    >
      <div
        className="h-full rounded-full bg-brand transition-[width]"
        style={{ width: `${percent}%` }}
      />
    </div>
  )
}

/** El estado de una sección en una palabra: sin empezar, en curso o completa.
 * La completa lleva tilde, para que no dependa solo del color. */
export function SectionStatus({ progress }: { progress: SectionProgress }) {
  const t = useT()
  if (progress.state === 'complete') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-ink">
        <Check aria-hidden className="size-3.5 text-brand" />
        {t('selftest.section.status.complete')}
      </span>
    )
  }
  if (progress.state === 'partial') {
    return (
      <span className="text-xs font-medium text-ink tabular-nums">
        {t('selftest.section.status.partial', {
          n: progress.answered,
          total: progress.total,
        })}
      </span>
    )
  }
  return (
    <span className="text-xs text-muted">
      {t('selftest.section.status.empty')}
    </span>
  )
}
