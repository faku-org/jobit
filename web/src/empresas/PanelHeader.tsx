import { Building2, LogOut } from 'lucide-react'
import { BrandLockup } from '../components/page/BrandLockup.tsx'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { COMPANY_STATUS_LABEL, type Company } from './api.ts'

const STATUS_BADGE: Record<Company['status'], string> = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  suspended: 'bg-red-100 text-red-700',
}

const pillClass =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-sky bg-surface px-3 py-1.5 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const ctaPillClass =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border border-panel bg-panel px-3 py-1.5 text-[0.8125rem] font-semibold text-onpanel transition-colors hover:bg-panel/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

export interface PanelTab {
  id: string
  label: MessageKey
}

/**
 * La cabecera del panel de empresa, la misma en `/empresas/entrar` y en
 * `/empresas/<slug>/admin`: marca de JobIt, vidrio `surface-glass` pegajoso
 * con fallback sólido (la utilidad de `index.css`), las pastillas de siempre
 * y, con sesión, la empresa con su logo y estado, sus secciones y Salir.
 */
export function PanelHeader({
  company,
  tabs,
  tab,
  onTab,
  onLeave,
}: {
  /** Sin empresa (la entrada) van las pastillas de navegación del sitio. */
  company?: Company
  tabs?: readonly PanelTab[]
  tab?: string
  onTab?: (id: string) => void
  onLeave?: () => void
}) {
  const t = useT()
  return (
    <header className="surface-glass sticky top-0 z-30 border-b border-line shadow-[var(--shadow-hairline)]">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 sm:px-5">
        <BrandLockup tagline />

        {company ? (
          <>
            <span aria-hidden className="hidden h-8 w-px bg-line sm:block" />
            <span className="flex min-w-0 items-center gap-2">
              {company.logo ? (
                <img
                  alt=""
                  className="brand-mark size-8 shrink-0 rounded-full object-cover"
                  src={company.logo}
                />
              ) : (
                <span
                  aria-hidden
                  className="brand-mark grid size-8 shrink-0 place-items-center rounded-full bg-panel text-onpanel"
                >
                  <Building2 className="size-4" />
                </span>
              )}
              <span className="min-w-0">
                <span className="flex items-baseline gap-1.5">
                  <span className="truncate text-[0.9375rem] leading-tight font-semibold tracking-tight text-ink">
                    {company.name}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[0.625rem] font-semibold ${STATUS_BADGE[company.status]}`}
                  >
                    {t(COMPANY_STATUS_LABEL[company.status])}
                  </span>
                </span>
                <span className="block truncate text-xs text-muted">
                  {t('panel.tab.account')}
                </span>
              </span>
            </span>
            <span className="ml-auto flex items-center gap-1.5">
              <a className={`${pillClass} hidden sm:inline-flex`} href="/">
                {t('header.search')}
              </a>
              <button className={ctaPillClass} type="button" onClick={onLeave}>
                <LogOut aria-hidden className="size-3.5" />
                {t('panel.leave')}
              </button>
            </span>
          </>
        ) : (
          <nav
            aria-label={t('header.nav')}
            className="ml-auto flex flex-wrap items-center gap-1.5"
          >
            <a className={`${pillClass} max-sm:hidden`} href="/">
              {t('header.search')}
            </a>
            <a className={pillClass} href="/empresas">
              {t('header.companies')}
            </a>
            <a className={ctaPillClass} href="/publicar">
              {t('header.publish')}
            </a>
          </nav>
        )}
      </div>

      {company && tabs && onTab ? (
        <nav
          aria-label={company.name}
          className="mx-auto flex max-w-3xl gap-1.5 overflow-x-auto px-4 pb-2.5 sm:px-5"
        >
          {tabs.map((item) => (
            <button
              aria-current={tab === item.id ? 'page' : undefined}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                tab === item.id
                  ? 'bg-panel text-onpanel'
                  : 'border border-sky bg-surface/80 text-muted hover:bg-mist hover:text-ink'
              }`}
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </nav>
      ) : null}
    </header>
  )
}
