import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { useMarket } from '../../hooks/useMarket.ts'
import { useRates } from '../../hooks/useRates.ts'
import {
  Banknote,
  Calculator,
  ChartColumn,
  Globe,
  type IconComponent,
  Landmark,
  Sparkles,
  TrendingUp,
  Wallet,
} from '../../lib/icons.tsx'
import type { Filters } from '../../lib/types.ts'
import { PageHeader } from '../page/PageHeader.tsx'
import { SectionTransition } from '../ui/SectionTransition.tsx'
import { Tabs } from '../ui/Tabs.tsx'
import { BusinessMarket, type MarketScope } from './BusinessMarket.tsx'
import {
  BusinessCard,
  IndicatorCards,
  IrpfCard,
  MonotributoCard,
  PendingCard,
  RatesCard,
  SectorsCard,
} from './Indicators.tsx'
import {
  BUSINESS_GROUPS,
  BUSINESS_SECTIONS,
  type BusinessSection,
  DEFAULT_SECTION,
  SECTION_TEXT,
  sectionFromHash,
} from './business-sections.ts'

interface BusinessPageProps {
  market: ReturnType<typeof useMarket>
  /** La sección con la que abre; sin ella, la del ancla. */
  initialSection?: BusinessSection
  onBack: () => void
  onExplore: (filters: Partial<Filters>) => void
  onOpenSalary: () => void
}

const SECTION_ICONS: Record<BusinessSection, IconComponent> = {
  pais: Globe,
  precios: TrendingUp,
  sueldos: Banknote,
  irpf: Calculator,
  impuestos: Landmark,
  monotributo: Wallet,
  mercado: ChartColumn,
  asesoria: Sparkles,
}

const sectionInUrl = (): BusinessSection | null =>
  typeof window === 'undefined' ? null : sectionFromHash(window.location.hash)

/**
 * Emprendedores: indicadores oficiales, el mercado visto desde quien contrata
 * y la asesoría que todavía no existe. Una sección por vez, con el índice a la
 * izquierda (pestañas en el teléfono) y la sección en el ancla, como
 * Configuración. Es pública: no pide cuenta ni guarda nada (ver
 * `docs/emprendedores.md`).
 */
export function BusinessPage({
  market,
  initialSection,
  onBack,
  onExplore,
  onOpenSalary,
}: BusinessPageProps) {
  const t = useT()
  const tabs = useRef<HTMLDivElement>(null)
  const [section, setSection] = useState<BusinessSection>(
    () => initialSection ?? sectionInUrl() ?? DEFAULT_SECTION,
  )
  /* Viven acá y no en su sección: cambiar de sección no pierde lo elegido ni
     vuelve a pedir las cotizaciones. */
  const [scope, setScope] = useState<MarketScope>({
    category: '',
    department: '',
  })
  const rates = useRates()

  useEffect(() => {
    const url = new URL(window.location.href)
    url.hash = section
    window.history.replaceState(window.history.state, '', url)
    tabs.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [section])

  useEffect(() => {
    const onHashChange = () =>
      setSection((current) => sectionInUrl() ?? current)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const choose = (next: BusinessSection) => {
    setSection(next)
    window.scrollTo({ top: 0 })
  }

  const go = (next: BusinessSection) => (event: MouseEvent) => {
    /* Es un enlace de verdad: abrirlo en otra pestaña sigue andando. */
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return
    event.preventDefault()
    choose(next)
  }

  const content = () => {
    switch (section) {
      case 'pais':
        return (
          <>
            <IndicatorCards section="pais" />
            <SectorsCard />
          </>
        )
      case 'precios':
        return (
          <>
            <IndicatorCards section="precios" />
            <RatesCard {...rates} />
          </>
        )
      case 'sueldos':
        return (
          <>
            <IndicatorCards section="sueldos" />
            <PendingCard section="sueldos" />
          </>
        )
      case 'irpf':
        return <IrpfCard onOpenSalary={onOpenSalary} />
      case 'impuestos':
        return <IndicatorCards section="impuestos" />
      case 'monotributo':
        return (
          <>
            <MonotributoCard />
            <IndicatorCards section="monotributo" />
            <PendingCard section="monotributo" />
          </>
        )
      case 'mercado':
        return (
          <BusinessMarket
            market={market}
            scope={scope}
            onChangeScope={setScope}
            onExplore={onExplore}
          />
        )
      case 'asesoria':
        return <Advisory />
    }
  }

  return (
    <div className="mt-6 space-y-6">
      <PageHeader
        icon={<Landmark aria-hidden className="size-4" />}
        lead={t('business.lead')}
        title={t('business.title')}
        onBack={onBack}
      />

      <div className="md:grid md:grid-cols-[14.5rem_minmax(0,1fr)] md:items-start md:gap-10">
        <nav
          aria-label={t('business.nav')}
          className="sticky top-28 hidden space-y-4 md:block"
        >
          {BUSINESS_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 pb-1 text-xs font-semibold text-muted">
                {t(group.label)}
              </p>
              <ul className="flex flex-col gap-1">
                {group.sections.map((id) => {
                  const Icon = SECTION_ICONS[id]
                  const active = id === section
                  return (
                    <li key={id}>
                      <a
                        aria-current={active ? 'true' : undefined}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                          active
                            ? 'bg-panel text-onpanel'
                            : 'text-muted hover:bg-surface hover:text-ink'
                        }`}
                        href={`?view=business#${id}`}
                        onClick={go(id)}
                      >
                        <Icon aria-hidden className="size-4 shrink-0" />
                        {t(SECTION_TEXT[id].label)}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="min-w-0 md:max-w-[45rem]">
          <div
            ref={tabs}
            className="sticky top-[calc(4.25rem+env(safe-area-inset-top))] z-10 -mx-4 mb-4 bg-mist px-4 py-2 md:hidden"
          >
            <Tabs
              label={t('business.nav')}
              layoutId="business-section"
              options={BUSINESS_SECTIONS.map((id) => ({
                value: id,
                label: t(SECTION_TEXT[id].label),
                icon: SECTION_ICONS[id],
              }))}
              scroll
              value={section}
              onChange={choose}
            />
          </div>

          <SectionTransition className="flex flex-col gap-4" id={section}>
            <div>
              <h2 className="text-lead font-semibold tracking-tight text-ink">
                {t(SECTION_TEXT[section].label)}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {t(SECTION_TEXT[section].lead)}
              </p>
            </div>
            {content()}
            {section === 'mercado' || section === 'asesoria' ? null : (
              <p className="text-xs leading-relaxed text-muted">
                {t('business.disclaimer')}
              </p>
            )}
          </SectionTransition>
        </div>
      </div>
    </div>
  )
}

/** Lo que todavía no existe, dicho así: sin botón, sin precio y sin una lista
 * de espera que junte correos. */
function Advisory() {
  const t = useT()
  return (
    <>
      <BusinessCard
        hint={t('business.advisory.soonHint')}
        title={t('business.advisory.soon')}
      />
      <BusinessCard
        hint={t('business.advisory.whatHint')}
        title={t('business.advisory.what')}
      />
      <BusinessCard
        hint={t('business.advisory.dataHint')}
        title={t('business.advisory.data')}
      />
    </>
  )
}
