import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  type MyServices as MyServicesData,
  type ServiceMetrics,
  deleteService,
  fetchMyServices,
  fetchServiceMetrics,
  startBoostCheckout,
} from '../../lib/account.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  FEATURED_KEY,
  SERVICE_STATUS_KEY,
  type BoostPricing,
  type Service,
  fetchBoostPricing,
  formatServiceDay,
} from '../../lib/services.ts'
import { chipClass, mutedChip } from '../../lib/styles.ts'

/** Día por día, con el mismo dibujo de barras del panel de uso: una barra por
 * conteo, el hueco se nota igual. Acá no hay gráfica que descubrir, hay
 * números que leer. */
function MetricsPanel({ metrics }: { metrics: ServiceMetrics }) {
  const t = useT()
  const max = Math.max(
    1,
    ...metrics.daily.flatMap((day) => [day.views, day.contacts]),
  )

  if (metrics.daily.length === 0) {
    return <p className="text-xs text-muted">{t('svc.mine.metricsEmpty')}</p>
  }

  return (
    <>
      <p className="text-xs text-muted">
        {t('svc.mine.metricsViews', { n: metrics.views })} ·{' '}
        {t('svc.mine.metricsContacts', { n: metrics.contacts })}
      </p>
      <ol className="mt-2 space-y-1.5">
        {metrics.daily.map((day) => (
          <li key={day.day} className="flex items-center gap-2">
            <span className="w-10 shrink-0 text-[0.6875rem] text-muted tabular-nums">
              {day.day.slice(8)}/{day.day.slice(5, 7)}
            </span>
            <span className="min-w-0 flex-1 space-y-0.5">
              <span
                className="block h-1.5 rounded-full bg-brand"
                style={{
                  width: `${Math.max((day.views / max) * 100, day.views > 0 ? 2 : 0)}%`,
                }}
              />
              <span
                className="block h-1.5 rounded-full bg-brand/40"
                style={{
                  width: `${Math.max((day.contacts / max) * 100, day.contacts > 0 ? 2 : 0)}%`,
                }}
              />
            </span>
            <span className="shrink-0 text-[0.6875rem] text-muted tabular-nums">
              {day.views} / {day.contacts}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}

interface MyServicesProps {
  /** Sube cada vez que algo se guarda, para volver a pedir la lista. */
  reload: number
  onEdit: (service: Service) => void
  onNew: () => void
}

/** Lo que publicó quien está en sesión, con el estado de cada uno dicho como
 * es: un borrador no se ve, uno en revisión todavía tampoco. */
export function MyServices({ reload, onEdit, onNew }: MyServicesProps) {
  const locale = useLocale()
  const t = useT()
  const [data, setData] = useState<MyServicesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [boostPricing, setBoostPricing] = useState<BoostPricing | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchBoostPricing(controller.signal)
      .then(setBoostPricing)
      .catch(() => {})
    return () => controller.abort()
  }, [])
  const [openMetricsId, setOpenMetricsId] = useState<string | null>(null)
  const [metricsById, setMetricsById] = useState<
    Record<string, ServiceMetrics>
  >({})

  useEffect(() => {
    let alive = true
    setLoading(true)
    fetchMyServices()
      .then((mine) => {
        if (alive) setData(mine)
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [reload])

  const remove = (service: Service) => {
    setBusyId(service.id)
    deleteService(service.id)
      .then(() =>
        setData((current) =>
          current
            ? {
                ...current,
                services: current.services.filter(
                  (entry) => entry.id !== service.id,
                ),
              }
            : current,
        ),
      )
      .catch(() => {})
      .finally(() => setBusyId(null))
  }

  /** Las métricas se piden al abrir el panel, no con la lista: son un
   * endpoint por servicio y nadie las mira de todos a la vez. */
  const toggleMetrics = (service: Service) => {
    setOpenMetricsId((current) => (current === service.id ? null : service.id))
    if (metricsById[service.id]) return
    fetchServiceMetrics(service.id)
      .then((metrics) =>
        setMetricsById((current) => ({ ...current, [service.id]: metrics })),
      )
      .catch(() => {})
  }

  /** Destacar por 7 días: el checkout lo cobra la pasarela y el webhook otorga
   * el destacado recién con el pago confirmado. */
  const boost = (service: Service) => {
    setBusyId(service.id)
    startBoostCheckout(service.id, 7)
      .then(({ url }) => {
        window.location.href = url
      })
      .catch(() => setBusyId(null))
  }

  if (loading && data === null) {
    return <p className="text-xs text-muted">{t('svc.mine.loading')}</p>
  }

  const services = data?.services ?? []
  const full = data !== null && services.length >= data.max

  return (
    <div className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-hairline)]">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-[0.9375rem] font-semibold text-ink">
          {t('svc.mine.title')}
        </h2>
        <button
          className="rounded-xl border border-sky/70 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist disabled:opacity-60"
          disabled={full}
          type="button"
          onClick={onNew}
        >
          {t('svc.mine.new')}
        </button>
      </div>

      {full ? (
        <p className="mt-1 text-xs text-muted">
          {t('svc.mine.full', { n: data?.max ?? 0 })}
        </p>
      ) : null}

      {services.length === 0 ? (
        <p className="mt-3 text-sm text-soft">{t('svc.mine.empty')}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {services.map((service) => {
            const metrics = metricsById[service.id]
            return (
              <li
                key={service.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-sky/50 px-3 py-2.5"
              >
                <span className="min-w-0 flex-1 truncate text-sm text-ink">
                  {service.title}
                </span>
                <span className={mutedChip}>
                  {service.status in SERVICE_STATUS_KEY
                    ? t(
                        SERVICE_STATUS_KEY[service.status] ??
                          'svc.status.draft',
                      )
                    : service.status}
                </span>
                {service.featured && service.boost_until ? (
                  <span className={`${chipClass} bg-mist text-link`}>
                    {t('svc.mine.featuredUntil', {
                      label: t(FEATURED_KEY),
                      date: formatServiceDay(service.boost_until, locale),
                    })}
                  </span>
                ) : null}
                {boostPricing?.available ? (
                  <button
                    aria-label={t('svc.mine.boostAria', {
                      title: service.title,
                    })}
                    className="rounded-xl border border-sky/70 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist disabled:opacity-60"
                    disabled={busyId === service.id}
                    type="button"
                    onClick={() => boost(service)}
                  >
                    {busyId === service.id ? (
                      <Loader2 aria-hidden className="size-4 animate-spin" />
                    ) : (
                      t('svc.mine.boost')
                    )}
                  </button>
                ) : null}
                <button
                  aria-expanded={openMetricsId === service.id}
                  className="rounded-xl border border-sky/70 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist"
                  type="button"
                  onClick={() => toggleMetrics(service)}
                >
                  {t('svc.mine.metrics')}
                </button>
                <button
                  aria-label={t('svc.mine.edit', { title: service.title })}
                  className="rounded-lg p-2 text-muted transition-colors hover:text-ink"
                  type="button"
                  onClick={() => onEdit(service)}
                >
                  <Pencil aria-hidden className="size-4" />
                </button>
                <button
                  aria-label={t('svc.mine.delete', { title: service.title })}
                  className="rounded-lg p-2 text-muted transition-colors hover:text-ink disabled:opacity-60"
                  disabled={busyId === service.id}
                  type="button"
                  onClick={() => remove(service)}
                >
                  {busyId === service.id ? (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  ) : (
                    <Trash2 aria-hidden className="size-4" />
                  )}
                </button>
                {openMetricsId === service.id ? (
                  <div className="basis-full rounded-xl bg-mist px-3 py-2.5">
                    {metrics ? (
                      <MetricsPanel metrics={metrics} />
                    ) : (
                      <p className="text-xs text-muted">
                        {t('svc.mine.loading')}
                      </p>
                    )}
                  </div>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
