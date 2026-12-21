import { formatAmount } from '@jobit/worker/business-indicators'
import { DEPARTMENTS } from '@jobit/worker/departments'
import { useMemo, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { type useMarket, useMarketOf } from '../../hooks/useMarket.ts'
import { htmlLang } from '../../lib/i18n.ts'
import { type MarketReport, formatShare } from '../../lib/market.ts'
import { rubroLabel } from '../../lib/rubros.ts'
import type { Filters } from '../../lib/types.ts'
import { ErrorState } from '../board/States.tsx'
import { Chart, type ChartRow } from '../market/Chart.tsx'
import { MarketPanelSkeleton } from '../market/MarketSkeleton.tsx'
import { Select } from '../ui/Select.tsx'
import { Tabs } from '../ui/Tabs.tsx'
import { BusinessCard } from './Indicators.tsx'

export interface MarketScope {
  category: string
  department: string
}

type Cut = 'pay' | 'roles' | 'departments' | 'categories'

/** Cuántas filas muestra cada gráfico: más que esto es scroll, no lectura. */
const MAX_ROWS = 10

/** La mediana puede caer entre dos sueldos: los centavos no dicen nada. */
const pesos = (value: number, tag: string): string =>
  formatAmount(Math.round(value), tag)

type Explore = (filters: Partial<Filters>) => void

interface BusinessMarketProps {
  market: ReturnType<typeof useMarket>
  scope: MarketScope
  onChangeScope: (scope: MarketScope) => void
  /** Un número sirve si se puede ver qué ofertas hay detrás. */
  onExplore: Explore
}

/**
 * Mercado mirado desde quien contrata: el mismo informe (`/api/market`), por
 * rubro y departamento, con cuánto se paga por puesto y cuánta competencia hay
 * para conseguir gente. No trae datos propios.
 */
export function BusinessMarket({
  market,
  scope,
  onChangeScope,
  onExplore,
}: BusinessMarketProps) {
  const t = useT()
  const { category, department } = scope
  const scoped = useMarketOf(category, department)
  const { report, status, retry } = category || department ? scoped : market

  const categories = [
    { value: '', label: t('business.market.allCategories') },
    ...(market.report?.categories ?? []).map((entry) => ({
      value: entry.value,
      label: rubroLabel(entry.value, entry.label, t),
    })),
  ]
  const departments = [
    { value: '', label: t('business.market.country') },
    ...DEPARTMENTS.map((name) => ({ value: name, label: name })),
  ]

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Select
          label={t('market.rubro.label')}
          options={categories}
          value={category}
          onChange={(next) => onChangeScope({ category: next, department })}
        />
        <Select
          label={t('business.market.department')}
          options={departments}
          value={department}
          onChange={(next) => onChangeScope({ category, department: next })}
        />
      </div>

      {status === 'error' ? (
        <ErrorState title={t('states.error.market')} onRetry={retry} />
      ) : report === null ? (
        <MarketPanelSkeleton />
      ) : report.count === 0 ? (
        <BusinessCard
          hint={t('business.market.emptyHint')}
          title={t('business.market.empty')}
        />
      ) : (
        <MarketPanel report={report} scope={scope} onExplore={onExplore} />
      )}
    </>
  )
}

function Figure({
  value,
  label,
  note,
}: {
  value: string
  label: string
  note: string
}) {
  return (
    <div className="rounded-2xl border border-sky/50 bg-surface px-4 py-3.5">
      <p className="text-xl leading-none font-semibold tracking-tight text-ink tabular-nums">
        {value}
      </p>
      <p className="mt-1.5 text-xs leading-snug text-soft">{label}</p>
      <p className="mt-1 text-caption text-muted tabular-nums">{note}</p>
    </div>
  )
}

function MarketPanel({
  report,
  scope,
  onExplore,
}: {
  report: MarketReport
  scope: MarketScope
  onExplore: Explore
}) {
  const t = useT()
  const tag = htmlLang(useLocale())
  const [chosen, setCut] = useState<Cut>('pay')

  /* Con un departamento elegido, "por departamento" sería una sola barra: ese
     corte se saca, y lo mismo con el rubro. */
  const cuts: Cut[] = ['pay', 'roles']
  if (!scope.department) cuts.push('departments')
  if (!scope.category) cuts.push('categories')
  const cut = cuts.includes(chosen) ? chosen : 'pay'

  const rows = useMemo<ChartRow[]>(() => {
    const explore = (filters: Partial<Filters>) => () =>
      onExplore({ ...scope, ...filters })
    const byRole = ({ slug, label }: { slug: string; label: string }) => ({
      key: slug,
      label,
      onClick: explore({ q: label.split(' / ')[0] ?? label }),
    })

    switch (cut) {
      case 'departments':
        return report.departments.map((entry) => ({
          key: entry.value,
          label: entry.value,
          value: entry.count,
          onClick: explore({ department: entry.value }),
        }))
      case 'categories':
        return report.categories.map((entry) => ({
          key: entry.value,
          label: rubroLabel(entry.value, entry.label, t),
          value: entry.count,
          onClick: explore({ category: entry.value }),
        }))
      case 'roles':
        return report.roles.map((entry) => ({
          ...byRole(entry),
          value: entry.count,
        }))
      case 'pay':
        /* `salary` ya viene vacío con menos de cinco sueldos publicados. Queda el
           orden del informe, los puestos más buscados primero: por sueldo, un
           aviso mal cargado encabezaría la lista. */
        return report.roles.flatMap((entry) =>
          entry.salary
            ? [
                {
                  ...byRole(entry),
                  value: entry.salary.median,
                  note: t('business.market.payNote', {
                    median: pesos(entry.salary.median, tag),
                    n: entry.salary.count,
                  }),
                },
              ]
            : [],
        )
    }
  }, [cut, report, scope, onExplore, t, tag])

  const { salary } = report
  const outOf = (n: number) =>
    t('business.market.fig.of', { n, total: report.count })

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Figure
          label={t('business.market.fig.offers')}
          note={t('business.market.fig.fresh', { n: report.fresh30 })}
          value={report.count.toLocaleString(tag)}
        />
        <Figure
          label={t('market.salary.median')}
          note={
            salary
              ? t('business.market.fig.band', {
                  min: pesos(salary.p25, tag),
                  max: pesos(salary.p75, tag),
                })
              : t('business.market.fig.noSalary')
          }
          value={salary ? pesos(salary.median, tag) : '—'}
        />
        <Figure
          label={t('business.market.fig.publish')}
          note={outOf(report.withSalary)}
          value={formatShare(report.withSalary, report.count)}
        />
        <Figure
          label={t('business.market.fig.entry')}
          note={outOf(report.noExperience)}
          value={formatShare(report.noExperience, report.count)}
        />
      </div>

      <BusinessCard
        footer={<p>{t('business.market.source')}</p>}
        hint={t(
          cut === 'pay'
            ? 'business.market.payHint'
            : 'business.market.countHint',
        )}
        title={t('business.market.chart')}
      >
        <Tabs
          className="mb-4"
          label={t('business.market.chart')}
          layoutId="business-market-cut"
          options={cuts.map((value) => ({
            value,
            label: t(`business.market.cut.${value}`),
          }))}
          scroll
          value={cut}
          onChange={setCut}
        />
        <Chart
          additive={cut !== 'pay'}
          empty={t('business.market.noPay')}
          kind="bars"
          rows={rows.slice(0, MAX_ROWS)}
        />
      </BusinessCard>
    </>
  )
}
