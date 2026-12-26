import {
  CalendarClock,
  CalendarRange,
  Check,
  Clock3,
  GraduationCap,
  Hourglass,
  Laptop,
  ListFilter,
  Sparkles,
  Star,
  Tag as TagIcon,
  Wallet,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { useDismissable } from '../../hooks/useDismissable.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { durationOf } from '../../lib/duration.ts'
import {
  JOB_TYPE_KEY,
  LEVEL_KEY,
  WORK_MODE_KEY,
  closesIn,
  closingSoon,
  formatSalary,
  opensOn,
  relativeDate,
} from '../../lib/format.ts'
import { htmlLang } from '../../lib/i18n.ts'
import { rubroLabel } from '../../lib/rubros.ts'
import { formatWeeklyHours, jobWeeklyHours } from '../../lib/schedule.ts'
import { type Profile, meetsEducation } from '../../lib/profile.ts'
import { fadeUpTransition, press } from '../../lib/motion.ts'
import {
  chipClass,
  menuItemClass,
  mutedChip,
  popoverClass,
} from '../../lib/styles.ts'
import {
  type Job,
  type Preferences,
  type Tag,
  canPrefer,
  isPreferredTag,
  workMode,
} from '../../lib/types.ts'

/** What the chips of a card know, and what they can do to the list around them. */
export interface TagActions {
  preferences: Preferences
  /** Only read to tell whether the offer asks for more than the person studied. */
  profile: Profile
  onFilter: (tag: Tag) => void
  onTogglePreferred: (tag: Tag) => void
}

interface JobChipsProps {
  job: Job
  actions: TagActions
}

interface TagChipProps {
  tag: Tag
  actions: TagActions
  icon?: typeof Clock3
  /** Colours for this chip, minus the interactive states. */
  tone?: string
}

function MenuItem({
  icon: Icon,
  children,
  onClick,
}: {
  icon: typeof Star
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      className={menuItemClass}
      role="menuitem"
      type="button"
      onClick={onClick}
    >
      <Icon aria-hidden className="size-3.5 shrink-0 text-brand" />
      {children}
    </button>
  )
}

/**
 * A chip that opens a small menu: narrow the list to offers carrying this tag,
 * or star it so every offer with it gets pulled forward.
 */
function TagChip({ tag, actions, icon: Icon, tone = mutedChip }: TagChipProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const container = useDismissable<HTMLSpanElement>(open, () => setOpen(false))
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const preferred = isPreferredTag(tag, actions.preferences)

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
        []),
    ]
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  return (
    <span ref={container} className="relative inline-flex">
      <m.button
        ref={triggerRef}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`${tone} transition-colors hover:text-ink max-md:min-h-10 ${
          preferred ? 'outline-1 -outline-offset-1 outline-brand' : ''
        } ${open ? 'outline-1 -outline-offset-1 outline-brand' : ''}`}
        type="button"
        whileTap={press}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
        {tag.label.charAt(0).toUpperCase() + tag.label.slice(1)}
        {preferred ? (
          <Star aria-hidden className="size-3 fill-current text-brand" />
        ) : null}
      </m.button>

      <AnimatePresence>
        {open ? (
          <m.div
            ref={menuRef}
            animate={{ opacity: 1, y: 0 }}
            className={`${popoverClass} top-full left-0 mt-1 w-52`}
            exit={{ opacity: 0, y: -4 }}
            initial={{ opacity: 0, y: -4 }}
            role="menu"
            transition={fadeUpTransition}
            onKeyDown={onMenuKeyDown}
          >
            <MenuItem
              icon={ListFilter}
              onClick={() => {
                actions.onFilter(tag)
                setOpen(false)
              }}
            >
              {t('card.chip.filter')}
            </MenuItem>
            {canPrefer(tag) ? (
              <MenuItem
                icon={Star}
                onClick={() => {
                  actions.onTogglePreferred(tag)
                  setOpen(false)
                }}
              >
                {preferred ? t('card.chip.unprefer') : t('card.chip.prefer')}
              </MenuItem>
            ) : null}
          </m.div>
        ) : null}
      </AnimatePresence>
    </span>
  )
}

/** The one-line facts of an offer, shared by the card and the modal. The ones
 * that match a filter are clickable; the rest are plain text. */
export function JobChips({ job, actions }: JobChipsProps) {
  const locale = useLocale()
  const salary = formatSalary(job.salary, locale)
  const mode = workMode(job)
  const closing = closesIn(job.closes_at, locale)
  /* Todavía no abrió: la fecha de publicación es la apertura futura, y
     decir "hoy" acá también mentiría. */
  const upcoming = opensOn(job.opens_at, locale)
  const meets = meetsEducation(job, actions.profile)
  const hours = jobWeeklyHours(job)
  const t = useT()
  const end = durationOf(job)
  const monthText = (months: number): string =>
    months % 12 === 0
      ? months === 12
        ? t('duration.year')
        : t('duration.years', { n: months / 12 })
      : months === 1
        ? t('duration.month')
        : t('duration.months', { n: months })
  const endDay = (date: Date): string =>
    date.toLocaleDateString(htmlLang(locale), {
      month: 'long',
      year: 'numeric',
    })

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={mutedChip}>
        <Clock3 aria-hidden className="size-3.5" />
        {upcoming
          ? upcoming.charAt(0).toLowerCase() + upcoming.slice(1)
          : relativeDate(job.date_posted, locale).charAt(0).toUpperCase() +
            relativeDate(job.date_posted, locale).slice(1)}
      </span>

      <TagChip
        actions={actions}
        icon={TagIcon}
        tag={{
          dimension: 'category',
          value: job.category,
          label: rubroLabel(job.category, job.category_label, t),
        }}
      />

      {job.no_experience ? (
        <TagChip
          actions={actions}
          icon={Sparkles}
          tag={{
            dimension: 'noExperience',
            value: '',
            label: t('card.noExperience'),
          }}
          tone={`${chipClass} bg-sky/40 text-ink`}
        />
      ) : null}

      {job.job_type ? (
        <TagChip
          actions={actions}
          tag={{
            dimension: 'jobType',
            value: job.job_type,
            label: t(JOB_TYPE_KEY[job.job_type]),
          }}
        />
      ) : null}

      <TagChip
        actions={actions}
        icon={Laptop}
        tag={{ dimension: 'mode', value: mode, label: t(WORK_MODE_KEY[mode]) }}
        tone={job.remote ? `${chipClass} bg-brand/15 text-ink` : mutedChip}
      />

      {job.level ? (
        <TagChip
          actions={actions}
          tag={{
            dimension: 'level',
            value: job.level,
            label: t(LEVEL_KEY[job.level]),
          }}
        />
      ) : null}

      {salary ? (
        <span className={`${chipClass} bg-wash text-ink`}>
          <Wallet aria-hidden className="size-3.5" />
          {salary}
        </span>
      ) : null}

      {job.education_level ? (
        <span
          className={
            meets === null
              ? mutedChip
              : meets
                ? `${chipClass} bg-brand/15 text-ink`
                : `${chipClass} bg-wash text-muted`
          }
          title={
            meets === null
              ? undefined
              : meets
                ? t('card.education.meets')
                : t('card.education.missing')
          }
        >
          <GraduationCap aria-hidden className="size-3.5" />
          {job.education_level}
          {meets ? <Check aria-hidden className="size-3" /> : null}
        </span>
      ) : null}

      {closing ? (
        <span
          className={
            closingSoon(job.closes_at)
              ? `${chipClass} bg-wash text-ink`
              : mutedChip
          }
        >
          <Hourglass aria-hidden className="size-3.5" />
          {closing}
        </span>
      ) : null}

      {end ? (
        <>
          <span className={`${chipClass} bg-brand/15 text-ink`}>
            <CalendarRange aria-hidden className="size-3.5" />
            {t('duration.label', { duration: monthText(end.months) })}
          </span>
          <p className="w-full text-xs text-soft">
            {end.latest && endDay(end.latest) !== endDay(end.earliest)
              ? t('duration.range', {
                  from: endDay(end.earliest),
                  to: endDay(end.latest),
                })
              : t('duration.ends', { date: endDay(end.earliest) })}
          </p>
        </>
      ) : null}

      {hours !== null ? (
        <span className={mutedChip} title={job.schedule ?? undefined}>
          <CalendarClock aria-hidden className="size-3.5" />
          {formatWeeklyHours(hours)}
        </span>
      ) : job.schedule ? (
        <span className={mutedChip}>
          <CalendarClock aria-hidden className="size-3.5" />
          {job.schedule.charAt(0).toUpperCase() + job.schedule.slice(1)}
        </span>
      ) : null}
    </div>
  )
}
