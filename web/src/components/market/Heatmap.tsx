import { useMemo, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { heatScale } from '../../lib/heatmap.ts'
import { pluralOffers } from '../../lib/format.ts'
import type { DepartmentStat } from '../../lib/market.ts'
import {
  DEPARTMENT_SHAPES,
  URUGUAY_OUTLINE,
  URUGUAY_VIEWBOX,
} from '../../lib/uruguay.ts'

const counter = new Intl.NumberFormat('es-UY')

/** Los cinco pasos de la escala de marca; en los temas oscuros la escala va al
 * revés, así que "más" siempre es más contraste contra el fondo. Sin datos, wash. */
const STEP_TOKENS = [100, 300, 500, 700, 900] as const
const fillOf = (level: number): string =>
  level <= 0
    ? 'var(--color-wash)'
    : `var(--color-brand-${STEP_TOKENS[Math.min(level, STEP_TOKENS.length) - 1]})`

/**
 * Dónde se publica el trabajo, departamento por departamento. Cada forma es
 * foco y lleva su conteo; al lado va el mismo dato como lista ordenada, que es la
 * versión que leen quienes no ven el mapa. El mapa es esquemático: ver
 * `lib/uruguay.ts`.
 */
export function DepartmentHeatmap({
  departments,
}: {
  departments: DepartmentStat[]
}) {
  const t = useT()
  const locale = useLocale()

  const counts = useMemo(
    () => new Map(departments.map((entry) => [entry.value, entry.count])),
    [departments],
  )
  const rows = useMemo(
    () =>
      DEPARTMENT_SHAPES.map((shape) => ({
        name: shape.name,
        count: counts.get(shape.name) ?? 0,
      })),
    [counts],
  )
  const scale = useMemo(() => heatScale(rows), [rows])
  /** El departamento bajo el puntero o con foco: se redibuja arriba y su dato se
   * lee debajo del mapa (valor, parte del país y puesto). */
  const [active, setActive] = useState<string | null>(null)
  const ranked = useMemo(
    () =>
      rows
        .filter((row) => row.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [rows],
  )

  const total = ranked.reduce((sum, row) => sum + row.count, 0)
  const activeRank = ranked.findIndex((row) => row.name === active)
  const activeRow = activeRank >= 0 ? ranked[activeRank] : undefined

  if (ranked.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted">
        {t('market.heat.empty')}
      </p>
    )
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
      <div className="mx-auto w-full max-w-sm">
        <svg
          aria-label={t('market.heat.title')}
          className="w-full"
          role="group"
          viewBox={URUGUAY_VIEWBOX}
        >
          <path
            d={URUGUAY_OUTLINE}
            fill="none"
            stroke="var(--color-sky)"
            strokeWidth={1}
          />
          {/* El activo va al final: se pinta arriba y su borde no lo tapa el vecino. */}
          {[...DEPARTMENT_SHAPES]
            .sort(
              (a, b) => Number(a.name === active) - Number(b.name === active),
            )
            .map((shape) => {
              const count = counts.get(shape.name) ?? 0
              const offers = pluralOffers(count, locale)
              const label = t('market.heat.cell', { name: shape.name, offers })
              const isActive = shape.name === active
              return (
                <path
                  key={shape.name}
                  aria-label={label}
                  className="cursor-default outline-none"
                  d={shape.d}
                  role="img"
                  stroke={
                    isActive ? 'var(--color-ink)' : 'var(--color-surface)'
                  }
                  strokeWidth={isActive ? 1.75 : 0.9}
                  style={{
                    fill: fillOf(scale.levels.get(shape.name) ?? 0),
                  }}
                  tabIndex={0}
                  onBlur={() => setActive(null)}
                  onFocus={() => setActive(shape.name)}
                  onPointerEnter={() => setActive(shape.name)}
                  onPointerLeave={() => setActive(null)}
                >
                  <title>{label}</title>
                </path>
              )
            })}
        </svg>

        <p
          aria-live="polite"
          className="mt-2 min-h-5 text-center text-xs text-ink/85 tabular-nums"
        >
          {activeRow
            ? t('market.heat.detail', {
                name: activeRow.name,
                offers: pluralOffers(activeRow.count, locale),
                share: `${Math.round((activeRow.count / total) * 100)}%`,
                rank: String(activeRank + 1),
              })
            : null}
        </p>

        <ul
          aria-label={t('market.heat.title')}
          className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-muted"
        >
          <li>{t('market.heat.less')}</li>
          {scale.bins.map((bin) => (
            <li
              key={bin.level}
              className="flex items-center gap-1.5 tabular-nums"
            >
              <span
                aria-hidden
                className="inline-block size-3 rounded-sm"
                style={{ background: fillOf(bin.level) }}
              />
              {bin.min === bin.max
                ? counter.format(bin.min)
                : `${counter.format(bin.min)}–${counter.format(bin.max)}`}
            </li>
          ))}
          <li>{t('market.heat.more')}</li>
        </ul>
        <p className="mt-2 text-center text-[0.6875rem] text-faint">
          {t('market.heat.attribution')}
        </p>
      </div>

      <div>
        <h3 className="text-xs font-semibold tracking-tight text-ink">
          {t('market.heat.ranked')}
        </h3>
        <ol className="mt-2 divide-y divide-sky/40">
          {ranked.map((row) => (
            <li
              key={row.name}
              className="flex items-center justify-between gap-3 py-1.5 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden
                  className="inline-block size-2.5 shrink-0 rounded-sm"
                  style={{
                    background: fillOf(scale.levels.get(row.name) ?? 0),
                  }}
                />
                <span className="truncate text-ink/85">{row.name}</span>
              </span>
              <span className="shrink-0 text-xs text-muted tabular-nums">
                {counter.format(row.count)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
