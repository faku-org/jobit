import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'

interface ExperienceFieldProps {
  value: number | null
  onChange: (value: number | null) => void
  tone?: 'panel' | 'surface'
}

/** Nobody counts past this, and the offers stop distinguishing well before. */
const MAX_YEARS = 20

const OPTIONS: number[] = [0, 1, 2, 3, 5, 8, 12, MAX_YEARS]

/** La etiqueta de una opción: "Ninguna", "1 año", "8 años", "20 o más". */
function yearsLabel(
  years: number,
  t: (key: MessageKey, params?: Record<string, number>) => string,
): string {
  if (years === 0) return t('experience.none')
  if (years === 1) return t('experience.one')
  if (years === MAX_YEARS) return t('experience.max', { n: years })
  return t('experience.years', { n: years })
}

/**
 * Years of experience as a row of chips instead of a number box. The offers
 * only ever ask for round numbers, and "0" has to be as easy to say as "3":
 * it is the answer that turns on the first-job offers.
 */
export function ExperienceField({
  value,
  onChange,
  tone = 'panel',
}: ExperienceFieldProps) {
  const t = useT()
  const muted = tone === 'panel' ? 'text-onpanel-muted' : 'text-muted'
  const active = tone === 'panel' ? 'bg-sky text-ink' : 'bg-panel text-onpanel'
  const idle =
    tone === 'panel'
      ? 'bg-onpanel-wash text-onpanel/75 hover:bg-onpanel/20 hover:text-onpanel'
      : 'bg-mist text-soft hover:bg-sky/50 hover:text-ink'

  return (
    <div>
      <p
        className={`text-[0.6875rem] font-semibold tracking-wide uppercase ${muted}`}
      >
        {t('experience.title')}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {OPTIONS.map((option) => (
          <button
            key={option}
            aria-pressed={value === option}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              value === option ? active : idle
            }`}
            type="button"
            onClick={() => onChange(value === option ? null : option)}
          >
            {yearsLabel(option, t)}
          </button>
        ))}
      </div>
    </div>
  )
}
