import { Compass, Wallet, X } from '../../lib/icons.tsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { JobsQueryOptions } from '../../lib/api.ts'
import { pluralOffers } from '../../lib/format.ts'
import {
  type MapBounds,
  type MapCompany,
  type MapGeo,
  type MapJob,
  aggregateCompanies,
  distanceKm,
  filterMapJobs,
  hasSalaryRange,
} from '../../lib/mapSearch.ts'
import { MAP_HAS_OWN_STYLES } from '../../lib/mapConfig.ts'
import { EMPTY_SALARY, type SalaryPreference } from '../../lib/types.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { useMapJobs } from '../../hooks/useMapJobs.ts'
import { SalaryRange } from '../profile/SalaryRange.tsx'
import { ErrorState, JobListSkeleton } from '../board/States.tsx'
import { MapJobRow } from './MapJobRow.tsx'
import { type MapFocusJob, SearchMap } from './SearchMap.tsx'

const RADII = [5, 10, 25, 50] as const
const PAGE_ROWS = 40
const ROW_STEP = 60

type LocationError = 'denied' | 'error' | 'unavailable' | null

interface SearchPanelProps {
  /** La misma consulta del tablero (filtros, preferencias, orden). */
  query: JobsQueryOptions
  saved: ReadonlySet<string>
  applied: ReadonlySet<string>
  dismissed: ReadonlySet<string>
  openJobId: string | null
  onToggleSaved: (id: string) => void
  onToggleDismissed: (id: string) => void
  onOpenJob: (id: string) => void
  onFilterCompany: (slug: string) => void
}

const toggleButtonClass = (active: boolean): string =>
  `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors max-md:min-h-11 ${
    active
      ? 'border-panel bg-panel text-onpanel'
      : 'border-sky/60 bg-surface text-muted hover:border-brand hover:text-ink'
  }`

/**
 * Modo mapa de Ofertas: heat map de ofertas y clusters de empresas a la
 * izquierda/derecha, con una lista compacta sincronizada. Los filtros de
 * cercanía y sueldo se aplican en el navegador sobre los puntos; el origen de
 * la persona no viaja a la API ni a los mosaicos.
 */
export function SearchPanel({
  query,
  saved,
  applied,
  dismissed,
  openJobId,
  onToggleSaved,
  onToggleDismissed,
  onOpenJob,
  onFilterCompany,
}: SearchPanelProps) {
  const t = useT()
  const locale = useLocale()
  const [area, setArea] = useState<MapBounds | null>(null)
  const [origin, setOrigin] = useState<MapGeo | null>(null)
  const [radiusKm, setRadiusKm] = useState<number>(10)
  const [salary, setSalary] = useState<SalaryPreference>(EMPTY_SALARY)
  const [rangesOpen, setRangesOpen] = useState(false)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<LocationError>(null)
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [focusJob, setFocusJob] = useState<MapFocusJob | null>(null)
  const [selectedCompany, setSelectedCompany] = useState<MapCompany | null>(
    null,
  )
  const [shown, setShown] = useState(PAGE_ROWS)
  const [mapReadyOnce, setMapReadyOnce] = useState(false)
  const wantScrollRef = useRef(false)
  const salaryActive = hasSalaryRange(salary)

  const mapQuery = area ? { ...query, bbox: area } : query
  const map = useMapJobs(mapQuery, true)

  const visibleJobs = useMemo(() => {
    const kept = map.jobs.filter((job) => !dismissed.has(job.id))
    return filterMapJobs(kept, { origin, radiusKm, salary })
  }, [map.jobs, dismissed, origin, radiusKm, salary])
  const companies = useMemo(
    () => aggregateCompanies(visibleJobs),
    [visibleJobs],
  )

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    setShown(PAGE_ROWS)
  }, [map.jobs, dismissed, origin, radiusKm, salary])

  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect
    if (map.status === 'ready') setMapReadyOnce(true)
  }, [map.status])

  useEffect(() => {
    if (!selectedJobId) return
    const index = visibleJobs.findIndex((job) => job.id === selectedJobId)
    if (index < 0) {
      // eslint-disable-next-line react/set-state-in-effect
      setSelectedJobId(null)
      return
    }
    if (index >= shown) {
      setShown(index + 10)
      return
    }
    if (!wantScrollRef.current) return
    wantScrollRef.current = false
    requestAnimationFrame(() => {
      document
        .getElementById(`map-job-${selectedJobId}`)
        ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    })
  }, [selectedJobId, visibleJobs, shown])

  useEffect(() => {
    if (
      selectedCompany &&
      !companies.some((company) => company.slug === selectedCompany.slug)
    )
      // eslint-disable-next-line react/set-state-in-effect
      setSelectedCompany(null)
  }, [companies, selectedCompany])

  const locate = () => {
    setLocationError(null)
    if (!('geolocation' in navigator)) {
      setLocationError('unavailable')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setOrigin({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocating(false)
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED ? 'denied' : 'error',
        )
        setLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 300_000 },
    )
  }

  const clearOrigin = () => {
    setOrigin(null)
    setLocationError(null)
  }

  const selectJob = (job: MapJob, scroll: boolean) => {
    wantScrollRef.current = scroll
    setSelectedCompany(null)
    setSelectedJobId(job.id)
    if (scroll) setFocusJob({ id: job.id, at: Date.now() })
  }

  const hoverJob = (job: MapJob) => {
    wantScrollRef.current = false
    setSelectedJobId(job.id)
  }

  const selectCompany = (company: MapCompany) => {
    setSelectedJobId(null)
    setSelectedCompany(company)
  }

  const controls = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        aria-pressed={origin !== null}
        className={toggleButtonClass(origin !== null)}
        type="button"
        onClick={origin ? clearOrigin : locate}
      >
        <Compass aria-hidden className="size-3.5" />
        {locating
          ? t('map.near.locating')
          : origin
            ? t('map.near.clear')
            : t('map.near')}
      </button>

      {origin ? (
        <label className="inline-flex items-center gap-1.5 text-xs text-muted">
          {t('map.near.radius')}
          <select
            className="rounded-lg border border-sky/60 bg-surface px-2 py-1.5 text-xs text-ink transition-colors hover:border-brand focus:border-brand focus:outline-none max-md:min-h-11"
            value={radiusKm}
            onChange={(event) => setRadiusKm(Number(event.target.value))}
          >
            {RADII.map((km) => (
              <option key={km} value={km}>
                {t('map.km', { km })}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <button
        aria-expanded={rangesOpen}
        className={toggleButtonClass(salaryActive)}
        type="button"
        onClick={() => setRangesOpen((open) => !open)}
      >
        <Wallet aria-hidden className="size-3.5" />
        {t('map.salary')}
      </button>

      {area ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-sky/40 px-2.5 py-1 text-xs font-medium text-ink">
          {t('map.area.active')}
          <button
            aria-label={t('map.area.clear')}
            className="relative -my-1 -mr-1.5 grid size-7 place-items-center rounded-full text-muted transition-colors after:absolute after:-inset-1.5 pointer-coarse:after:-inset-2 hover:bg-surface hover:text-ink"
            type="button"
            onClick={() => setArea(null)}
          >
            <X aria-hidden className="size-3" />
          </button>
        </span>
      ) : null}
    </div>
  )

  return (
    <div className="mt-4">
      {controls}

      {rangesOpen ? (
        <div className="mt-3 rounded-2xl border border-sky/50 bg-surface p-4 shadow-[var(--shadow-hairline)]">
          <SalaryRange tone="surface" value={salary} onChange={setSalary} />
          {salaryActive ? (
            <button
              className="mt-2 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
              type="button"
              onClick={() => setSalary(EMPTY_SALARY)}
            >
              {t('map.salary.clear')}
            </button>
          ) : null}
        </div>
      ) : null}

      {locationError ? (
        <p
          className="mt-2 px-1 text-xs leading-relaxed text-danger"
          role="status"
        >
          {t(
            locationError === 'denied'
              ? 'map.near.denied'
              : locationError === 'unavailable'
                ? 'map.near.unavailable'
                : 'map.near.error',
          )}
        </p>
      ) : null}
      {origin ? (
        <p
          className="mt-2 px-1 text-xs leading-relaxed text-muted"
          role="status"
        >
          {t('map.near.using')} · {t('map.near.km', { km: radiusKm })}
        </p>
      ) : null}

      {map.status === 'loading' && !mapReadyOnce ? (
        <div className="mt-4">
          <JobListSkeleton />
        </div>
      ) : map.status === 'error' && map.error ? (
        <div className="mt-4">
          <ErrorState
            title={t('map.error.title')}
            message={map.error}
            onRetry={map.retry}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-start">
          <div className="min-w-0 lg:sticky lg:top-[calc(6.5rem+env(safe-area-inset-top))] lg:col-start-2 lg:row-start-1">
            <div className="h-[58svh] min-h-[20rem] max-h-[32rem] lg:h-[calc(100dvh-9rem)] lg:min-h-[28rem] lg:max-h-[42rem]">
              <SearchMap
                area={area}
                companies={companies}
                focusJob={focusJob}
                jobs={visibleJobs}
                selectedJobId={openJobId ?? selectedJobId}
                onAreaChange={setArea}
                onSelectCompany={selectCompany}
                onSelectJob={(job) => selectJob(job, true)}
              >
                {selectedCompany ? (
                  <div className="absolute top-14 left-3 z-20 w-[min(18rem,calc(100%-1.5rem))] rounded-xl border border-sky/60 bg-surface p-3 shadow-[var(--shadow-panel)]">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {selectedCompany.name}
                        </p>
                        <p className="text-xs text-muted">
                          {selectedCompany.count === 1
                            ? t('map.company.countOne')
                            : t('map.company.count', {
                                n: selectedCompany.count,
                              })}
                        </p>
                      </div>
                      <button
                        aria-label={t('map.company.close')}
                        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink"
                        type="button"
                        onClick={() => setSelectedCompany(null)}
                      >
                        <X aria-hidden className="size-4" />
                      </button>
                    </div>
                    <button
                      className="mt-2 w-full rounded-xl border border-sky/70 bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist max-md:min-h-11"
                      type="button"
                      onClick={() => {
                        onFilterCompany(selectedCompany.slug)
                        setSelectedCompany(null)
                      }}
                    >
                      {t('map.company.view', { name: selectedCompany.name })}
                    </button>
                  </div>
                ) : null}
              </SearchMap>
            </div>
            <p className="mt-2 px-1 text-caption leading-relaxed text-faint">
              {t(MAP_HAS_OWN_STYLES ? 'map.notice.own' : 'map.notice.tiles')}
            </p>
          </div>

          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 px-1 text-xs text-muted">
              {map.status === 'ready' || map.status === 'loading' ? (
                <span>
                  {pluralOffers(visibleJobs.length, locale)} · {t('map.onMap')}
                </span>
              ) : null}
              {origin ? (
                <span>· {t('map.near.km', { km: radiusKm })}</span>
              ) : null}
            </div>

            {visibleJobs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-sky bg-surface/60 px-6 py-12 text-center">
                <p className="text-lead font-medium text-ink">
                  {t('map.empty.title')}
                </p>
                <p className="mt-1 text-sm text-muted">{t('map.empty.hint')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {visibleJobs.slice(0, shown).map((job) => (
                  <MapJobRow
                    key={job.id}
                    applied={applied.has(job.id)}
                    distance={
                      origin
                        ? distanceKm(origin, { lat: job.lat, lng: job.lng })
                        : null
                    }
                    job={job}
                    saved={saved.has(job.id)}
                    selected={selectedJobId === job.id || openJobId === job.id}
                    onHover={hoverJob}
                    onOpen={(jobToOpen) => {
                      selectJob(jobToOpen, false)
                      onOpenJob(jobToOpen.id)
                    }}
                    onSelect={(jobToSelect) => selectJob(jobToSelect, true)}
                    onToggleDismissed={onToggleDismissed}
                    onToggleSaved={onToggleSaved}
                  />
                ))}
                {shown < visibleJobs.length ? (
                  <button
                    className="w-full rounded-xl border border-sky/70 bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-mist max-md:min-h-11"
                    type="button"
                    onClick={() => setShown((value) => value + ROW_STEP)}
                  >
                    {t('board.more')}
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
