import { Building2, ExternalLink, LogOut } from '../lib/icons.tsx'
import { useId } from 'react'
import { BrandLockup } from '../components/page/BrandLockup.tsx'
import {
  ISLAND_PILL,
  ISLAND_PILL_PRIMARY,
  ISLAND_ROW,
  ISLAND_SHELL,
  islandIconButton,
  islandTab,
} from '../components/page/island-chrome.ts'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import type { Company } from './api.ts'
import { VISIBILITY_TEXT, panelVisibility } from './visibility.ts'

export interface PanelTab {
  id: string
  label: MessageKey
}

/** La línea de estado: un punto lleno si la página es pública, hueco si no. */
function VisibilityStatus({ company }: { company: Company }) {
  const t = useT()
  const hintId = useId()
  const visibility = panelVisibility(company)
  const text = VISIBILITY_TEXT[visibility]
  return (
    <span className="group relative block min-w-0">
      <button
        aria-describedby={hintId}
        className="flex max-w-full items-center gap-1.5 rounded-lg text-left text-xs text-onpanel/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        type="button"
      >
        <span
          aria-hidden
          className={`size-1.5 shrink-0 rounded-full ${
            visibility === 'visible'
              ? 'bg-sky'
              : 'border border-onpanel/60 bg-transparent'
          }`}
        />
        <span className="truncate">{t(text.label)}</span>
      </button>
      <span
        className="pointer-events-none absolute top-full left-0 z-10 mt-2 w-64 max-w-[calc(100vw-3rem)] rounded-xl bg-surface p-3 text-xs leading-relaxed whitespace-normal text-ink opacity-0 shadow-[var(--shadow-panel)] transition-opacity duration-150 group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
        id={hintId}
        role="tooltip"
      >
        {t(text.hint)}
      </span>
    </span>
  )
}

/**
 * La cabecera del panel de empresa, la misma isla del tablero: vidrio de
 * `--color-panel`, marca, y con sesión la empresa (logo, nombre y si su página
 * es pública) más dos botones redondos: Ver mi página (solo si es pública) y
 * Salir. Las secciones van en UNA fila de pastillas debajo. Sin sesión
 * (`/empresas/entrar`) lleva las pastillas de navegación del sitio.
 */
export function PanelHeader({
  company,
  tabs,
  tab,
  onTab,
  onLeave,
}: {
  company?: Company
  tabs?: readonly PanelTab[]
  tab?: string
  onTab?: (id: string) => void
  onLeave?: () => void
}) {
  const t = useT()
  const visible = company ? panelVisibility(company) === 'visible' : false
  return (
    <>
      <div className="pointer-events-none sticky top-0 z-40 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <header className={`${ISLAND_SHELL} mx-auto max-w-3xl`}>
          <div className={ISLAND_ROW}>
            <BrandLockup compact={Boolean(company)} onPanel />

            {company ? (
              <>
                <span
                  aria-hidden
                  className="hidden h-6 w-px shrink-0 bg-onpanel/20 sm:block"
                />
                <span className="flex min-w-0 flex-1 items-center gap-2.5">
                  {company.logo ? (
                    <img
                      alt=""
                      className="size-8 shrink-0 rounded-full bg-onpanel-wash object-cover"
                      src={company.logo}
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-onpanel-wash text-onpanel"
                    >
                      <Building2 className="size-4" />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-lead leading-tight font-semibold tracking-tight">
                      {company.name}
                    </span>
                    <VisibilityStatus company={company} />
                  </span>
                </span>
                {visible ? (
                  <a
                    aria-label={t('header.viewPage')}
                    className={islandIconButton(false)}
                    href={`/empresas/${company.slug}`}
                    title={t('header.viewPage')}
                  >
                    <ExternalLink aria-hidden className="size-4" />
                  </a>
                ) : null}
                <button
                  aria-label={t('panel.leave')}
                  className={islandIconButton(false)}
                  title={t('panel.leave')}
                  type="button"
                  onClick={onLeave}
                >
                  <LogOut aria-hidden className="size-4" />
                </button>
              </>
            ) : (
              <nav
                aria-label={t('header.nav')}
                className="ml-auto flex items-center gap-1.5"
              >
                <a className={`${ISLAND_PILL} hidden sm:inline-flex`} href="/">
                  {t('header.search')}
                </a>
                <a className={`${ISLAND_PILL} inline-flex`} href="/empresas">
                  {t('header.companies')}
                </a>
                <a
                  className={`${ISLAND_PILL_PRIMARY} inline-flex`}
                  href="/publicar"
                >
                  {t('header.publish')}
                </a>
              </nav>
            )}
          </div>
        </header>
      </div>

      {company && tabs && onTab ? (
        <nav
          aria-label={company.name}
          className="mx-auto flex w-full max-w-3xl gap-1.5 overflow-x-auto px-5 pt-4 pb-1"
        >
          {tabs.map((item) => (
            <button
              aria-current={tab === item.id ? 'page' : undefined}
              className={islandTab(tab === item.id)}
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
            >
              {t(item.label)}
            </button>
          ))}
        </nav>
      ) : null}
    </>
  )
}
