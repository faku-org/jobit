import {
  Bookmark,
  Building2,
  Check,
  EyeOff,
  MapPin,
  Target,
  Undo2,
} from '../../lib/icons.tsx'
import { m } from 'motion/react'
import { fadeUpTransition, press } from '../../lib/motion.ts'
import type { Reason } from '../../lib/recommend.ts'
import { formatLocation } from '../../lib/format.ts'
import { jobShare } from '../../lib/share.ts'
import { chipClass, iconButtonClass } from '../../lib/styles.ts'
import type { Job } from '../../lib/types.ts'
import { useApplyFlow } from '../../hooks/useApplyFlow.ts'
import { useT } from '../../hooks/useLocale.ts'
import { ApplyFooter } from './ApplyFooter.tsx'
import { WorkedBadge } from './WorkedBadge.tsx'
import { FeaturedBadge } from '../service/FeaturedBadge.tsx'
import { JobChips, type TagActions } from './JobChips.tsx'
import { ShareMenu } from '../ui/ShareMenu.tsx'

interface JobCardProps {
  job: Job
  isSaved: boolean
  isDismissed: boolean
  /** Matches the saved preferences, so it gets pulled forward visually. */
  isMatch: boolean
  isApplied: boolean
  /** La empresa es una que la persona cargó como suya; solo una marca. */
  worked?: boolean
  /** Por qué la oferta le sirve a esta persona: una o dos razones, no más. */
  reasons?: Reason[]
  /** What the chips of this card can do to the list. */
  tagActions: TagActions
  onOpen: (job: Job) => void
  /** "Armar mensaje": abre la ficha directo en la página de componer. */
  onCompose: (job: Job) => void
  /** Abre el stand de la empresa de esta oferta. */
  onOpenEmployer?: () => void
  onToggleSaved: (id: string) => void
  onToggleDismissed: (id: string) => void
  onApplied: (job: Job) => void
  /** Modo comparar de Guardadas: la tarjeta muestra su casilla. `disabled`
   * cuando ya se llegó al límite y esta no está marcada. */
  compare?: {
    selected: boolean
    disabled: boolean
    onToggle: () => void
  }
}

/**
 * Off-screen cards skip layout until they scroll close. Match cards skip
 * that containment: the bloom paints outside the box, and paint-containment
 * clips it to a hard rectangle.
 */
const cardShell =
  'rounded-2xl [contain-intrinsic-size:auto_260px] [content-visibility:auto]'

const cardBody =
  'relative z-[1] rounded-2xl border bg-surface p-6 transition-[border-color,box-shadow,opacity]'

function bodyClass(isDismissed: boolean, isMatch: boolean): string {
  if (isDismissed) return 'border-sky/40 opacity-55'
  if (isMatch) return 'border-transparent bg-clip-padding'
  return 'border-sky/50 hover:border-brand hover:shadow-[var(--shadow-card)]'
}

export function JobCard({
  job,
  isSaved,
  isDismissed,
  isMatch,
  isApplied,
  worked = false,
  reasons = [],
  tagActions,
  onOpen,
  onCompose,
  onOpenEmployer,
  onToggleSaved,
  onToggleDismissed,
  onApplied,
  compare,
}: JobCardProps) {
  const t = useT()
  const flow = useApplyFlow(job, isApplied, onApplied)

  /* Compartir, guardar y ocultar: arriba en escritorio, y en el teléfono en
   * la fila de "Ver descripción y tips" del pie, sin fila propia: así la
   * tarjeta no crece y el título queda pegado a la empresa. */
  const cardActions = (
    <>
      <ShareMenu
        target={jobShare(job)}
        triggerClass="max-md:min-h-11 max-md:min-w-11"
      />
      <m.button
        aria-label={isSaved ? t('card.unsave') : t('card.save')}
        aria-pressed={isSaved}
        className={`${iconButtonClass} max-md:min-h-11 max-md:min-w-11 ${
          isSaved ? 'border-panel bg-panel text-onpanel hover:text-onpanel' : ''
        }`}
        type="button"
        whileTap={press}
        onClick={() => onToggleSaved(job.id)}
      >
        <Bookmark
          aria-hidden
          className={`size-4 ${isSaved ? 'fill-current' : ''}`}
        />
      </m.button>
      <m.button
        aria-label={isDismissed ? t('card.restore') : t('card.dismiss')}
        className={`${iconButtonClass} max-md:min-h-11 max-md:min-w-11`}
        type="button"
        whileTap={press}
        onClick={() => onToggleDismissed(job.id)}
      >
        {isDismissed ? (
          <Undo2 aria-hidden className="size-4" />
        ) : (
          <EyeOff aria-hidden className="size-4" />
        )}
      </m.button>
    </>
  )

  return (
    <article
      className={isMatch && !isDismissed ? 'aura-edge rounded-2xl' : cardShell}
    >
      <div className={`${cardBody} ${bodyClass(isDismissed, isMatch)}`}>
        {/* En el teléfono las acciones viven en la fila del pie: acá arriba
            quedan solo el título y, en modo comparar, su casilla. */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {isMatch && !isDismissed ? (
              <m.span
                animate={{ opacity: 1, y: 0 }}
                className={`${chipClass} mb-2 bg-panel text-onpanel`}
                initial={{ opacity: 0, y: -4 }}
                transition={fadeUpTransition}
              >
                <Target aria-hidden className="size-3.5" />
                {t('card.match')}
              </m.span>
            ) : null}
            <h2 className="text-title leading-snug font-medium tracking-tight text-ink">
              <button
                className="text-left transition-colors hover:text-link max-md:min-h-10"
                type="button"
                onClick={() => onOpen(job)}
              >
                {job.title}
              </button>
            </h2>
          </div>

          <div className="flex shrink-0 gap-1.5">
            {compare ? (
              <label
                className={`inline-flex h-9 items-center max-md:min-h-11 gap-2 rounded-xl border px-2.5 text-xs font-medium transition-colors ${
                  compare.selected
                    ? 'border-panel bg-panel text-onpanel'
                    : 'border-sky/60 text-muted'
                } ${
                  compare.disabled
                    ? 'cursor-not-allowed opacity-50'
                    : 'cursor-pointer hover:border-brand hover:text-ink'
                }`}
              >
                <input
                  checked={compare.selected}
                  className="size-3.5 accent-panel"
                  disabled={compare.disabled}
                  type="checkbox"
                  onChange={compare.onToggle}
                />
                {t('board.compare.pick')}
              </label>
            ) : null}
            <span className="flex gap-1.5 max-md:hidden">{cardActions}</span>
          </div>
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
          {job.company ? (
            <button
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink max-md:min-h-10"
              type="button"
              onClick={onOpenEmployer}
            >
              <Building2 aria-hidden className="size-3.5 shrink-0 text-brand" />
              {job.company}
            </button>
          ) : null}
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden className="size-3.5 shrink-0 text-brand" />
            {formatLocation(job.city, job.department)}
          </span>
          {worked ? <WorkedBadge /> : null}
          {job.featured ? <FeaturedBadge hintKey="card.featuredHint" /> : null}
        </div>

        {reasons.length > 0 && !isDismissed ? (
          <ul className="mt-3 space-y-1" aria-label={t('recommend.cardLabel')}>
            {reasons.map((entry) => (
              <li
                key={entry.id}
                className="flex items-start gap-1.5 text-small leading-snug text-soft"
              >
                <Check
                  aria-hidden
                  className="mt-0.5 size-3.5 shrink-0 text-brand"
                />
                {entry.text}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4">
          <JobChips actions={tagActions} job={job} />
        </div>

        <div className="mt-4">
          <ApplyFooter
            flow={flow}
            isApplied={isApplied}
            job={job}
            left={
              /* En el teléfono las acciones comparten la fila de "Ver
               * descripción y tips" (44 px, solo íconos); en escritorio el
               * contenedor se disuelve y queda el botón de siempre. */
              <div className="flex w-full items-center justify-between gap-2 md:contents">
                <span className="flex gap-1.5 md:hidden">{cardActions}</span>
                <button
                  className="-mx-1 inline-flex max-md:min-h-11 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium whitespace-nowrap text-muted transition-colors hover:text-ink sm:mx-0 sm:px-1"
                  type="button"
                  onClick={() => onOpen(job)}
                >
                  {t('card.describe')}
                </button>
              </div>
            }
            onCompose={() => onCompose(job)}
          />
        </div>
      </div>
    </article>
  )
}
