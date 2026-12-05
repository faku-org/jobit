import { useMemo } from 'react'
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

/** Mist para el nivel cero; del nivel 1 al último, más color de marca. */
const fillOf = (level: number, steps: number): string => {
  if (level <= 0) return 'var(--color-mist)'
  const share = 25 + ((level - 1) / Math.max(steps - 1, 1)) * 75
  return `color-mix(in oklab, var(--color-brand) ${Math.round(share)}%, var(--color-surface))`
}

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
  const ranked = useMemo(
    () =>
      rows
        .filter((row) => row.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [rows],
  )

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
          {DEPARTMENT_SHAPES.map((shape) => {
            const count = counts.get(shape.name) ?? 0
            const offers = pluralOffers(count, locale)
            const label = t('market.heat.cell', { name: shape.name, offers })
            return (
              <path
                key={shape.name}
                aria-label={label}
                className="cursor-default stroke-surface outline-none focus-visible:stroke-ink focus-visible:stroke-2"
                d={shape.d}
                role="img"
                strokeWidth={1}
                style={{
                  fill: fillOf(scale.levels.get(shape.name) ?? 0, scale.steps),
                }}
                tabIndex={0}
              >
                <title>{label}</title>
              </path>
            )
          })}
        </svg>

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
                style={{ background: fillOf(bin.level, scale.steps) }}
              />
              {bin.min === bin.max
                ? counter.format(bin.min)
                : `${counter.format(bin.min)}–${counter.format(bin.max)}`}
            </li>
          ))}
          <li>{t('market.heat.more')}</li>
        </ul>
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
                    background: fillOf(
                      scale.levels.get(row.name) ?? 0,
                      scale.steps,
                    ),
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
