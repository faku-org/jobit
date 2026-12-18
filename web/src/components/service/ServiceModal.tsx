import {
  Clock3,
  Flag,
  Laptop,
  MapPin,
  UserRound,
  Wallet,
  X,
} from '../../lib/icons.tsx'
import { m } from 'motion/react'
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useDismissable } from '../../hooks/useDismissable.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { serviceView } from '../../lib/events.ts'
import { islandTransition, press } from '../../lib/motion.ts'
import { track } from '../../lib/track.ts'
import {
  type ReportReason,
  REPORT_REASONS,
  REPORT_REASON_KEY,
  RESPONSE_TIME_KEY,
  type Service,
  WORK_STYLE_KEY,
  basePrice,
  extraPrices,
  formatPrice,
  formatServiceDay,
  hoursByDay,
  reportService,
  serviceCategoryLabel,
  serviceLocation,
  serviceModeLabel,
} from '../../lib/services.ts'
import { serviceShare } from '../../lib/share.ts'
import {
  chipClass,
  iconButtonClass,
  menuItemClass,
  mutedChip,
} from '../../lib/styles.ts'
import { ShareMenu } from '../ui/ShareMenu.tsx'
import { FeaturedBadge } from './FeaturedBadge.tsx'
import { Reviews } from './Reviews.tsx'

interface ServiceModalProps {
  service: Service
  onClose: () => void
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function PriceRow({ price }: { price: ReturnType<typeof basePrice> }) {
  if (!price) return null

  return (
    <li className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 text-sm text-ink/80">
        {price.label || 'Precio'}
        {price.notes ? (
          <span className="block text-xs text-muted">{price.notes}</span>
        ) : null}
      </span>
      <span className="shrink-0 text-sm font-medium text-ink tabular-nums">
        {formatPrice(price)}
      </span>
    </li>
  )
}

/** Lo que se denuncia y lo que no: una lista corta, sin caja de texto. Nadie
 * tiene que contar su caso para avisar que algo no va. */
function ReportMenu({ service }: { service: Service }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const container = useDismissable<HTMLDivElement>(open, () => setOpen(false))
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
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

  const send = (reason: ReportReason) => {
    setOpen(false)
    setSent(true)
    void reportService(service.slug, reason).catch(() => {})
  }

  if (sent) {
    return <p className="text-xs text-muted">{t('svc.report.done')}</p>
  }

  return (
    <div className="relative" ref={container}>
      <button
        ref={triggerRef}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:text-ink"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <Flag aria-hidden className="size-3.5" />
        {t('svc.modal.report')}
      </button>

      {open ? (
        <div
          ref={menuRef}
          className="absolute bottom-full left-0 z-40 mb-1 w-56 rounded-xl border border-sky/60 bg-surface p-1 shadow-[var(--shadow-panel)]"
          role="menu"
          onKeyDown={onMenuKeyDown}
        >
          {REPORT_REASONS.map((reason) => (
            <button
              key={reason}
              className={menuItemClass}
              role="menuitem"
              type="button"
              onClick={() => send(reason)}
            >
              {t(REPORT_REASON_KEY[reason])}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/**
 * El servicio entero en una hoja, con el mismo patrón que la ficha de una
 * oferta: precios, extras, horarios, características, calificación y quién
 * está atrás.
 */
export function ServiceModal({ service, onClose }: ServiceModalProps) {
  /** La hoja juega su propia salida y recién después pide que la desmonten. */
  const locale = useLocale()
  const t = useT()
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])

  const price = basePrice(service)
  const extras = extraPrices(service)
  const days = hoursByDay(service.hours, locale)
  const styleKey = WORK_STYLE_KEY[service.work_style]
  const responseKey = RESPONSE_TIME_KEY[service.response_time]
  const features: string[] = [
    serviceCategoryLabel(service),
    serviceModeLabel(service, locale),
    styleKey ? t(styleKey) : '',
    responseKey ? t(responseKey) : '',
    service.experience_years === null
      ? ''
      : service.experience_years === 1
        ? t('svc.years.one')
        : t('svc.years.other', { n: service.experience_years }),
    service.fixed_price ? t('svc.price.fixed') : t('svc.price.agree'),
  ].filter(Boolean)

  /** Abrir la ficha cuenta una vista para quien publica, por el canal
   * anónimo de siempre: solo el id público del servicio y su rubro. No hay
   * botón de contacto en esta ficha (la sección de contacto dice que no hay
   * datos guardados), así que no sale ningún `service_contact`. */
  useEffect(() => {
    track(serviceView(service))
  }, [service])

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

  return (
    <div className="fixed inset-0 z-60 flex items-end justify-center sm:items-center sm:p-6">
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
        aria-labelledby="service-modal-title"
        aria-modal
        className="relative flex h-[100svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-sky/50 bg-surface shadow-[var(--shadow-panel)] sm:h-auto sm:max-h-[85svh] sm:rounded-3xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        role="dialog"
        transition={islandTransition}
        onAnimationComplete={() => {
          if (closing) onClose()
        }}
      >
        {/* Igual que la ficha de una oferta: en el teléfono el título va a lo
            ancho y las acciones bajan a su propia fila. */}
        <header className="flex flex-col gap-3 border-b border-sky/40 px-4 py-4 sm:flex-row sm:items-start sm:px-5">
          <div className="min-w-0 flex-1">
            {service.featured ? (
              <div className="mb-2">
                <FeaturedBadge />
              </div>
            ) : null}
            <h2
              className="text-heading leading-snug font-semibold tracking-tight text-ink"
              id="service-modal-title"
            >
              {service.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
              <span className="inline-flex items-center gap-1.5">
                <UserRound
                  aria-hidden
                  className="size-3.5 shrink-0 text-brand"
                />
                {service.owner_name}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden className="size-3.5 shrink-0 text-brand" />
                {serviceLocation(service, locale)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <ShareMenu target={serviceShare(service)} />
            <m.button
              aria-label={t('svc.modal.close')}
              className={iconButtonClass}
              type="button"
              whileTap={press}
              onClick={close}
            >
              <X aria-hidden className="size-4" />
            </m.button>
          </div>
        </header>

        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5 sm:py-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`${chipClass} bg-sky/40 text-ink`}>
              <Laptop aria-hidden className="size-3.5" />
              {serviceModeLabel(service, locale)}
            </span>
            {price ? (
              <span className={`${chipClass} bg-wash text-ink`}>
                <Wallet aria-hidden className="size-3.5" />
                {formatPrice(price, locale)}
              </span>
            ) : (
              <span className={mutedChip}>{t('svc.price.agree')}</span>
            )}
            {responseKey ? (
              <span className={mutedChip}>
                <Clock3 aria-hidden className="size-3.5" />
                {t(responseKey)}
              </span>
            ) : null}
          </div>

          {service.description ? (
            <Section title={t('svc.modal.what')}>
              <p className="text-sm leading-relaxed whitespace-pre-line text-ink/85">
                {service.description}
              </p>
            </Section>
          ) : service.summary ? (
            <Section title={t('svc.modal.what')}>
              <p className="text-sm leading-relaxed text-ink/85">
                {service.summary}
              </p>
            </Section>
          ) : null}

          {service.skills.length > 0 ? (
            <Section title={t('svc.modal.skills')}>
              <div className="flex flex-wrap gap-1.5">
                {service.skills.map((skill) => (
                  <span
                    key={skill}
                    className={`${chipClass} bg-mist text-soft`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </Section>
          ) : null}

          {price ? (
            <Section title={t('svc.modal.prices')}>
              <ul className="space-y-2 rounded-xl border border-sky/50 px-3 py-3">
                {service.prices
                  .filter((entry) => entry.kind === 'base')
                  .map((entry, index) => (
                    <PriceRow key={`${entry.label}-${index}`} price={entry} />
                  ))}
              </ul>
              {!service.fixed_price ? (
                <p className="mt-2 text-xs text-muted">
                  {t('svc.price.reference')}
                </p>
              ) : null}
            </Section>
          ) : null}

          {extras.length > 0 ? (
            <Section title={t('svc.modal.extras')}>
              <ul className="space-y-2 rounded-xl border border-sky/50 px-3 py-3">
                {extras.map((entry, index) => (
                  <PriceRow key={`${entry.label}-${index}`} price={entry} />
                ))}
              </ul>
            </Section>
          ) : null}

          {days.length > 0 ? (
            <Section title={t('svc.modal.hours')}>
              <ul className="space-y-1.5">
                {days.map((day) => (
                  <li
                    key={day.weekday}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <span className="text-sm text-ink/80">{day.label}</span>
                    <span className="shrink-0 text-xs text-muted tabular-nums">
                      {day.ranges.join(' · ')}
                    </span>
                  </li>
                ))}
              </ul>
              {service.availability_note ? (
                <p className="mt-2 text-xs text-muted">
                  {service.availability_note}
                </p>
              ) : null}
            </Section>
          ) : service.availability_note ? (
            <Section title={t('svc.modal.hours')}>
              <p className="text-sm text-soft">{service.availability_note}</p>
            </Section>
          ) : null}

          <Section title={t('svc.modal.features')}>
            <div className="flex flex-wrap gap-1.5">
              {features.map((feature) => (
                <span key={feature} className={mutedChip}>
                  {feature}
                </span>
              ))}
            </div>
          </Section>

          <Section title={t('svc.modal.rating')}>
            <Reviews
              average={service.rating_avg}
              count={service.rating_count}
              ownerName={service.owner_name}
              slug={service.slug}
            />
          </Section>

          <Section title={t('svc.modal.owner')}>
            <p className="text-sm text-ink/85">
              {service.owner_name}
              <span className="text-muted"> · @{service.owner_handle}</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              {t('svc.modal.noContact')}
            </p>
          </Section>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-sky/40 bg-surface px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-5 sm:pb-4">
          <ReportMenu service={service} />
          <p className="text-xs text-muted">
            {t('svc.modal.publishedAt', {
              date: formatServiceDay(
                service.published_at || service.created_at,
                locale,
              ),
            })}
          </p>
        </div>
      </m.div>
    </div>
  )
}
