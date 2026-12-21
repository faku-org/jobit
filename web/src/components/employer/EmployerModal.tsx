import {
  Briefcase,
  Check,
  ExternalLink,
  MapPin,
  Target,
  X,
} from '../../lib/icons.tsx'
import { m } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  type EmployerProfile,
  employerPagePath,
  fetchEmployer,
} from '../../lib/employers.ts'
import { formatPesos, WORK_MODE_KEY } from '../../lib/format.ts'
import { islandTransition, press } from '../../lib/motion.ts'
import { chipClass, iconButtonClass, mutedChip } from '../../lib/styles.ts'

interface EmployerModalProps {
  slug: string
  label: string
  /** Si la empresa está entre las que la persona marcó como suyas. */
  worked: boolean
  onToggleWorked: () => void
  /** Filtra el tablero a esta empresa. */
  onFilter: () => void
  onClose: () => void
}

function Row({ items }: { items: { label: string; count: number }[] }) {
  if (items.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item.label} className={mutedChip}>
          {item.label}
          <span className="tabular-nums opacity-60">{item.count}</span>
        </span>
      ))}
    </div>
  )
}

/**
 * El stand de una empresa: su foto (cuánto publica, cuánto paga, qué puestos
 * pide, dónde) y sus últimas ofertas. Es una vista sobre el tablero, sin dato
 * de nadie, así que se puede compartir.
 */
export function EmployerModal({
  slug,
  label,
  worked,
  onToggleWorked,
  onFilter,
  onClose,
}: EmployerModalProps) {
  const t = useT()
  const locale = useLocale()
  const [profile, setProfile] = useState<EmployerProfile | null>(null)
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])

  const modeLabel = (value: string): string => {
    const key = WORK_MODE_KEY[value as keyof typeof WORK_MODE_KEY]
    return key ? t(key) : value
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchEmployer(slug, controller.signal)
      .then(setProfile)
      .catch(() => {})
    return () => controller.abort()
  }, [slug])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [close])

  const salary = profile?.salary ?? null

  return (
    <div className="fixed inset-0 z-70 flex items-end justify-center sm:items-center sm:p-6">
      <m.div
        animate={{ opacity: closing ? 0 : 1 }}
        aria-hidden
        className="absolute inset-0 bg-[var(--scrim)]"
        initial={{ opacity: 0 }}
        onClick={close}
      />

      <m.div
        animate={
          closing
            ? { opacity: 0, y: 24, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        aria-labelledby="employer-modal-title"
        aria-modal
        className="relative flex max-h-[92svh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-sky/50 bg-surface shadow-[var(--shadow-panel)] sm:max-h-[85svh] sm:rounded-3xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        role="dialog"
        transition={islandTransition}
        onAnimationComplete={() => {
          if (closing) onClose()
        }}
      >
        <header className="flex items-start gap-3 border-b border-sky/40 px-4 py-4 sm:px-5">
          <span
            aria-hidden
            className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"
          >
            <Briefcase className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              className="text-title leading-snug font-semibold tracking-tight text-ink"
              id="employer-modal-title"
            >
              {profile?.label ?? label}
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {profile
                ? profile.count === 1
                  ? t('employer.offersOne')
                  : t('employer.offersMany', { count: profile.count })
                : t('employer.loading')}
            </p>
          </div>
          <m.button
            aria-label={t('employer.close')}
            className={iconButtonClass}
            type="button"
            whileTap={press}
            onClick={close}
          >
            <X aria-hidden className="size-4" />
          </m.button>
        </header>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {profile ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                <span className={`${chipClass} bg-mist text-soft`}>
                  <MapPin aria-hidden className="size-3.5" />
                  {profile.departments[0]?.value ?? 'Uruguay'}
                </span>
                {profile.modes.map((mode) => (
                  <span key={mode.value} className={mutedChip}>
                    {modeLabel(mode.value)}
                    <span className="tabular-nums opacity-60">
                      {mode.count}
                    </span>
                  </span>
                ))}
                {profile.noExperience > 0 ? (
                  <span className={mutedChip}>
                    {t('card.noExperience')}
                    <span className="tabular-nums opacity-60">
                      {profile.noExperience}
                    </span>
                  </span>
                ) : null}
              </div>

              {salary ? (
                <section>
                  <h3 className="text-sm font-semibold text-ink">
                    {t('employer.salaryTitle')}
                  </h3>
                  <p className="mt-1 text-sm text-ink">
                    {t('employer.median')}{' '}
                    <strong className="font-semibold">
                      {formatPesos(salary.median, locale)}
                    </strong>
                    <span className="text-muted">
                      {' '}
                      ·{' '}
                      {t('employer.salaryRange', {
                        min: formatPesos(salary.min, locale),
                        max: formatPesos(salary.max, locale),
                      })}{' '}
                      ·{' '}
                      {salary.count === 1
                        ? t('employer.noticeOne')
                        : t('employer.notices', { count: salary.count })}
                    </span>
                  </p>
                </section>
              ) : null}

              {profile.roles.length > 0 ? (
                <section>
                  <h3 className="text-sm font-semibold text-ink">
                    {t('employer.rolesTitle')}
                  </h3>
                  <div className="mt-2">
                    <Row
                      items={profile.roles.map((role) => ({
                        label: role.label,
                        count: role.count,
                      }))}
                    />
                  </div>
                </section>
              ) : null}

              {profile.categories.length > 1 ? (
                <section>
                  <h3 className="text-sm font-semibold text-ink">
                    {t('employer.categoriesTitle')}
                  </h3>
                  <div className="mt-2">
                    <Row
                      items={profile.categories.map((entry) => ({
                        label: entry.label,
                        count: entry.count,
                      }))}
                    />
                  </div>
                </section>
              ) : null}

              <p className="text-caption leading-relaxed text-faint">
                {t('employer.note')}
              </p>

              <a
                className="inline-flex items-center gap-1.5 text-xs font-medium text-link hover:underline"
                href={employerPagePath(slug)}
                rel="noopener noreferrer"
                target="_blank"
              >
                <ExternalLink aria-hidden className="size-3.5" />
                {t('employer.publicPage')}
              </a>
            </>
          ) : (
            <p className="text-sm text-muted">{t('employer.searching')}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-sky/40 bg-surface px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
          <button
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              worked
                ? 'bg-brand/15 text-ink'
                : 'border border-sky/60 text-muted hover:text-ink'
            }`}
            type="button"
            onClick={onToggleWorked}
          >
            <Check aria-hidden className="size-4" />
            {worked ? t('employer.worked') : t('employer.workedAsk')}
          </button>
          <button
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-sm font-medium text-onpanel transition-colors hover:bg-brand"
            type="button"
            onClick={onFilter}
          >
            <Target aria-hidden className="size-4" />
            {t('employer.onlyOffers')}
          </button>
        </div>
      </m.div>
    </div>
  )
}
