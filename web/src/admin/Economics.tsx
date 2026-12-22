import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { SaveStatus } from '../components/ui/SaveStatus.tsx'
import { useLocale, useT } from '../hooks/useLocale.ts'
import { htmlLang } from '../lib/i18n.ts'
import { useAutosave } from '../lib/useAutosave.ts'
import {
  type AdminAssumptions,
  type AdminEconomics,
  getAdminEconomics,
  saveAdminEconomics,
} from './api.ts'

const FIELDS = {
  market: ['monthlyPriceUsd', 'hiringSharePct', 'reachSharePct'],
  unit: [
    'monthlyPriceUsd',
    'grossMarginPct',
    'monthlyChurnPct',
    'acquisitionSpendUsd',
    'newPayingCompanies',
  ],
} as const satisfies Record<string, readonly (keyof AdminAssumptions)[]>

const TERMS = [
  'tam',
  'sam',
  'som',
  'ltv',
  'cac',
  'ratio',
  'payback',
  'churn',
  'margin',
  'mrr',
] as const

export type EconomicsPart = keyof typeof FIELDS | 'improve' | 'glossary'

const REFRESH_MS = 60_000

const isPercent = (key: keyof AdminAssumptions) => key.endsWith('Pct')

interface Props {
  part: EconomicsPart
  onFail: (cause: unknown) => void
}

export function Economics({ part, onFail }: Props) {
  const [report, setReport] = useState<AdminEconomics | null>(null)
  const t = useT()

  useEffect(() => {
    const load = () => getAdminEconomics().then(setReport).catch(onFail)
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => clearInterval(timer)
  }, [onFail])

  if (!report)
    return <p className="text-xs text-muted">{t('applications.loading')}</p>

  return (
    <Loaded report={report} part={part} onFail={onFail} onSaved={setReport} />
  )
}

function Loaded({
  report,
  part,
  onFail,
  onSaved,
}: Props & {
  report: AdminEconomics
  onSaved: (report: AdminEconomics) => void
}) {
  const t = useT()
  const lang = htmlLang(useLocale())
  const format = useMemo(() => {
    const whole = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 })
    const one = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 })
    return {
      whole: (value: number) => whole.format(value),
      one: (value: number) => one.format(value),
      usd: (value: number) => `US$ ${whole.format(value)}`,
    }
  }, [lang])
  /* Texto y no número: un campo vacío a medio escribir no se guarda como 0. */
  const [draft, setDraft] = useState(
    () =>
      Object.fromEntries(
        Object.entries(report.assumptions).map(([k, v]) => [k, String(v)]),
      ) as Record<keyof AdminAssumptions, string>,
  )
  const values = Object.fromEntries(
    Object.entries(draft).map(([k, v]) => [k, Number(v)]),
  ) as unknown as AdminAssumptions
  const valid = (Object.keys(draft) as (keyof AdminAssumptions)[]).every(
    (key) =>
      draft[key].trim() !== '' &&
      values[key] >= 0 &&
      (!isPercent(key) || values[key] <= 100),
  )
  const autosave = useAutosave({
    value: values,
    enabled: valid,
    save: (next) => saveAdminEconomics(next).then(onSaved),
    onError: onFail,
  })

  const { measured, fromData, ltvUsd, cacUsd, ltvToCac, paybackMonths } = report
  const effective = { ...report.assumptions, ...fromData }
  const dash = (value: number | null, show: (n: number) => string) =>
    value === null ? '—' : show(value)
  const revenue = [
    `$U ${format.whole(measured.revenueUyu)}`,
    measured.revenueUsd ? format.usd(measured.revenueUsd) : '',
  ]
    .filter(Boolean)
    .join(' + ')
  const current: Record<(typeof TERMS)[number], string> = {
    tam: format.usd(report.tam.annualUsd),
    sam: format.usd(report.sam.annualUsd),
    som: format.usd(report.som.annualUsd),
    ltv: dash(ltvUsd, format.usd),
    cac: dash(cacUsd, format.usd),
    ratio: dash(ltvToCac, format.one),
    payback: dash(paybackMonths, (n) =>
      t('admin.econ.unit.months', { n: format.one(n) }),
    ),
    churn: `${format.one(effective.monthlyChurnPct)} %`,
    margin: `${format.one(effective.grossMarginPct)} %`,
    mrr: revenue,
  }

  if (part === 'glossary')
    return (
      <Box
        title={t('admin.econ.glossary')}
        note={t('admin.econ.glossary.note')}
      >
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {TERMS.map((term) => (
            <div
              className="rounded-xl border border-sky/70 px-3.5 py-3"
              key={term}
            >
              <dt className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-semibold text-ink">
                  {t(`admin.econ.term.${term}`)}
                </span>
                <span className="text-sm font-semibold tabular-nums text-ink">
                  {current[term]}
                </span>
              </dt>
              <dd className="mt-1 text-caption text-muted">
                {t(`admin.econ.term.${term}.def`)}
              </dd>
            </div>
          ))}
        </dl>
      </Box>
    )

  if (part === 'improve') {
    const tips: string[] = []
    if (!measured.hasPayments) tips.push(t('admin.econ.tip.noPayments'))
    if (cacUsd === null && ltvUsd !== null)
      tips.push(t('admin.econ.tip.cacCap', { n: format.usd(ltvUsd / 3) }))
    if (ltvToCac !== null && ltvToCac < 3)
      tips.push(t('admin.econ.tip.ratioLow'))
    if (paybackMonths !== null && paybackMonths > 12)
      tips.push(t('admin.econ.tip.paybackLong'))
    if (effective.monthlyChurnPct > 5) tips.push(t('admin.econ.tip.churnHigh'))
    if (measured.registeredCompanies < report.som.companies)
      tips.push(
        t('admin.econ.tip.somGap', {
          n: format.whole(measured.registeredCompanies),
          total: format.whole(report.som.companies),
        }),
      )
    const now = (
      ['companies', 'pro', 'premium', 'paying', 'revenue'] as const
    ).map((key) => ({
      label: t(`admin.econ.now.${key}`),
      value: {
        companies: format.whole(measured.registeredCompanies),
        pro: format.whole(measured.proCompanies),
        premium: format.whole(measured.premiumUsers),
        paying: format.whole(measured.payingCustomers),
        revenue,
      }[key],
    }))
    return (
      <Box title={t('admin.econ.improve')} note={t('admin.econ.improve.note')}>
        <Tiles tiles={now} />
        <ul className="mt-4 list-disc space-y-1.5 pl-4 text-xs text-soft">
          {tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </Box>
    )
  }

  const tiles =
    part === 'market'
      ? (['tam', 'sam', 'som'] as const).map((tier) => ({
          label: t(`admin.econ.market.${tier}`),
          value: current[tier],
          note: t('admin.econ.market.companies', {
            n: format.whole(report[tier].companies),
          }),
        }))
      : [
          { label: t('admin.econ.unit.ltv'), value: current.ltv },
          {
            label: t('admin.econ.unit.cac'),
            value: current.cac,
            note: cacUsd === null ? t('admin.econ.unit.noData') : undefined,
          },
          { label: t('admin.econ.unit.ratio'), value: current.ratio },
          { label: t('admin.econ.unit.payback'), value: current.payback },
        ]

  return (
    <Box
      title={t(part === 'market' ? 'admin.econ.market' : 'admin.econ.unit')}
      note={t(
        part === 'market' ? 'admin.econ.market.note' : 'admin.econ.unit.note',
      )}
    >
      <Tiles tiles={tiles} />

      {part === 'market' ? (
        <p className="mt-3 text-caption text-muted">
          <a
            className="text-link underline underline-offset-2"
            href={report.source.url}
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('admin.econ.market.source', {
              n: format.whole(report.source.companies),
              label: report.source.label,
            })}
          </a>{' '}
          {t('admin.econ.market.registered', {
            n: format.whole(measured.registeredCompanies),
          })}
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between gap-3">
        <h3 className="text-caption font-medium text-soft">
          {t('admin.econ.assumptions')}
        </h3>
        <SaveStatus onRetry={autosave.retry} state={autosave.state} />
      </div>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {FIELDS[part].map((key) => {
          const real = fromData[key]
          return (
            <label className="block text-caption text-muted" key={key}>
              {t(`admin.econ.field.${key}`)}
              {' · '}
              {t(
                real === undefined
                  ? 'admin.econ.assumed'
                  : 'admin.econ.measured',
              )}
              <input
                className="mt-1 w-full rounded-xl border border-sky/70 bg-mist px-3 py-2.5 text-sm tabular-nums text-ink focus:border-brand disabled:opacity-60"
                disabled={real !== undefined}
                inputMode="decimal"
                max={isPercent(key) ? 100 : undefined}
                min={0}
                step="any"
                type="number"
                value={real ?? draft[key]}
                onChange={(event) =>
                  setDraft((drafts) => ({
                    ...drafts,
                    [key]: event.target.value,
                  }))
                }
              />
            </label>
          )
        })}
      </div>
    </Box>
  )
}

function Box({
  title,
  note,
  children,
}: {
  title: string
  note: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-sky/70 bg-surface p-4">
      <h2 className="text-xs font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-0.5 text-caption text-muted">{note}</p>
      {children}
    </section>
  )
}

function Tiles({
  tiles,
}: {
  tiles: { label: string; value: string; note?: string }[]
}) {
  return (
    <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
      {tiles.map((tile) => (
        <div
          className="rounded-xl border border-sky/70 bg-surface px-3.5 py-3"
          key={tile.label}
        >
          <dt className="text-caption text-muted">{tile.label}</dt>
          <dd className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight text-ink">
            {tile.value}
          </dd>
          {tile.note ? (
            <dd className="text-caption text-muted tabular-nums">
              {tile.note}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  )
}
