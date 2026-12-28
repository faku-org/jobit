import { Loader2, Star, X } from '../lib/icons.tsx'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { rubroLabel } from '../lib/rubros.ts'
import {
  SERVICE_STATUS_LABEL,
  type ServiceStatus,
  grantBoost,
  grantOfferBoost,
  listBoostableOffers,
  listBoosts,
  revokeBoost,
  revokeOfferBoost,
} from './api.ts'

interface Props {
  onFail: (cause: unknown) => void
}

const DAY_OPTIONS = [7, 30, 90] as const

/** Una fila, sea de un servicio o de una oferta. */
interface Row {
  id: string
  title: string
  category: string
  status: ServiceStatus
  boost_until: string
  featured: boolean
  by: string
}

const SOURCES = {
  services: {
    tab: 'admin.boosts.services',
    empty: 'admin.boosts.empty',
    all: 'admin.boosts.allTitle',
    list: (): Promise<Row[]> =>
      listBoosts().then(({ services }) =>
        services.map((service) => ({
          ...service,
          by: `@${service.owner_handle}`,
        })),
      ),
    grant: grantBoost,
    revoke: revokeBoost,
  },
  offers: {
    tab: 'admin.boosts.offers',
    empty: 'admin.boosts.offersEmpty',
    all: 'admin.boosts.offersAll',
    list: (): Promise<Row[]> =>
      listBoostableOffers().then(({ offers }) =>
        offers.map((offer) => ({
          ...offer,
          status: 'published' as const,
          by: offer.company_name,
        })),
      ),
    grant: grantOfferBoost,
    revoke: revokeOfferBoost,
  },
} as const

type Kind = keyof typeof SOURCES

/** El estado se dice como lo dice el resto del panel: texto corto y color. */
const STATUS_BADGE: Record<ServiceStatus, string> = {
  draft: 'bg-wash text-muted',
  pending: 'bg-wash text-ink',
  published: 'bg-brand/15 text-ink',
  suspended: 'bg-wash text-muted',
}

/**
 * Destacados, a mano. Publicar es gratis: lo que se otorga acá es aparecer
 * antes en la lista, siempre marcado como destacado. Sin cobro todavía (ver
 * `api/src/boosts.ts`): el grant es el mismo y el día de vencimiento se ve en
 * la fila, porque un destacado vence solo y nadie tiene que acordarse de
 * apagarlo.
 */
export function Boosts({ onFail }: Props) {
  const t = useT()
  const [kind, setKind] = useState<Kind>('services')

  return (
    <>
      <div className="mb-3 flex gap-2">
        {(Object.keys(SOURCES) as Kind[]).map((value) => (
          <button
            key={value}
            aria-pressed={kind === value}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${kind === value ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
            type="button"
            onClick={() => setKind(value)}
          >
            {t(SOURCES[value].tab)}
          </button>
        ))}
      </div>
      {/* La key descarta las filas del otro tipo al cambiar. */}
      <BoostList key={kind} kind={kind} onFail={onFail} />
    </>
  )
}

function BoostList({ kind, onFail }: Props & { kind: Kind }) {
  const t = useT()
  const source = SOURCES[kind]
  const [services, setServices] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [daysById, setDaysById] = useState<Record<string, number>>({})

  const refresh = useCallback(() => {
    source
      .list()
      .then(setServices)
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [onFail, source])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const grant = (service: Row) => {
    setBusyId(service.id)
    source
      .grant(service.id, daysById[service.id] ?? 7)
      .then(() => {
        void refresh()
      })
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const revoke = (service: Row) => {
    setBusyId(service.id)
    source
      .revoke(service.id)
      .then(() => {
        void refresh()
      })
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const featured = services.filter((service) => service.featured)

  return (
    <>
      <p className="text-xs text-muted">{t('admin.boosts.lead')}</p>

      {loading ? (
        <p className="mt-6 text-xs text-muted">{t('panel.loading')}</p>
      ) : services.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {t(source.empty)}
        </p>
      ) : (
        <>
          <h2 className="mt-5 text-xs font-semibold tracking-tight text-ink">
            {t('admin.boosts.activeTitle')}
          </h2>
          {featured.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              {t('admin.boosts.activeEmpty')}
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {featured.map((service) => (
                <li
                  key={service.id}
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-sky/60 bg-surface px-3 py-2 text-xs"
                >
                  <Star
                    aria-hidden
                    className="size-3.5 shrink-0 fill-current text-brand"
                  />
                  <span className="min-w-0 truncate font-medium text-ink">
                    {service.title}
                  </span>
                  <span className="text-muted tabular-nums">
                    {t('admin.boosts.until', { date: service.boost_until })}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-5 text-xs font-semibold tracking-tight text-ink">
            {t(source.all)}
          </h2>
          <ul className="mt-2 space-y-2">
            {services.map((service) => (
              <li
                key={service.id}
                className="flex flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border border-sky/60 bg-surface px-3 py-2.5"
              >
                <span className="min-w-0 basis-full truncate text-sm text-ink">
                  {service.title}
                </span>
                <span className="text-xs text-muted">
                  {rubroLabel(service.category, service.category, t)}
                </span>
                <span
                  className={`rounded-lg px-1.5 py-0.5 text-caption font-medium ${STATUS_BADGE[service.status]}`}
                >
                  {t(SERVICE_STATUS_LABEL[service.status])}
                </span>
                <span className="text-xs text-muted">{service.by}</span>
                {service.featured ? (
                  <span className="text-xs text-muted tabular-nums">
                    {t('admin.boosts.until', { date: service.boost_until })}
                  </span>
                ) : null}
                <label className="sr-only" htmlFor={`boost-days-${service.id}`}>
                  {t('admin.boosts.days')}
                </label>
                <select
                  className="rounded-lg border border-sky/70 bg-surface px-2 py-1.5 text-xs text-ink"
                  id={`boost-days-${service.id}`}
                  value={daysById[service.id] ?? 7}
                  onChange={(event) =>
                    setDaysById((current) => ({
                      ...current,
                      [service.id]: Number(event.target.value),
                    }))
                  }
                >
                  {DAY_OPTIONS.map((days) => (
                    <option key={days} value={days}>
                      {t('admin.boosts.daysOption', { n: days })}
                    </option>
                  ))}
                </select>
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1.5 text-xs font-medium text-onpanel disabled:opacity-50"
                  disabled={busyId === service.id}
                  type="button"
                  onClick={() => grant(service)}
                >
                  {busyId === service.id ? (
                    <Loader2 aria-hidden className="size-3.5 animate-spin" />
                  ) : (
                    <Star aria-hidden className="size-3.5" />
                  )}
                  {service.featured
                    ? t('admin.boosts.extend')
                    : t('admin.boosts.grant')}
                </button>
                {service.featured ? (
                  <button
                    aria-label={t('admin.boosts.revokeAria', {
                      title: service.title,
                    })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-50"
                    disabled={busyId === service.id}
                    type="button"
                    onClick={() => revoke(service)}
                  >
                    <X aria-hidden className="size-3.5" />
                    {t('admin.boosts.revoke')}
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
