import { Bookmark, Building2, EyeOff, MapPin } from '../../lib/icons.tsx'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { formatLocation, formatSalary, relativeDate } from '../../lib/format.ts'
import { htmlLang } from '../../lib/i18n.ts'
import { iconButtonClass } from '../../lib/styles.ts'
import type { MapJob } from '../../lib/mapSearch.ts'

interface MapJobRowProps {
  job: MapJob
  selected: boolean
  saved: boolean
  applied: boolean
  distance: number | null
  onHover: (job: MapJob) => void
  onSelect: (job: MapJob) => void
  onOpen: (job: MapJob) => void
  onToggleSaved: (id: string) => void
  onToggleDismissed: (id: string) => void
}

/** Tarjeta compacta de la lista sincronizada del modo mapa. */
export function MapJobRow({
  job,
  selected,
  saved,
  applied,
  distance,
  onHover,
  onSelect,
  onOpen,
  onToggleSaved,
  onToggleDismissed,
}: MapJobRowProps) {
  const t = useT()
  const locale = useLocale()
  const salary = formatSalary(job.salary, locale)
  const where = job.place || formatLocation(job.city, job.department)
  const km =
    distance === null
      ? null
      : new Intl.NumberFormat(htmlLang(locale), {
          maximumFractionDigits: 1,
        }).format(distance)

  return (
    <article
      className={`rounded-2xl border p-4 transition-colors ${
        selected
          ? 'border-brand bg-mist/50 shadow-[var(--shadow-card)]'
          : 'border-sky/50 bg-surface hover:border-brand'
      }`}
      id={`map-job-${job.id}`}
      onMouseEnter={() => onHover(job)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-title leading-snug font-medium tracking-tight text-ink">
            <button
              className="text-left transition-colors hover:text-link max-md:min-h-10"
              type="button"
              onClick={() => {
                onSelect(job)
                onOpen(job)
              }}
            >
              {job.title}
            </button>
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-soft">
            {job.company ? (
              <span className="inline-flex items-center gap-1">
                <Building2 aria-hidden className="size-3.5 text-brand" />
                {job.company}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <MapPin aria-hidden className="size-3.5 text-brand" />
              {where}
            </span>
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            aria-label={t('map.center', { title: job.title })}
            aria-pressed={selected}
            className={`${iconButtonClass} ${
              selected
                ? 'border-panel bg-panel text-onpanel hover:text-onpanel'
                : ''
            }`}
            type="button"
            onClick={() => onSelect(job)}
          >
            <MapPin aria-hidden className="size-4" />
          </button>
          <button
            aria-label={saved ? t('card.unsave') : t('card.save')}
            aria-pressed={saved}
            className={`${iconButtonClass} ${
              saved
                ? 'border-panel bg-panel text-onpanel hover:text-onpanel'
                : ''
            }`}
            type="button"
            onClick={() => onToggleSaved(job.id)}
          >
            <Bookmark
              aria-hidden
              className={`size-4 ${saved ? 'fill-current' : ''}`}
            />
          </button>
          <button
            aria-label={t('card.dismiss')}
            className={iconButtonClass}
            type="button"
            onClick={() => onToggleDismissed(job.id)}
          >
            <EyeOff aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        {salary ? <span className="font-medium text-ink">{salary}</span> : null}
        {km ? (
          <span className="tabular-nums">{t('map.distance', { km })}</span>
        ) : null}
        <span>{relativeDate(job.date_posted, locale)}</span>
        {applied ? <span>{t('status.applied')}</span> : null}
      </div>
    </article>
  )
}
