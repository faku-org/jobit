import {
  Bookmark,
  Building2,
  ChevronDown,
  EyeOff,
  Calculator,
  GraduationCap,
  MapPin,
  Target,
  Undo2,
  X,
} from '../../lib/icons.tsx'
import { titleCategory } from '@jobit/worker/categories'
import { m } from 'motion/react'
import { type CSSProperties, type ReactNode, useMemo } from 'react'
import {
  APPLICATION_STATUS_KEY,
  SOURCE_LABEL,
  formatDay,
  formatLocation,
  formatPesos,
  isNotYetOpen,
} from '../../lib/format.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { useSalarySettings } from '../../hooks/useSalarySettings.ts'
import { islandTransition, press } from '../../lib/motion.ts'
import { jobShare } from '../../lib/share.ts'
import { estimateSalary, monthlyNominal } from '../../lib/salary/estimate.ts'
import { chipClass, iconButtonClass } from '../../lib/styles.ts'
import {
  type Application,
  type Job,
  relatedApplications,
} from '../../lib/types.ts'
import type { ApplyFlow } from '../../hooks/useApplyFlow.ts'
import { usePillHeight } from '../../hooks/usePillHeight.ts'
import { ALL_PREP_KINDS, usePrep } from '../../hooks/usePrep.ts'
import { useOfferQuestions } from '../../hooks/useOfferQuestions.ts'
import { useRoleGuide } from '../../hooks/useRoleGuide.ts'
import { ShareMenu } from '../ui/ShareMenu.tsx'
import { ApplyFooter } from './ApplyFooter.tsx'
import { CommuteBlock } from './CommuteBlock.tsx'
import { JobChips, type TagActions } from './JobChips.tsx'
import { JobDescription } from './JobDescription.tsx'
import { JobFit } from './JobFit.tsx'
import type { Recommendation } from '../../lib/recommend.ts'
import { rubroLabel } from '../../lib/rubros.ts'
import { OfferFaq } from './OfferFaq.tsx'
import { OfferQuestionsSection } from './OfferQuestionsSection.tsx'
import { OfferVideo } from './OfferVideo.tsx'
import { PrepTips } from './PrepTips.tsx'
import { WorkedBadge } from './WorkedBadge.tsx'
import { FeaturedBadge } from '../service/FeaturedBadge.tsx'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function ApplicationList({ applications }: { applications: Application[] }) {
  const locale = useLocale()
  const t = useT()

  return (
    <ul className="space-y-1.5">
      {applications.map((entry) => (
        <li
          key={entry.id}
          className="flex items-baseline justify-between gap-3 text-sm"
        >
          <span className="min-w-0 truncate text-ink/80">{entry.title}</span>
          <span className="shrink-0 text-xs text-muted">
            {t(APPLICATION_STATUS_KEY[entry.status])}
            {entry.appliedAt ? ` · ${formatDay(entry.appliedAt, locale)}` : ''}
          </span>
        </li>
      ))}
    </ul>
  )
}

interface OfferHeaderProps {
  job: Job
  isSaved: boolean
  isDismissed: boolean
  isMatch: boolean
  worked: boolean
  onToggleSaved: (id: string) => void
  onToggleDismissed: (id: string) => void
  onClose: () => void
  onOpenEmployer?: () => void
}

/* En el teléfono el título va a lo ancho y las acciones bajan a su propia fila:
   es lo que evita que el nombre de la empresa se parta en dos y que la cabecera
   se sienta apretada. */
function OfferHeader({
  job,
  isSaved,
  isDismissed,
  isMatch,
  worked,
  onToggleSaved,
  onToggleDismissed,
  onClose,
  onOpenEmployer,
}: OfferHeaderProps) {
  const t = useT()

  return (
    <header className="flex flex-col gap-2.5 border-b border-sky/40 px-5 py-4 sm:flex-row sm:items-start sm:gap-3 sm:px-6 sm:py-5">
      <div className="min-w-0 flex-1">
        {isMatch ? (
          <span className={`${chipClass} mb-2 bg-panel text-onpanel`}>
            <Target aria-hidden className="size-3.5" />
            {t('card.match')}
          </span>
        ) : null}
        <h2
          className="text-heading leading-snug font-semibold tracking-tight text-ink "
          id="job-modal-title"
          tabIndex={-1}
        >
          {job.title}
        </h2>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
          {job.company ? (
            <button
              className="inline-flex items-center gap-1.5 transition-colors hover:text-ink"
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
      </div>

      <div className="flex shrink-0 items-center justify-end gap-1.5">
        <ShareMenu target={jobShare(job)} />
        <m.button
          aria-label={isSaved ? t('card.unsave') : t('card.save')}
          aria-pressed={isSaved}
          className={`${iconButtonClass} ${
            isSaved
              ? 'border-panel bg-panel text-onpanel hover:text-onpanel'
              : ''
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
          className={iconButtonClass}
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
        <m.button
          aria-label={t('offer.close')}
          className={iconButtonClass}
          type="button"
          whileTap={press}
          onClick={onClose}
        >
          <X aria-hidden className="size-4" />
        </m.button>
      </div>
    </header>
  )
}

/**
 * La preparación del rubro y, si existe, la guía del puesto concreto.
 *
 * El contenido sigue al puesto que nombra el título antes que al rubro del
 * portal (un «Auxiliar de ventas» archivado en logística recibe ventas), y
 * siempre suma las preguntas generales de entrevista, que sirven para
 * cualquier aviso.
 */
function PrepSection({ job }: { job: Job }) {
  const t = useT()
  /* Se pide siempre, así las preguntas y los ejercicios están a mano aunque
     todavía no te hayas postulado. */
  const category = titleCategory(job.title) ?? job.category
  const prep = usePrep(category, true, ALL_PREP_KINDS)
  const general = usePrep('otros', category !== 'otros', ALL_PREP_KINDS)
  const roleGuide = useRoleGuide(job.title)
  const items = useMemo(() => {
    const seen = new Set<string>()
    return [...prep.items, ...general.items].filter((item) => {
      if (seen.has(item.id)) return false
      seen.add(item.id)
      return true
    })
  }, [prep.items, general.items])
  if (items.length === 0 && !roleGuide) return null

  return (
    <details className="group rounded-2xl border border-sky/50 bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <GraduationCap aria-hidden className="size-4 shrink-0 text-brand" />
        <span className="text-sm font-semibold text-ink">
          {t('offer.prepare')}
        </span>
        <ChevronDown
          aria-hidden
          className="ml-auto size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t border-sky/40 px-5 py-4">
        <PrepTips items={items} />
        {roleGuide ? (
          <a
            className={`inline-block text-xs font-medium text-link transition-colors hover:text-ink ${items.length > 0 ? 'mt-4' : ''}`}
            href={roleGuide}
          >
            {t('offer.roleGuide')}
          </a>
        ) : null}
      </div>
    </details>
  )
}

/** Las postulaciones previas a la misma empresa o al mismo rubro. */
function RelatedSection({
  job,
  applications,
}: {
  job: Job
  applications: Application[]
}) {
  const t = useT()
  const related = relatedApplications(job, applications)
  if (related.company.length === 0 && related.category.length === 0) return null

  return (
    <Section title={t('offer.applications')}>
      <div className="space-y-4 rounded-xl border border-sky/50 px-3 py-3">
        {related.company.length > 0 ? (
          <div>
            <p className="text-sm font-medium text-ink">
              {related.company.length === 1
                ? t('offer.appliedCompany.one', { company: job.company ?? '' })
                : t('offer.appliedCompany.other', {
                    n: related.company.length,
                    company: job.company ?? '',
                  })}
            </p>
            <div className="mt-2">
              <ApplicationList applications={related.company} />
            </div>
          </div>
        ) : null}

        {related.category.length > 0 ? (
          <div>
            <p className="text-sm font-medium text-ink">
              {related.category.length === 1
                ? t('offer.appliedCategory.one', {
                    category: rubroLabel(job.category, job.category_label, t),
                  })
                : t('offer.appliedCategory.other', {
                    n: related.category.length,
                    category: rubroLabel(job.category, job.category_label, t),
                  })}
            </p>
            <div className="mt-2">
              <ApplicationList applications={related.category} />
            </div>
          </div>
        ) : null}
      </div>
    </Section>
  )
}

interface JobOfferPageProps extends OfferHeaderProps {
  applications: Application[]
  recommendation: Recommendation
  /** What the chips of the sheet can do to the list behind it. */
  tagActions: TagActions
  isApplied: boolean
  flow: ApplyFlow
  /** La ficha está en la página de armar: ésta queda a un lado, inerte. */
  composing: boolean
  reduceMotion: boolean
  onCompose: () => void
  /** Lleva a la calculadora de sueldo líquido con el nominal de esta
   * oferta, cuando la oferta publica uno en pesos. */
  onOpenSalary: (nominal: number | null) => void
}

/**
 * La primera página de la ficha: la oferta completa, los consejos escritos para
 * ella y lo que la persona ya hizo con las de alrededor. Cuando se arma el
 * mensaje se desliza a un lado y queda inerte.
 */
export function JobOfferPage({
  applications,
  recommendation,
  tagActions,
  isApplied,
  flow,
  composing,
  reduceMotion,
  onCompose,
  onOpenSalary,
  ...header
}: JobOfferPageProps) {
  const { job } = header
  const t = useT()
  const locale = useLocale()
  /* Todavía no abrió: el aviso no pregunta al volver si te postulaste. */
  const upcoming = isNotYetOpen(job.opens_at)
  const [pillRef, pillHeight] = usePillHeight()
  const questions = useOfferQuestions(job)
  const salarySettings = useSalarySettings()
  const nominal = monthlyNominal(job.salary)
  /** Lo que queda con la última configuración de la calculadora; sin sueldo
   * en pesos no hay número que mostrar. */
  const takeHome = useMemo(
    () =>
      nominal === null
        ? null
        : estimateSalary({ nominal, ...salarySettings }).left,
    [nominal, salarySettings],
  )

  return (
    <m.div
      animate={{
        opacity: composing ? 0 : 1,
        x: composing && !reduceMotion ? '-18%' : '0%',
      }}
      className="absolute inset-0 flex flex-col"
      initial={false}
      inert={composing}
      transition={islandTransition}
    >
      <OfferHeader {...header} />

      {/* El scroll va sin barra visible (`no-scrollbar`) y el relleno de
          abajo va en el contenido interno, no en el contenedor que scrollea:
          así el final siempre supera a la pastilla flotante. El relleno suma
          su alto (`--apply-pill`), el borde inferior que la separa del fondo
          (0,75rem + safe-area en el teléfono, 1rem desde `sm`) y un respiro. */}
      <div
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-5 sm:px-6 sm:pt-6"
        style={{ '--apply-pill': `${pillHeight}px` } as CSSProperties}
      >
        <div className="space-y-5 pb-[calc(var(--apply-pill,5rem)+1.5rem+env(safe-area-inset-bottom))] sm:space-y-6 sm:pb-[calc(var(--apply-pill,5rem)+1.75rem)]">
          <JobChips actions={tagActions} job={job} />

          {/* A la izquierda, con el líquido ya hecho si la oferta publica
              sueldo en pesos: usa la última configuración de la calculadora
              (situación y viaje) y evita abrirla solo para ver el número. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              className="inline-flex items-center gap-1.5 text-xs font-medium text-link transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              type="button"
              onClick={() => onOpenSalary(nominal)}
            >
              <Calculator aria-hidden className="size-3.5" />
              {t('net.openFromJob')}
            </button>
            {takeHome === null ? null : (
              <span className="text-xs text-soft tabular-nums">
                {t('net.fromJob.left', {
                  amount: formatPesos(takeHome, locale),
                })}
              </span>
            )}
          </div>

          <JobFit
            job={job}
            profile={tagActions.profile}
            recommendation={recommendation}
          />

          <CommuteBlock job={job} />

          <Section title={t('offer.description')}>
            {job.description ? (
              <JobDescription
                profile={tagActions.profile}
                text={job.description}
              />
            ) : (
              <p className="text-sm text-muted">{t('offer.noDescription')}</p>
            )}
          </Section>

          {job.requirements ? (
            <Section title={t('offer.requirements')}>
              <JobDescription
                profile={tagActions.profile}
                text={job.requirements}
              />
            </Section>
          ) : null}

          <OfferVideo job={job} />

          <OfferFaq job={job} />

          <OfferQuestionsSection offerId={job.id} questions={questions} />

          <PrepSection job={job} />

          <RelatedSection applications={applications} job={job} />

          <p className="text-xs text-muted">
            {t('offer.source', {
              source: SOURCE_LABEL[job.source] ?? job.source,
            })}
            {job.vacancies && job.vacancies > 1
              ? ` · ${t('offer.vacancies', { n: job.vacancies })}`
              : ''}
            {job.duplicates.length > 0
              ? ` · ${t('offer.duplicates', { n: job.duplicates.length })}`
              : ''}
          </p>
        </div>
      </div>

      {/* El pie es un pill que flota sobre el borde de abajo, no una franja del
          layout: como hijo del flex se achicaba y scrolleaba. El cuerpo reserva
          su alto (--apply-pill) para que nada quede tapado. */}
      <div
        ref={pillRef}
        className="absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] z-10 float-pill surface-glass border border-sky/50 px-3 py-2.5 shadow-[var(--shadow-panel)] sm:bottom-4 sm:left-[max(1rem,env(safe-area-inset-left))] sm:right-[max(1rem,env(safe-area-inset-right))] sm:px-4"
      >
        <ApplyFooter
          flow={flow}
          inPill
          isApplied={isApplied}
          job={job}
          left={
            isApplied ? (
              <p className="hidden text-xs text-muted sm:block">
                {t('offer.inTracking')}
              </p>
            ) : upcoming ? (
              <span />
            ) : (
              <p className="hidden text-xs text-muted sm:block">
                {t('offer.askOnReturn')}
              </p>
            )
          }
          onCompose={onCompose}
        />
      </div>
    </m.div>
  )
}
