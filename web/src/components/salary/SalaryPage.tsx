import {
  Bus,
  Calculator,
  Car,
  Footprints,
  Info,
  Wallet,
  type IconComponent,
} from '../../lib/icons.tsx'
import { type ReactNode, useEffect, useId, useMemo, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { formatPesos } from '../../lib/format.ts'
import { loadJob, readJob } from '../../lib/jobsCache.ts'
import { compareOffers, MAX_COLUMNS } from '../../lib/salary/compare.ts'
import {
  type CommuteMode,
  type SalaryEstimate,
  estimateSalary,
} from '../../lib/salary/estimate.ts'
import { PARAMS_YEAR } from '../../lib/salary/params-2026.ts'
import {
  readSalarySettings,
  writeSalarySettings,
} from '../../lib/salary/settings.ts'
import { fieldClass } from '../../lib/styles.ts'
import type { Job } from '../../lib/types.ts'
import { PageHeader } from '../page/PageHeader.tsx'
import { Tabs } from '../ui/Tabs.tsx'

type Area = 'calc' | 'compare'

interface SalaryPageProps {
  /** El sueldo que trae la ficha de la oferta, si publica uno en pesos. */
  seed: number | null
  /** Las guardadas, en el orden en que se guardaron. Desde Guardadas llega la
   * selección para comparar, no todas. */
  savedIds: readonly string[]
  /** El área con la que abre: `compare` cuando viene de Guardadas. */
  initialArea?: Area
  onBack: () => void
}

/** Una cifra del formulario: solo dígitos, con tope para que un 9 pegado no
 * arme una cuenta absurda. */
const digits = (value: string, max: number): number => {
  const parsed = Number.parseInt(value.replace(/\D/g, ''), 10)
  return Number.isFinite(parsed) ? Math.min(parsed, max) : 0
}

/** Los decimales del consumo se escriben con coma o con punto. */
const decimal = (value: string, max: number): number => {
  const parsed = Number.parseFloat(value.replace(',', '.'))
  return Number.isFinite(parsed) ? Math.min(Math.max(parsed, 0), max) : 0
}

const percent = (rate: number): string =>
  `${(rate * 100).toLocaleString('es-UY', { maximumFractionDigits: 2 })} %`

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="text-sm font-medium text-ink" htmlFor={id}>
        {label}
      </label>
      {children}
      {hint ? (
        <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  )
}

function MoneyField({
  id,
  label,
  hint,
  value,
  max,
  suffix,
  onChange,
}: {
  id: string
  label: string
  hint?: string
  value: string
  max: number
  suffix?: string
  onChange: (value: string) => void
}) {
  return (
    <Field hint={hint} id={id} label={label}>
      <div className="mt-1.5 flex items-center gap-2">
        <input
          className={`${fieldClass} px-3 py-2 tabular-nums`}
          id={id}
          inputMode="numeric"
          type="text"
          value={value}
          onChange={(event) =>
            onChange(
              String(digits(event.target.value, max)).replace(/^0+(?=\d)/, ''),
            )
          }
        />
        {suffix ? (
          <span className="shrink-0 text-xs text-muted">{suffix}</span>
        ) : null}
      </div>
    </Field>
  )
}

/** Sí y no como dos botones, que es más rápido que abrir una lista. */
function Choice({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string
  hint?: string
  value: string
  options: { value: string; label: string; icon?: IconComponent }[]
  onChange: (value: string) => void
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option.value === value
          return (
            <label
              key={option.value}
              className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
                active
                  ? 'border-panel bg-panel text-onpanel'
                  : 'border-sky/60 text-ink hover:border-brand hover:bg-mist'
              }`}
            >
              <input
                checked={active}
                className="sr-only"
                name={name}
                type="radio"
                value={option.value}
                onChange={() => onChange(option.value)}
              />
              {option.icon ? (
                <option.icon aria-hidden className="size-3.5 shrink-0" />
              ) : null}
              {option.label}
            </label>
          )
        })}
      </div>
      {hint ? (
        <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
    </fieldset>
  )
}

/** El desglose de una estimación, como filas de nombre y monto. */
function Breakdown({ estimate }: { estimate: SalaryEstimate }) {
  const t = useT()
  const rows: {
    key: string
    label: string
    value: number
    strong?: boolean
  }[] = [
    { key: 'nominal', label: t('net.row.nominal'), value: estimate.nominal },
    { key: 'bps', label: t('net.row.bps'), value: -estimate.bps },
    { key: 'frl', label: t('net.row.frl'), value: -estimate.frl },
    {
      key: 'fonasa',
      label: t('net.row.fonasa', { rate: percent(estimate.fonasaRate) }),
      value: -estimate.fonasa,
    },
    { key: 'irpf', label: t('net.row.irpf'), value: -estimate.irpf },
    {
      key: 'liquid',
      label: t('net.row.net'),
      value: estimate.net,
      strong: true,
    },
    {
      key: 'commute',
      label: t('net.row.commute'),
      value: -estimate.commute,
    },
    {
      key: 'left',
      label: t('net.row.left'),
      value: estimate.left,
      strong: true,
    },
  ]

  return (
    <dl className="divide-y divide-sky/40">
      {rows.map((row) => (
        <div
          key={row.key}
          className={`flex items-baseline justify-between gap-3 py-1.5 ${
            row.strong ? 'text-ink' : 'text-soft'
          }`}
        >
          <dt className={`text-sm ${row.strong ? 'font-semibold' : ''}`}>
            {row.label}
          </dt>
          <dd
            aria-live={row.key === 'left' ? 'polite' : undefined}
            className={`text-sm tabular-nums ${
              row.strong ? 'font-semibold' : ''
            }`}
          >
            {formatPesos(row.value)}
          </dd>
        </div>
      ))}
    </dl>
  )
}

const SOURCES: { key: MessageKey; href: string }[] = [
  {
    key: 'net.source.bpc',
    href: 'https://www.impo.com.uy/bases/decretos/11-2026',
  },
  {
    key: 'net.source.bps',
    href: 'https://www.bps.gub.uy/5478/valores-actuales.html',
  },
  {
    key: 'net.source.irpf',
    href: 'https://www.bps.gub.uy/23860/2026---comunicado-r-5---valores-escalas-irpf-2026.html',
  },
  {
    key: 'net.source.dgi',
    href: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/irpf-para-trabajadores-dependientes',
  },
  {
    key: 'net.source.bus',
    href: 'https://www.montevideo.gub.uy/tipo/area-tematica/sistema-de-transporte-metropolitano/tarifas-del-transporte-colectivo-urbano',
  },
  {
    key: 'net.source.fuel',
    href: 'https://www.gub.uy/ministerio-industria-energia-mineria/comunicacion/noticias/baja-38-precio-nafta-gasoil-se-mantiene-sin-cambios-diciembre',
  },
]

/**
 * Del nominal al líquido y el viaje al trabajo descontado, con la misma cuenta
 * para cada oferta guardada. Es una página propia (`?view=salary`) y se abre
 * desde la ficha de una oferta. El nominal es de cada oferta y no se guarda;
 * la situación familiar y el viaje se recuerdan en este navegador para la
 * próxima y para mostrar el líquido directo en la ficha.
 */
export function SalaryPage({
  seed,
  savedIds,
  initialArea = 'calc',
  onBack,
}: SalaryPageProps) {
  const t = useT()
  const [area, setArea] = useState<Area>(initialArea)
  const [nominal, setNominal] = useState(seed === null ? '' : String(seed))
  /** Lo último que se usó en esta calculadora, si se usó alguna vez. */
  const [saved] = useState(() => readSalarySettings())
  const [spouse, setSpouse] = useState<'no' | 'yes'>(
    saved.spouse ? 'yes' : 'no',
  )
  const [children, setChildren] = useState(String(saved.children))
  const [mode, setMode] = useState<CommuteMode>(saved.commute.mode)
  const [trips, setTrips] = useState(String(saved.commute.tripsPerDay))
  const [days, setDays] = useState(String(saved.commute.daysPerMonth))
  const [km, setKm] = useState(String(saved.commute.kmPerDay))
  const [consumption, setConsumption] = useState(
    String(saved.commute.litresPer100Km),
  )

  /** Autosave: cada cambio queda para la próxima visita y para la ficha. */
  useEffect(() => {
    writeSalarySettings({
      spouse: spouse === 'yes',
      children: digits(children, 12),
      commute: {
        mode,
        tripsPerDay: digits(trips, 6),
        daysPerMonth: digits(days, 31),
        kmPerDay: digits(km, 500),
        litresPer100Km: decimal(consumption, 30),
      },
    })
  }, [spouse, children, mode, trips, days, km, consumption])

  /** Las guardadas se piden de a una: las que ya pasaron por una lista salen
   * de memoria y las demás vuelven del servidor. */
  const savedKey = savedIds.join(',')
  const [savedJobs, setSavedJobs] = useState<Job[]>(() =>
    savedIds.flatMap((id) => {
      const cached = readJob(id)
      return cached ? [cached] : []
    }),
  )
  const [loading, setLoading] = useState(savedIds.length > 0)

  useEffect(() => {
    if (savedKey === '') {
      setSavedJobs([])
      setLoading(false)
      return
    }

    let cancelled = false
    const ids = savedKey.split(',')
    setLoading(true)
    Promise.allSettled(ids.map((id) => loadJob(id)))
      .then((results) => {
        if (cancelled) return
        setSavedJobs(
          results.flatMap((result) =>
            result.status === 'fulfilled' ? [result.value] : [],
          ),
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [savedKey])

  const input = useMemo(
    () => ({
      spouse: spouse === 'yes',
      children: digits(children, 12),
      commute: {
        mode,
        tripsPerDay: digits(trips, 6),
        daysPerMonth: digits(days, 31),
        kmPerDay: digits(km, 500),
        litresPer100Km: decimal(consumption, 30),
      },
    }),
    [spouse, children, mode, trips, days, km, consumption],
  )

  const estimate = estimateSalary({
    ...input,
    nominal: digits(nominal, 10_000_000),
  })
  const comparison = useMemo(
    () => compareOffers(savedJobs, input),
    [savedJobs, input],
  )

  return (
    <div className="mt-6 space-y-5">
      <PageHeader
        icon={<Calculator aria-hidden className="size-5" />}
        lead={t('net.lead')}
        title={t('net.title')}
        onBack={onBack}
      />

      <p className="flex items-start gap-2 rounded-xl border border-sky/50 bg-surface px-3 py-2.5 text-xs leading-relaxed text-muted">
        <Info aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand" />
        {t('net.privacy')}
      </p>

      <Tabs
        label={t('net.areas')}
        layoutId="salary-area"
        options={[
          {
            value: 'calc' as const,
            label: t('net.area.calc'),
            icon: Calculator,
          },
          {
            value: 'compare' as const,
            label: t('net.area.compare'),
            icon: Wallet,
          },
        ]}
        value={area}
        onChange={setArea}
      />

      {area === 'calc' ? (
        <div className="space-y-5">
          <section className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              {t('net.form.title')}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <MoneyField
                hint={t('net.nominalHint')}
                id="salary-nominal"
                label={t('net.nominal')}
                max={10_000_000}
                value={nominal}
                onChange={setNominal}
              />
              <MoneyField
                hint={t('net.childrenHint')}
                id="salary-children"
                label={t('net.children')}
                max={12}
                value={children}
                onChange={setChildren}
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Choice
                hint={t('net.spouseHint')}
                label={t('net.spouse')}
                options={[
                  { value: 'no', label: t('net.no') },
                  { value: 'yes', label: t('net.yes') },
                ]}
                value={spouse}
                onChange={(value) => setSpouse(value === 'yes' ? 'yes' : 'no')}
              />
              <Choice
                hint={t('net.commuteHint')}
                label={t('net.commute')}
                options={[
                  {
                    value: 'none',
                    label: t('net.mode.none'),
                    icon: Footprints,
                  },
                  { value: 'bus', label: t('net.mode.bus'), icon: Bus },
                  { value: 'car', label: t('net.mode.car'), icon: Car },
                ]}
                value={mode}
                onChange={(value) => setMode(value as CommuteMode)}
              />
            </div>

            {mode === 'bus' ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <MoneyField
                  hint={t('net.tripsHint')}
                  id="salary-trips"
                  label={t('net.trips')}
                  max={6}
                  value={trips}
                  onChange={setTrips}
                />
                <MoneyField
                  hint={t('net.daysHint')}
                  id="salary-days"
                  label={t('net.days')}
                  max={31}
                  value={days}
                  onChange={setDays}
                />
              </div>
            ) : null}

            {mode === 'car' ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <MoneyField
                  hint={t('net.kmHint')}
                  id="salary-km"
                  label={t('net.km')}
                  max={500}
                  value={km}
                  onChange={setKm}
                />
                <MoneyField
                  hint={t('net.daysHint')}
                  id="salary-car-days"
                  label={t('net.days')}
                  max={31}
                  value={days}
                  onChange={setDays}
                />
                <Field
                  hint={t('net.consumptionHint')}
                  id="salary-consumption"
                  label={t('net.consumption')}
                >
                  <input
                    className={`${fieldClass} mt-1.5 px-3 py-2 tabular-nums`}
                    id="salary-consumption"
                    inputMode="decimal"
                    type="text"
                    value={consumption}
                    onChange={(event) => setConsumption(event.target.value)}
                  />
                </Field>
              </div>
            ) : null}
          </section>

          <section className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-sm font-semibold tracking-tight text-ink">
              {t('net.result.title')}
            </h2>
            <p className="mt-1 mb-3 text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {formatPesos(estimate.left)}
            </p>
            <Breakdown estimate={estimate} />
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {t('net.estimate', { year: PARAMS_YEAR })}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {t('net.notCovered')}
            </p>
          </section>

          <details className="rounded-2xl border border-sky/50 bg-surface">
            <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ink">
              {t('net.sources')}
            </summary>
            <ul className="space-y-1 border-t border-sky/40 px-4 py-3 text-xs">
              {SOURCES.map((source) => (
                <li key={source.key}>
                  <a
                    className="text-link hover:text-ink"
                    href={source.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {t(source.key)}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      ) : (
        <CompareSection
          comparison={comparison}
          limit={MAX_COLUMNS}
          loading={loading}
          savedCount={savedIds.length}
        />
      )}
    </div>
  )
}

function CompareSection({
  comparison,
  loading,
  savedCount,
  limit,
}: {
  comparison: ReturnType<typeof compareOffers>
  loading: boolean
  savedCount: number
  limit: number
}) {
  const t = useT()
  const { offers, skipped } = comparison

  if (loading) {
    return (
      <p className="text-sm text-muted" role="status">
        {t('net.compare.loading')}
      </p>
    )
  }

  if (offers.length === 0) {
    return (
      <div className="rounded-2xl border border-sky/60 border-dashed px-4 py-6 text-center">
        <p className="text-sm font-medium text-ink">{t('net.compare.empty')}</p>
        {savedCount > 0 ? (
          <p className="mt-1 text-xs text-muted">{t('net.compare.missing')}</p>
        ) : null}
      </div>
    )
  }

  const rows: {
    key: string
    label: string
    of: (e: SalaryEstimate) => number
  }[] = [
    { key: 'nominal', label: t('net.row.nominal'), of: (e) => e.nominal },
    {
      key: 'contributions',
      label: t('net.row.contributions'),
      of: (e) => -(e.bps + e.frl + e.fonasa),
    },
    { key: 'irpf', label: t('net.row.irpf'), of: (e) => -e.irpf },
    { key: 'net', label: t('net.row.net'), of: (e) => e.net },
    { key: 'commute', label: t('net.row.commute'), of: (e) => -e.commute },
    { key: 'left', label: t('net.row.left'), of: (e) => e.left },
  ]

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-muted">
        {t('net.compare.lead', { n: limit })}
      </p>
      <div className="overflow-x-auto rounded-2xl border border-sky/50 bg-surface shadow-[var(--shadow-card)]">
        <table className="w-full min-w-3xl border-collapse text-sm">
          <caption className="sr-only">{t('net.compare.caption')}</caption>
          <thead>
            <tr className="border-b border-sky/40">
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                {t('net.compare.offer')}
              </th>
              {offers.map((entry) => (
                <th
                  key={entry.job.id}
                  className="px-4 py-3 text-left align-bottom"
                  scope="col"
                >
                  <span className="block text-xs font-semibold text-ink">
                    {entry.job.title}
                  </span>
                  <span className="block text-xs font-normal text-muted">
                    {entry.job.company ?? ''}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.key}
                className={`border-b border-sky/30 last:border-0 ${
                  row.key === 'left' ? 'bg-mist/60' : ''
                }`}
              >
                <th
                  className="px-4 py-2 text-left text-xs font-medium text-soft"
                  scope="row"
                >
                  {row.label}
                </th>
                {offers.map((entry) => (
                  <td
                    key={entry.job.id}
                    className={`px-4 py-2 tabular-nums ${
                      row.key === 'left'
                        ? 'font-semibold text-ink'
                        : 'text-soft'
                    }`}
                  >
                    {formatPesos(row.of(entry.estimate))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {skipped.length > 0 ? (
        <p className="text-xs leading-relaxed text-muted">
          {t('net.compare.skipped', { n: skipped.length })}
        </p>
      ) : null}
      <ul className="space-y-1 text-xs text-muted">
        {skipped.map((job) => (
          <li key={job.id} className="truncate">
            {job.title}
            {job.company ? ` · ${job.company}` : ''}
          </li>
        ))}
      </ul>
    </div>
  )
}
