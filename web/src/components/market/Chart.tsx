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

/**
 * Slices are one colour at falling strength rather than a rainbow: the palette
 * has four tones and inventing more would be inventing meaning that is not
 * there. Order is the only thing the colour encodes.
 */
const sliceOpacity = (index: number, total: number): number =>
  1 - (index / Math.max(total - 1, 1)) * 0.72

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

const RADIUS = 60
const STROKE = 26
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
/** A hairline of background between slices, so neighbours stay countable. */
const SLICE_GAP = 2
/** Past this many slices a ring says nothing; the tail becomes one wedge. */
const MAX_SLICES = 8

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
  /** La tajada bajo el puntero; su dato se lee en el centro del anillo. */
  const [active, setActive] = useState<number | null>(null)
  const current = active === null ? null : (rows[active] ?? null)
  const total = rows.reduce((sum, row) => sum + row.value, 0)
  /**
   * Dónde arranca cada tajada, calculado antes de dibujar. Antes era un `let`
   * que se iba sumando adentro del `map`, y una variable que se reasigna
   * mientras se renderiza es algo que el compilador de React no puede seguir:
   * dejaba de memoizar el gráfico entero.
   */
  const starts = rows.reduce<number[]>(
    (acc, row) => {
      const previous = acc[acc.length - 1] ?? 0
      acc.push(previous + share(row.value, total) * CIRCUMFERENCE)
      return acc
    },
    [0],
  )

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
      <div className="relative w-40 shrink-0">
        <svg aria-hidden className="w-full -rotate-90" viewBox="0 0 160 160">
          <circle
            cx="80"
            cy="80"
            fill="none"
            r={RADIUS}
            stroke="var(--color-mist)"
            strokeWidth={STROKE}
          />
          {/* The arc lengths are set outright and only the opacity is animated:
            a tweened dash array is a string motion re-reads on every render,
            and the slices were arriving stuck part-way. */}
          {rows.map((row, index) => {
            const length = share(row.value, total) * CIRCUMFERENCE
            const offset = starts[index] ?? 0
            return (
              <m.circle
                key={row.key}
                animate={{
                  opacity:
                    active === null || active === index
                      ? sliceOpacity(index, rows.length)
                      : 0.45,
                }}
                cx="80"
                onPointerEnter={() => setActive(index)}
                onPointerLeave={() => setActive(null)}
                cy="80"
                fill="none"
                initial={{ opacity: 0 }}
                r={RADIUS}
                stroke="var(--color-brand)"
                strokeDasharray={`${Math.max(length - SLICE_GAP, 0.5)} ${CIRCUMFERENCE - length + SLICE_GAP}`}
                strokeDashoffset={-offset}
                strokeWidth={STROKE}
                transition={{
                  ...fadeUpTransition,
                  delay: stagger(index, 0.04, 0.24),
                }}
              />
            )
          })}
        </svg>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-9 text-center"
        >
          {current ? (
            <>
              <span className="text-lg font-semibold text-ink tabular-nums">
                {percent.format(share(current.value, total))}
              </span>
              <span className="line-clamp-2 text-[0.6875rem] leading-tight text-muted">
                {current.label} · {counter.format(current.value)}
              </span>
            </>
          ) : null}
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-1.5">
        {rows.map((row, index) => (
          <li
            key={row.key}
            className={`flex items-baseline gap-2 transition-opacity ${
              active !== null && active !== index ? 'opacity-45' : ''
            }`}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(null)}
          >
            <span
              aria-hidden
              className="mt-1 size-2.5 shrink-0 rounded-full bg-brand"
              style={{ opacity: sliceOpacity(index, rows.length) }}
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
          className={`rounded-md px-2.5 py-1 text-[0.6875rem] font-medium transition-colors ${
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
