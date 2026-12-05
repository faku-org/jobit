import type { ContentItem } from '@jobit/worker/content/types'
import { ExternalLink, LineChart, Newspaper, TrendingUp } from 'lucide-react'
import { type ReactNode, useMemo, useRef, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  type HistoryDay,
  MIN_DAYS_FOR_TREND,
  type Point,
  categoryMoves,
  nearestIndex,
  pointsOf,
  project,
} from '../../lib/analyst.ts'
import { htmlLang } from '../../lib/i18n.ts'
import { formatPesos } from '../../lib/market.ts'
import type { MarketReport } from '../../lib/market.ts'
import { PageHeader } from '../page/PageHeader.tsx'
import { FadeUp } from '../ui/FadeUp.tsx'

interface AnalystProps {
  history: { days: HistoryDay[] } | null
  context: ContentItem[]
  market: MarketReport | null
  status: 'loading' | 'ready' | 'error'
  onBack: () => void
}

const counter = new Intl.NumberFormat('es-UY')
const decimal = new Intl.NumberFormat('es-UY', { maximumFractionDigits: 1 })
const percent = new Intl.NumberFormat('es-UY', {
  style: 'percent',
  maximumFractionDigits: 0,
})

const HORIZON = 14

function Block({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof LineChart
  title: string
  hint?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-2xl border border-sky/50 bg-surface p-5">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-mist text-brand">
          <Icon aria-hidden className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            {title}
          </h2>
          {hint ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>
          ) : null}
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

const W = 600
const H = 140
const PAD = 8

/**
 * La serie como línea, con la recta proyectada en trazo cortado. Es un SVG a
 * mano y no una librería: son dos líneas y un texto alternativo, y el
 * resumen en palabras de abajo es lo que lee quien no ve el dibujo.
 */
const DAY_MS = 86_400_000

/**
 * La serie con un punto activo por vez: el día más cercano al puntero, al dedo
 * o a la flecha del teclado. El SVG se estira (`preserveAspectRatio="none"`), así
 * que el puntero se pasa a coordenadas del viewBox con el rectángulo que se ve
 * en pantalla, y el punto se elige en esas mismas x que se dibujan. El marcador
 * y el texto se ubican en porcentajes del contenedor, que es del mismo tamaño
 * que el SVG, así no se deforman con el estiramiento.
 */
function Trend({
  points,
  projection,
  label,
  start,
  format,
}: {
  points: Point[]
  projection: ReturnType<typeof project>
  label: string
  /** Día ISO del primer punto: las x son días desde ahí. */
  start: string
  format: (value: number) => string
}) {
  const t = useT()
  const locale = useLocale()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  const lastX = points.at(-1)?.x ?? 0
  const endX = projection ? lastX + HORIZON : lastX
  const ys = [...points.map((p) => p.y), projection?.at ?? 0]
  const min = Math.min(...ys)
  const max = Math.max(...ys)
  const spanY = max - min || 1
  const spanX = endX || 1

  const sx = (x: number): number => PAD + (x / spanX) * (W - PAD * 2)
  const sy = (y: number): number =>
    H - PAD - ((y - min) / spanY) * (H - PAD * 2)

  const line = points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(' ')
  const last = points.at(-1)
  const pixels = points.map((p) => sx(p.x))
  const lastIndex = points.length - 1

  const pick = (clientX: number): void => {
    const box = wrapRef.current?.getBoundingClientRect()
    if (!box || box.width === 0) return
    const at = ((clientX - box.left) / box.width) * W
    setActive(nearestIndex(pixels, at))
  }

  const moveBy = (step: number): void =>
    setActive((current) => {
      const from = current ?? lastIndex
      return Math.min(Math.max(from + step, 0), lastIndex)
    })

  const focused = active === null ? null : (points[active] ?? null)
  const dayFormat = new Intl.DateTimeFormat(htmlLang(locale), {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
  const dayOf = (x: number): string =>
    dayFormat.format(new Date(Date.parse(start) + x * DAY_MS))

  return (
    <div
      ref={wrapRef}
      aria-label={`${label}. ${t('market.trend.help')}`}
      className="relative touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand"
      role="group"
      tabIndex={0}
      onBlur={() => setActive(null)}
      onFocus={() => setActive((current) => current ?? lastIndex)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') moveBy(1)
        else if (event.key === 'ArrowLeft') moveBy(-1)
        else if (event.key === 'Home') setActive(0)
        else if (event.key === 'End') setActive(lastIndex)
        else if (event.key === 'Escape') setActive(null)
        else return
        event.preventDefault()
      }}
      onPointerDown={(event) => pick(event.clientX)}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setActive(null)
      }}
      onPointerMove={(event) => pick(event.clientX)}
    >
      <svg
        aria-hidden
        className="h-36 w-full"
        preserveAspectRatio="none"
        viewBox={`0 0 ${W} ${H}`}
      >
        <polyline
          fill="none"
          points={line}
          stroke="var(--color-brand)"
          strokeLinejoin="round"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
        {projection && last ? (
          <line
            stroke="var(--color-brand)"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            x1={sx(last.x)}
            x2={sx(endX)}
            y1={sy(last.y)}
            y2={sy(projection.at)}
          />
        ) : null}
      </svg>

      {focused && active !== null ? (
        <>
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 w-px bg-sky"
            style={{ left: `${(sx(focused.x) / W) * 100}%` }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand ring-2 ring-surface"
            style={{
              left: `${(sx(focused.x) / W) * 100}%`,
              top: `${(sy(focused.y) / H) * 100}%`,
            }}
          />
          <p
            aria-live="polite"
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border border-sky/60 bg-surface px-2 py-1 text-xs whitespace-nowrap text-ink tabular-nums shadow-[var(--shadow-hairline)]"
            style={{
              left: `${Math.min(Math.max((sx(focused.x) / W) * 100, 16), 84)}%`,
            }}
          >
            <span className="text-muted">{dayOf(focused.x)}</span>{' '}
            <strong className="font-semibold">{format(focused.y)}</strong>
          </p>
        </>
      ) : null}
    </div>
  )
}

const perDay = (value: number): string =>
  `${value >= 0 ? '+' : '−'}${decimal.format(Math.abs(value))}`

function Series({ days }: { days: HistoryDay[] }) {
  const totals = useMemo(() => pointsOf(days, (day) => day.total), [days])
  const salaries = useMemo(
    () => pointsOf(days, (day) => day.medianSalary),
    [days],
  )
  const totalFit = useMemo(() => project(totals, HORIZON), [totals])
  const salaryFit = useMemo(() => project(salaries, HORIZON), [salaries])

  const first = days[0]
  const last = days.at(-1)
  if (!first || !last) return null

  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-sm text-soft">Ofertas en el tablero</p>
          <p className="text-xs text-muted tabular-nums">
            {first.day} a {last.day} · {days.length} días con dato
          </p>
        </div>
        <Trend
          format={(value) => counter.format(Math.round(value))}
          label={`Ofertas por día: de ${counter.format(first.total)} a ${counter.format(last.total)}`}
          points={totals}
          projection={totalFit}
          start={first.day}
        />
        <p className="text-xs leading-relaxed text-soft">
          Hoy hay{' '}
          <strong className="text-ink">{counter.format(last.total)}</strong>{' '}
          ofertas
          {totalFit
            ? `. La recta de los últimos 30 días cambia ${perDay(totalFit.perDay)} por día y, si nada cambia, llegaría a unas ${counter.format(Math.round(totalFit.at))} en ${HORIZON} días.`
            : `. Con menos de ${MIN_DAYS_FOR_TREND} días de histórico todavía no se puede trazar una tendencia.`}
        </p>
      </div>

      {salaries.length >= 2 ? (
        <div>
          <p className="text-sm text-soft">Mediana de sueldo declarado</p>
          <Trend
            format={formatPesos}
            label={`Mediana de sueldo: de ${formatPesos(salaries[0]?.y ?? 0)} a ${formatPesos(salaries.at(-1)?.y ?? 0)}`}
            points={salaries}
            projection={salaryFit}
            start={first.day}
          />
          <p className="text-xs leading-relaxed text-soft">
            Va de {formatPesos(salaries[0]?.y ?? 0)} a{' '}
            <strong className="text-ink">
              {formatPesos(salaries.at(-1)?.y ?? 0)}
            </strong>
            . Sale de las ofertas que declaran sueldo (
            {counter.format(last.withSalary)} hoy), no de lo que se paga en toda
            la economía.
          </p>
        </div>
      ) : null}

      <p className="rounded-lg bg-mist px-3 py-2 text-[0.6875rem] leading-relaxed text-muted">
        La línea cortada es una extrapolación: una recta ajustada a lo que ya
        pasó y llevada hacia adelante. No es un pronóstico. No sabe de feriados,
        de zafras ni de las fuentes que se suman o se caen.
      </p>
    </div>
  )
}

function Moves({
  days,
  market,
}: {
  days: HistoryDay[]
  market: MarketReport | null
}) {
  const moves = useMemo(() => categoryMoves(days).slice(0, 8), [days])
  const names = new Map(
    (market?.categories ?? []).map((entry) => [entry.value, entry.label]),
  )

  if (moves.length === 0) {
    return (
      <p className="text-xs leading-relaxed text-soft">
        Ningún rubro cambió de tamaño en la ventana, o todavía no hay dos días
        para comparar.
      </p>
    )
  }

  return (
    <ul className="divide-y divide-sky/40">
      {moves.map((move) => (
        <li
          key={move.slug}
          className="flex items-baseline justify-between gap-3 py-2 text-xs"
        >
          <span className="min-w-0 truncate text-ink">
            {names.get(move.slug) ?? move.slug}
          </span>
          <span className="shrink-0 text-muted tabular-nums">
            {counter.format(move.from)} → {counter.format(move.to)}{' '}
            <strong className={move.delta > 0 ? 'text-link' : 'text-soft'}>
              {move.delta > 0 ? '+' : '−'}
              {counter.format(Math.abs(move.delta))}
              {move.change === null
                ? ''
                : ` (${move.change > 0 ? '+' : '−'}${percent.format(Math.abs(move.change))})`}
            </strong>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Context({ items }: { items: ContentItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-xs leading-relaxed text-soft">
        Todavía no hay contexto cargado.
      </p>
    )
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id}>
          <p className="text-sm font-medium text-ink">{item.title}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-soft">
            {item.body}
          </p>
          {item.url ? (
            <a
              className="mt-1 inline-flex items-center gap-1 text-xs text-link hover:underline"
              href={item.url}
              rel={
                item.sponsored
                  ? 'sponsored noopener noreferrer'
                  : 'noopener noreferrer'
              }
              target="_blank"
            >
              {item.source_label}
              <ExternalLink aria-hidden className="size-3" />
            </a>
          ) : (
            <span className="mt-1 block text-xs text-muted">
              {item.source_label}
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * La vista de quien investiga el mercado en vez de buscar trabajo: la serie
 * diaria del tablero, qué rubros se movieron, hacia dónde apunta si nada
 * cambia y el contexto externo que el tablero no puede ver. Todo agregado:
 * nada de lo que se muestra es de una oferta ni de una persona.
 */
export function Analyst({
  history,
  context,
  market,
  status,
  onBack,
}: AnalystProps) {
  const days = history?.days ?? []

  return (
    <div className="space-y-4">
      <PageHeader
        icon={<LineChart aria-hidden className="size-5" />}
        lead="El mercado visto desde arriba: cómo viene cambiando, qué rubros se movieron y dónde mirar para entender por qué."
        title="Análisis del mercado"
        onBack={onBack}
      />

      {status === 'error' ? (
        <FadeUp>
          <Block icon={LineChart} title="No se pudo cargar el histórico">
            <p className="text-xs leading-relaxed text-soft">
              Probá de nuevo en un rato.
            </p>
          </Block>
        </FadeUp>
      ) : status === 'loading' ? (
        <p className="text-xs text-muted">Cargando…</p>
      ) : (
        <>
          <FadeUp>
            <Block
              hint="Una foto por día del tablero, desde que se empezó a guardar."
              icon={LineChart}
              title="Cómo viene cambiando"
            >
              {days.length === 0 ? (
                <p className="text-xs leading-relaxed text-soft">
                  Todavía no hay histórico. Se empieza a llenar con cada corrida
                  del scraper, una fila por día.
                </p>
              ) : (
                <Series days={days} />
              )}
            </Block>
          </FadeUp>

          <FadeUp delay={0.03}>
            <Block
              hint="Cuánto cambió cada rubro entre el primer y el último día de los últimos 30."
              icon={TrendingUp}
              title="Qué rubros se movieron"
            >
              <Moves days={days} market={market} />
            </Block>
          </FadeUp>

          <FadeUp delay={0.06}>
            <Block
              hint="Fuentes que explican lo que el tablero solo puede mostrar. Cada una lleva a su origen."
              icon={Newspaper}
              title="Contexto externo"
            >
              <Context items={context} />
            </Block>
          </FadeUp>
        </>
      )}
    </div>
  )
}
