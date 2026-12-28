import {
  BCU_RATES,
  type CurrencyId,
  INDICATORS,
  INDICATORS_VERIFIED,
  INDICATOR_CARDS,
  type Indicator,
  type IndicatorCardId,
  type IndicatorId,
  type IndicatorSection,
  type IndicatorSource,
  MONOTRIBUTO_PAYMENTS,
  type MonotributoCoverage,
  PENDING_INDICATORS,
  type PendingIndicatorId,
  formatAmount,
  formatIndicator,
  formatIndicatorDate,
  formatRate,
  needsReview,
  sourcesOf,
} from '@jobit/worker/business-indicators'
import type { ReactNode } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import type { useRates } from '../../hooks/useRates.ts'
import { type MessageKey, htmlLang } from '../../lib/i18n.ts'
import { ExternalLink, TriangleAlert } from '../../lib/icons.tsx'
import { type IrpfBracket, PARAMS_2026 } from '../../lib/salary/params-2026.ts'

const CARD_TEXT: Record<
  IndicatorCardId,
  { title: MessageKey; hint: MessageKey }
> = {
  companies: {
    title: 'business.card.companies',
    hint: 'business.card.companies.hint',
  },
  gdp: { title: 'business.card.gdp', hint: 'business.card.gdp.hint' },
  labour: { title: 'business.card.labour', hint: 'business.card.labour.hint' },
  population: {
    title: 'business.card.population',
    hint: 'business.card.population.hint',
  },
  inflation: {
    title: 'business.card.inflation',
    hint: 'business.card.inflation.hint',
  },
  wage: { title: 'business.card.wage', hint: 'business.card.wage.hint' },
  wageNext: {
    title: 'business.card.wageNext',
    hint: 'business.card.wageNext.hint',
  },
  contributions: {
    title: 'business.card.contributions',
    hint: 'business.card.contributions.hint',
  },
  iva: { title: 'business.card.iva', hint: 'business.card.iva.hint' },
  irae: { title: 'business.card.irae', hint: 'business.card.irae.hint' },
  literalE: {
    title: 'business.card.literalE',
    hint: 'business.card.literalE.hint',
  },
  monotributoCaps: {
    title: 'business.card.monotributoCaps',
    hint: 'business.card.monotributoCaps.hint',
  },
}

const COVERAGE_LABEL: Record<MonotributoCoverage, MessageKey> = {
  none: 'business.cover.none',
  alone: 'business.cover.alone',
  aloneChildren: 'business.cover.aloneChildren',
  couple: 'business.cover.couple',
  coupleChildren: 'business.cover.coupleChildren',
}

const CURRENCIES: readonly CurrencyId[] = ['USD', 'EUR', 'BRL', 'ARS', 'UI']

const indicatorLabel = (id: IndicatorId): MessageKey => `business.ind.${id}`
const pendingLabel = (id: PendingIndicatorId): MessageKey =>
  `business.pending.${id}`
const currencyLabel = (id: CurrencyId): MessageKey => `business.rate.${id}`

const linkClass =
  'inline-flex items-center gap-1 font-medium text-link underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

function SourceLink({ source }: { source: IndicatorSource }) {
  return (
    <a className={linkClass} href={source.url} rel="noreferrer" target="_blank">
      {source.name}
      <ExternalLink aria-hidden className="size-3 shrink-0" />
    </a>
  )
}

export function BusinessCard({
  title,
  hint,
  children,
  footer,
}: {
  title: string
  hint?: string
  children?: ReactNode
  footer?: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-sky/50 bg-surface p-6">
      <h3 className="text-sm font-semibold tracking-tight text-ink">{title}</h3>
      {hint ? (
        <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
      ) : null}
      {children ? <div className="mt-3">{children}</div> : null}
      {footer ? (
        <div className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs leading-relaxed text-muted">
          {footer}
        </div>
      ) : null}
    </section>
  )
}

/** De dónde sale un valor, desde cuándo rige y si ya puede estar viejo. */
function Provenance({
  entry,
}: {
  entry: Pick<Indicator, 'source' | 'from' | 'period' | 'reviewBy'>
}) {
  const t = useT()
  const tag = htmlLang(useLocale())
  const day = (date: string) => formatIndicatorDate(date, tag)
  const facts = [
    entry.period
      ? t('business.meta.period', { date: day(entry.period) })
      : null,
    entry.from ? t('business.meta.from', { date: day(entry.from) }) : null,
    t('business.meta.verified', { date: day(INDICATORS_VERIFIED) }),
  ].filter((fact) => fact !== null)

  return (
    <div>
      <SourceLink source={entry.source} />
      <p>{facts.join(' · ')}</p>
      {needsReview(entry) ? (
        <p className="mt-1 flex items-center gap-1.5 font-medium text-ink">
          <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
          {t('business.meta.stale')}
        </p>
      ) : null}
    </div>
  )
}

function Row({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
      <dt className="min-w-0 text-sm text-soft">
        {label}
        {note ? (
          <span className="block text-caption text-muted">{note}</span>
        ) : null}
      </dt>
      <dd className="shrink-0 text-lead font-semibold text-ink tabular-nums">
        {value}
      </dd>
    </div>
  )
}

export function IndicatorCards({ section }: { section: IndicatorSection }) {
  const t = useT()
  const tag = htmlLang(useLocale())

  const cards = INDICATOR_CARDS.filter((card) => card.section === section)

  return (
    <>
      {cards.map((card) => (
        <BusinessCard
          key={card.id}
          footer={sourcesOf(card.indicators).map((entry) => (
            <Provenance key={entry.source.url} entry={entry} />
          ))}
          hint={t(CARD_TEXT[card.id].hint)}
          title={t(CARD_TEXT[card.id].title)}
        >
          <dl>
            {card.indicators.map((id) => (
              <Row
                key={id}
                label={t(indicatorLabel(id))}
                value={formatIndicator(INDICATORS[id], tag)}
              />
            ))}
          </dl>
        </BusinessCard>
      ))}
    </>
  )
}

/** Los sectores tienen su página propia, que también leen los buscadores. */
export function SectorsCard() {
  const t = useT()
  return (
    <BusinessCard
      hint={t('business.sectors.hint')}
      title={t('business.sectors.title')}
    >
      <a
        className={`${linkClass} min-h-8 text-sm pointer-coarse:min-h-11`}
        href="/emprender#sectores"
      >
        {t('business.sectors.link')}
      </a>
    </BusinessCard>
  )
}

export function RatesCard({
  rates,
  status,
  retry,
}: ReturnType<typeof useRates>) {
  const t = useT()
  const tag = htmlLang(useLocale())

  return (
    <BusinessCard
      footer={<SourceLink source={BCU_RATES} />}
      hint={t('business.rates.hint')}
      title={t('business.rates.title')}
    >
      {status === 'error' ? (
        <div role="alert">
          <p className="text-sm text-soft">{t('business.rates.error')}</p>
          <button
            className="mt-3 min-h-11 rounded-xl bg-panel px-5 text-sm font-semibold text-onpanel transition-colors hover:bg-panel/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            type="button"
            onClick={retry}
          >
            {t('states.error.retry')}
          </button>
        </div>
      ) : rates ? (
        <dl>
          {rates.map((rate) => (
            <Row
              key={rate.id}
              label={t(currencyLabel(rate.id))}
              note={formatIndicatorDate(rate.date, tag)}
              value={formatRate(rate.value, tag)}
            />
          ))}
        </dl>
      ) : (
        <div aria-label={t('business.rates.loading')} role="status">
          {CURRENCIES.map((id) => (
            <div
              key={id}
              className="flex h-14 skeleton-pulse items-center justify-between gap-4"
            >
              <div className="h-4 w-32 rounded-full bg-mist" />
              <div className="h-4 w-20 rounded-full bg-mist" />
            </div>
          ))}
        </div>
      )}
    </BusinessCard>
  )
}

const cellClass = 'py-2.5 pl-3 text-right text-sm text-ink tabular-nums'
const headClass = 'pb-2 pl-3 text-right text-xs font-semibold text-muted'
const firstHeadClass = 'pb-2 text-left text-xs font-semibold text-muted'
const rowHeadClass =
  'py-2.5 text-left text-sm font-normal text-soft tabular-nums'

const irpfRows = (brackets: readonly IrpfBracket[]) =>
  brackets.map((bracket, index) => ({
    from: brackets[index - 1]?.upToBpc ?? null,
    to: bracket.upToBpc,
    rate: bracket.rate,
  }))

/** La escala mensual del IRPF, la misma que usa la calculadora de sueldo. */
export function IrpfCard({ onOpenSalary }: { onOpenSalary: () => void }) {
  const t = useT()
  const tag = htmlLang(useLocale())
  const pesos = (bpc: number) => formatAmount(bpc * PARAMS_2026.bpc, tag)
  const band = (from: number | null, to: number | null): string => {
    if (to === null) return t('business.irpf.above', { from: pesos(from ?? 0) })
    if (from === null) return t('business.irpf.upTo', { to: pesos(to) })
    return t('business.irpf.between', { from: pesos(from), to: pesos(to) })
  }

  return (
    <BusinessCard
      footer={
        <Provenance
          entry={{
            source: {
              name: 'BPS, Comunicado R 5/2026',
              url: 'https://www.bps.gub.uy/23860/2026---comunicado-r-5---valores-escalas-irpf-2026.html',
            },
            from: `${PARAMS_2026.year}-01-01`,
            reviewBy: `${PARAMS_2026.year + 1}-01-01`,
          }}
        />
      }
      hint={t('business.irpf.hint')}
      title={t('business.irpf.title')}
    >
      <table className="w-full">
        <thead>
          <tr className="border-b border-line">
            <th className={firstHeadClass}>{t('business.irpf.band')}</th>
            <th className={headClass}>{t('business.irpf.rate')}</th>
          </tr>
        </thead>
        <tbody>
          {irpfRows(PARAMS_2026.irpf.brackets).map(({ from, to, rate }) => (
            <tr key={rate} className="border-b border-line last:border-b-0">
              <th className={rowHeadClass} scope="row">
                {band(from, to)}
              </th>
              <td className={cellClass}>
                {formatIndicator({ value: rate * 100, unit: 'percent' }, tag)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        className={`${linkClass} mt-3 min-h-8 text-sm pointer-coarse:min-h-11`}
        type="button"
        onClick={onOpenSalary}
      >
        {t('business.irpf.calc')}
      </button>
    </BusinessCard>
  )
}

export function MonotributoCard() {
  const t = useT()
  const tag = htmlLang(useLocale())

  return (
    <BusinessCard
      footer={<Provenance entry={MONOTRIBUTO_PAYMENTS} />}
      hint={t('business.pay.hint')}
      title={t('business.pay.title')}
    >
      <table className="w-full">
        <thead>
          <tr className="border-b border-line align-bottom">
            <th className={firstHeadClass}>{t('business.pay.cover')}</th>
            <th className={headClass}>{t('business.pay.first')}</th>
            <th className={headClass}>{t('business.pay.second')}</th>
            <th className={headClass}>{t('business.pay.third')}</th>
          </tr>
        </thead>
        <tbody>
          {MONOTRIBUTO_PAYMENTS.rows.map(({ coverage, amounts }) => (
            <tr key={coverage} className="border-b border-line last:border-b-0">
              <th className={rowHeadClass} scope="row">
                {t(COVERAGE_LABEL[coverage])}
              </th>
              {amounts.map((amount) => (
                <td key={amount} className={`${cellClass} whitespace-nowrap`}>
                  {formatAmount(amount, tag)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </BusinessCard>
  )
}

/** Lo que falta verificar se dice, con dónde mirarlo; nunca un número. */
export function PendingCard({ section }: { section: IndicatorSection }) {
  const t = useT()
  const pending = (
    Object.keys(PENDING_INDICATORS) as PendingIndicatorId[]
  ).filter((id) => PENDING_INDICATORS[id].section === section)
  if (pending.length === 0) return null

  return (
    <BusinessCard
      hint={t('business.pending.hint')}
      title={t('business.pending.title')}
    >
      <ul className="space-y-3 text-sm text-soft">
        {pending.map((id) => (
          <li key={id}>
            <p>{t(pendingLabel(id))}</p>
            <p className="mt-0.5 text-xs">
              <SourceLink source={PENDING_INDICATORS[id].source} />
            </p>
          </li>
        ))}
      </ul>
    </BusinessCard>
  )
}
