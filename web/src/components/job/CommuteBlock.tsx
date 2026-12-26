import {
  Bus,
  Car,
  Compass,
  ExternalLink,
  Loader2,
  Wallet,
} from '../../lib/icons.tsx'
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  COMMUTE_2026,
  type CommuteEstimate,
  commuteDestination,
  commuteEstimate,
  directionsUrl,
  formatFare,
  jobGeoPoint,
  uberUrl,
} from '../../lib/commute.ts'
import { formatPesos } from '../../lib/format.ts'
import type { Job } from '../../lib/types.ts'

interface CommuteBlockProps {
  job: Job
  /** En la isla de la ficha se pide la ubicación al tocar el botón que carga
   * este bloque; en el modal, recién al tocar "Calcular desde mi ubicación". */
  autoLocate?: boolean
}

type LocateState =
  | { kind: 'idle' }
  | { kind: 'loading' }
  | { kind: 'ready'; estimate: CommuteEstimate }
  | { kind: 'error'; reason: 'denied' | 'unavailable' }

const SECONDARY_LINK =
  'inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-sky/60 bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const PRIMARY_BUTTON =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand pointer-coarse:min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60'

const ROW =
  'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm'
const DETAIL = 'text-xs text-soft tabular-nums'
const LABEL = 'inline-flex items-center gap-1.5 font-medium text-ink'
const ICON = 'size-3.5 shrink-0 text-brand'

/**
 * Cómo llegar al trabajo: líneas de ómnibus y horario en Google Maps, tiempo y
 * costo estimados de ómnibus, auto y taxi, y el enlace a Uber.
 *
 * La ubicación de la persona se pide solo cuando toca el botón (o cuando llega
 * desde el botón de la ficha) y se usa en memoria para calcular la distancia;
 * no se guarda ni se manda a JobIt. Los enlaces externos abren la app elegida
 * recién con el toque.
 */
export function CommuteBlock({ job, autoLocate = false }: CommuteBlockProps) {
  const t = useT()
  const locale = useLocale()
  const headingId = useId()
  const geo = useMemo(() => jobGeoPoint(job), [job])
  const destination = useMemo(() => commuteDestination(job), [job])
  const [state, setState] = useState<LocateState>({ kind: 'idle' })
  const started = useRef(false)

  const locate = useCallback(() => {
    if (!geo) return
    if (
      typeof navigator === 'undefined' ||
      typeof navigator.geolocation?.getCurrentPosition !== 'function'
    ) {
      setState({ kind: 'error', reason: 'unavailable' })
      return
    }
    setState({ kind: 'loading' })
    const target = { lat: geo.lat, lng: geo.lng }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const estimate = commuteEstimate(
          {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
          target,
        )
        setState({ kind: 'ready', estimate })
      },
      (error) => {
        setState({
          kind: 'error',
          reason: error.code === 1 ? 'denied' : 'unavailable',
        })
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }, [geo])

  useEffect(() => {
    if (!autoLocate || !geo || started.current) return
    started.current = true
    locate()
  }, [autoLocate, geo, locate])

  if (job.remote === 'remote') return null
  if (!geo && !destination) return null

  const mapsTarget = geo ?? destination
  const transitHref = directionsUrl(mapsTarget, 'transit')
  const drivingHref = directionsUrl(mapsTarget, 'driving')
  const uberHref = geo
    ? uberUrl(geo, geo.label || job.company || job.title || 'JobIt')
    : null
  const fares = t('offer.commute.fares', {
    bus: formatFare(COMMUTE_2026.busFare, locale),
    taxiFlag: formatFare(COMMUTE_2026.taxiFlagDrop, locale),
    taxiFicha: formatFare(COMMUTE_2026.taxiPer100m, locale),
    fuel: formatFare(COMMUTE_2026.fuelPerLitre, locale),
  })

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-sky/50 bg-surface px-4 py-3.5"
    >
      <div className="flex items-center gap-2">
        <Bus aria-hidden className={`${ICON} size-4`} />
        <h3 className="text-sm font-semibold text-ink" id={headingId}>
          {t('offer.commute.title')}
        </h3>
      </div>

      {geo ? (
        <>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {t('offer.commute.privacy')}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              className={PRIMARY_BUTTON}
              disabled={state.kind === 'loading'}
              type="button"
              onClick={locate}
            >
              {state.kind === 'loading' ? (
                <Loader2 aria-hidden className="size-3.5 animate-spin" />
              ) : (
                <Compass aria-hidden className="size-3.5" />
              )}
              {state.kind === 'loading'
                ? t('offer.commute.locating')
                : t('offer.commute.fromHere')}
            </button>
          </div>

          {state.kind === 'ready' ? (
            <ul className="mt-3 space-y-1.5">
              <li className={ROW}>
                <span className={LABEL}>
                  <Bus aria-hidden className={ICON} />
                  {t('offer.commute.bus')}
                </span>
                <span className={DETAIL}>
                  {state.estimate.bus.tickets === 1
                    ? t('offer.commute.bus.one', {
                        minutes: state.estimate.bus.minutes,
                        cost: formatPesos(state.estimate.bus.cost, locale),
                      })
                    : t('offer.commute.bus.other', {
                        minutes: state.estimate.bus.minutes,
                        n: state.estimate.bus.tickets,
                        cost: formatPesos(state.estimate.bus.cost, locale),
                      })}
                </span>
              </li>
              <li className={ROW}>
                <span className={LABEL}>
                  <Car aria-hidden className={ICON} />
                  {t('offer.commute.car')}
                </span>
                <span className={DETAIL}>
                  {t('offer.commute.carMeta', {
                    minutes: state.estimate.car.minutes,
                    cost: formatPesos(state.estimate.car.cost, locale),
                  })}
                </span>
              </li>
              <li className={ROW}>
                <span className={LABEL}>
                  <Wallet aria-hidden className={ICON} />
                  {t('offer.commute.taxi')}
                </span>
                <span className={DETAIL}>
                  {t('offer.commute.taxiMeta', {
                    minutes: state.estimate.taxi.minutes,
                    cost: formatPesos(state.estimate.taxi.cost, locale),
                  })}
                </span>
              </li>
            </ul>
          ) : null}

          {state.kind === 'error' ? (
            <p className="mt-2 text-xs text-ink" role="alert">
              {t(
                state.reason === 'denied'
                  ? 'offer.commute.errorDenied'
                  : 'offer.commute.errorUnavailable',
              )}
            </p>
          ) : null}
        </>
      ) : (
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {t('offer.commute.noGeo')}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <a
          className={SECONDARY_LINK}
          href={transitHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Bus aria-hidden className="size-3.5 shrink-0" />
          {t('offer.commute.transitLink')}
          <ExternalLink aria-hidden className="size-3 shrink-0" />
        </a>
        <a
          className={SECONDARY_LINK}
          href={drivingHref}
          rel="noopener noreferrer"
          target="_blank"
        >
          <Car aria-hidden className="size-3.5 shrink-0" />
          {t('offer.commute.drivingLink')}
          <ExternalLink aria-hidden className="size-3 shrink-0" />
        </a>
        {uberHref ? (
          <a
            className={SECONDARY_LINK}
            href={uberHref}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('offer.commute.uberLink')}
            <ExternalLink aria-hidden className="size-3 shrink-0" />
          </a>
        ) : null}
      </div>

      <p className="mt-2 text-caption leading-relaxed text-faint">{fares}</p>
    </section>
  )
}
