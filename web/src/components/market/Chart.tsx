import { DonutChart, seriesColor } from '@wefaber/ui'
import { m } from 'motion/react'
import { useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { type Locale, type MessageKey, htmlLang } from '../../lib/i18n.ts'
import { fadeUpTransition, stagger } from '../../lib/motion.ts'

/** One measured thing, whatever shape it ends up being drawn as. */
export interface ChartRow {
  key: string
  label: string
  value: number
  /** The second number the row carries, already formatted. */
  note?: string
  onClick?: () => void
}

export type ChartKind = 'bars' | 'donut' | 'table'

const CHART_LABEL_KEY: Record<ChartKind, MessageKey> = {
  bars: 'chart.bars',
  donut: 'chart.donut',
  table: 'chart.table',
}

const share = (value: number, total: number): number =>
  total === 0 ? 0 : value / total

const FORMATS = new Map<
  Locale,
  { percent: Intl.NumberFormat; number: Intl.NumberFormat }
>()

const formats = (locale: Locale) => {
  const existing = FORMATS.get(locale)
  if (existing) return existing
  const tag = htmlLang(locale)
  const created = {
    percent: new Intl.NumberFormat(tag, {
      style: 'percent',
      maximumFractionDigits: 1,
    }),
    number: new Intl.NumberFormat(tag),
  }
  FORMATS.set(locale, created)
  return created
}

function Bars({ rows }: { rows: ChartRow[] }) {
  const locale = useLocale()
  const { number: counter } = formats(locale)
  const max = Math.max(...rows.map((row) => row.value), 0)
  /** Al pasar por una barra, las demás dan un paso atrás (0,45). */
  const [active, setActive] = useState<string | null>(null)

  return (
    <ol className="-mx-1.5" onPointerLeave={() => setActive(null)}>
      {rows.map((row, index) => {
        const width = max === 0 ? 0 : Math.max((row.value / max) * 100, 1.5)
        const body = (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-sm text-ink/85">
                {row.label}
              </span>
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {row.note ?? counter.format(row.value)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
              <m.div
                animate={{ scaleX: 1 }}
                className="h-full origin-left rounded-full bg-brand"
                initial={{ scaleX: 0 }}
                style={{ width: `${width}%` }}
                transition={{
                  ...fadeUpTransition,
                  delay: stagger(index, 0.03, 0.2),
                }}
              />
            </div>
          </>
        )

        return (
          <li
            key={row.key}
            className="transition-opacity"
            style={{
              opacity: active === null || active === row.key ? 1 : 0.45,
            }}
            onBlur={() => setActive(null)}
            onFocus={() => setActive(row.key)}
            onPointerEnter={() => setActive(row.key)}
          >
            {row.onClick ? (
              <button
                className="w-full rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-mist"
                type="button"
                onClick={row.onClick}
              >
                {body}
              </button>
            ) : (
              <div className="px-1.5 py-1.5">{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** The kit's ring holds five parts; the tail becomes one wedge. */
const MAX_SLICES = 5

/** Everything below the cut is one slice, because that is what it means. */
function foldTail(
  rows: ChartRow[],
  others: (count: number) => string,
): ChartRow[] {
  if (rows.length <= MAX_SLICES) return rows

  const head = rows.slice(0, MAX_SLICES - 1)
  const tail = rows.slice(MAX_SLICES - 1)

  return [
    ...head,
    {
      key: '__resto',
      label: others(tail.length),
      value: tail.reduce((sum, row) => sum + row.value, 0),
    },
  ]
}

function Donut({ rows: given }: { rows: ChartRow[] }) {
  const t = useT()
  const locale = useLocale()
  const { percent, number: counter } = formats(locale)
  const rows = foldTail(given, (count) => t('chart.others', { n: count }))
  /** La fila bajo el puntero: su tajada queda sola y su dato va al centro. */
  const [active, setActive] = useState<number | null>(null)
  const current = active === null ? null : (rows[active] ?? null)
  const total = rows.reduce((sum, row) => sum + row.value, 0)

  return (
    <div className="@container">
      <div className="flex flex-col items-center gap-5 @sm:flex-row @sm:items-start">
        <DonutChart
          center={
            current
              ? {
                  label: current.label,
                  value: percent.format(share(current.value, total)),
                }
              : { label: t('chart.total'), value: counter.format(total) }
          }
          className="shrink-0"
          data={rows.map((row, index) => ({
            name: row.label,
            value: row.value,
            color:
              active === null || active === index
                ? undefined
                : `color-mix(in srgb, ${seriesColor(index)} 35%, transparent)`,
          }))}
          label={t('chart.donutLabel')}
          size={176}
        />

        <ul
          className="w-full min-w-0 space-y-1.5 @sm:flex-1"
          onPointerLeave={() => setActive(null)}
        >
          {rows.map((row, index) => (
            <li
              key={row.key}
              className={`flex items-baseline gap-2 transition-opacity ${
                active !== null && active !== index ? 'opacity-45' : ''
              }`}
              onPointerEnter={() => setActive(index)}
            >
              <span
                aria-hidden
                className="mt-1 size-2.5 shrink-0 rounded-full"
                style={{ background: seriesColor(index) }}
              />
              <span className="min-w-0 flex-1 truncate text-sm text-ink/85">
                {row.label}
              </span>
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {percent.format(share(row.value, total))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function Table({
  rows,
  unit,
  showShare,
}: {
  rows: ChartRow[]
  unit: string
  /** Off where the values do not add up to anything: a column of medians has
   * no whole for a share to be a part of. */
  showShare: boolean
}) {
  const t = useT()
  const locale = useLocale()
  const { percent, number: counter } = formats(locale)
  const total = rows.reduce((sum, row) => sum + row.value, 0)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-sky/50 text-left text-xs font-semibold text-faint">
            <th className="pb-2 font-semibold">{t('chart.name')}</th>
            <th className="pb-2 text-right font-semibold">{unit}</th>
            {showShare ? (
              <th className="pb-2 text-right font-semibold">
                {t('chart.part')}
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-b border-sky/25 last:border-0">
              <td className="py-2 pr-3 text-ink/85">
                {row.onClick ? (
                  <button
                    className="text-left transition-colors hover:text-link"
                    type="button"
                    onClick={row.onClick}
                  >
                    {row.label}
                  </button>
                ) : (
                  row.label
                )}
              </td>
              <td className="py-2 text-right text-soft tabular-nums whitespace-nowrap">
                {row.note ?? counter.format(row.value)}
              </td>
              {showShare ? (
                <td className="py-2 text-right text-faint tabular-nums">
                  {percent.format(share(row.value, total))}
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * The same rows drawn three ways, because the useful shape depends on the
 * question: bars to compare, a donut for how a whole splits up, a table when
 * the exact number is the point.
 */
export function Chart({
  kind,
  rows,
  unit,
  empty,
  additive = true,
}: {
  kind: ChartKind
  rows: ChartRow[]
  unit?: string
  empty?: string
  /** Whether the values sum to a meaningful whole. Counts do; medians do not. */
  additive?: boolean
}) {
  const t = useT()
  if (rows.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted">
        {empty ?? t('chart.empty')}
      </p>
    )
  }
  if (kind === 'donut' && additive) return <Donut rows={rows} />
  if (kind === 'table')
    return (
      <Table
        rows={rows}
        showShare={additive}
        unit={unit ?? t('chart.unit.offers')}
      />
    )
  return <Bars rows={rows} />
}

/** The control that switches between them, shown only where more than one fits. */
export function ChartSwitch({
  kind,
  options,
  onChange,
}: {
  kind: ChartKind
  options: ChartKind[]
  onChange: (kind: ChartKind) => void
}) {
  const t = useT()
  return (
    <div
      className="inline-flex shrink-0 gap-0.5 rounded-lg bg-mist p-0.5"
      role="group"
    >
      {options.map((option) => (
        <button
          key={option}
          aria-pressed={kind === option}
          className={`rounded-lg px-2.5 py-1 text-caption font-medium transition-colors ${
            kind === option
              ? 'bg-surface text-ink shadow-[var(--shadow-hairline)]'
              : 'text-muted hover:text-ink'
          }`}
          type="button"
          onClick={() => onChange(option)}
        >
          {t(CHART_LABEL_KEY[option])}
        </button>
      ))}
    </div>
  )
}
