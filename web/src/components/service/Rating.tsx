import { Star } from '../../lib/icons.tsx'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { htmlLang } from '../../lib/i18n.ts'

interface RatingProps {
  average: number
  count: number
  /** En la ficha el número manda; en la tarjeta alcanza con las estrellas. */
  size?: 'sm' | 'md'
}

const STARS = 5

const FORMATTERS = new Map<string, Intl.NumberFormat>()

const formatter = (locale: 'es' | 'en' | 'pt'): Intl.NumberFormat => {
  const cached = FORMATTERS.get(locale)
  if (cached) return cached
  const format = new Intl.NumberFormat(htmlLang(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })
  FORMATTERS.set(locale, format)
  return format
}

/**
 * La calificación como la ve quien busca: las estrellas llenas hasta el
 * promedio y cuántas opiniones hay detrás. Un servicio sin calificar lo dice
 * en palabras en vez de mostrar cinco estrellas vacías, que se leen como un
 * cero que nadie puso.
 */
export function Rating({ average, count, size = 'sm' }: RatingProps) {
  const locale = useLocale()
  const t = useT()
  const icon = size === 'md' ? 'size-4' : 'size-3.5'

  if (count === 0) {
    return <span className="text-xs text-muted">{t('svc.rating.none')}</span>
  }

  const number = formatter(locale)

  return (
    <span
      aria-label={t('svc.rating.summary', {
        average: number.format(average),
        max: STARS,
        count,
        opinions: t(
          count === 1 ? 'svc.rating.opinion.one' : 'svc.rating.opinion.other',
        ),
      })}
      className="inline-flex items-center gap-1"
    >
      <span aria-hidden className="inline-flex">
        {Array.from({ length: STARS }, (_, index) => (
          <Star
            key={index}
            className={`${icon} ${index < Math.round(average) ? 'fill-current text-brand' : 'text-sky'}`}
          />
        ))}
      </span>
      <span
        className={`${size === 'md' ? 'text-sm' : 'text-xs'} text-soft tabular-nums`}
      >
        {number.format(average)}
        <span className="text-muted"> ({count})</span>
      </span>
    </span>
  )
}
