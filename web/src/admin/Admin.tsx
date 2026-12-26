import { LogOut } from '../lib/icons.tsx'
import { useCallback, useState } from 'react'
import { BrandLockup } from '../components/page/BrandLockup.tsx'
import {
  ISLAND_ROW,
  ISLAND_SHELL,
  islandIconButton,
  islandTab,
} from '../components/page/island-chrome.ts'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { Unauthorized, logout } from './api.ts'
import { Admins } from './Admins.tsx'
import { Boosts } from './Boosts.tsx'
import { Changelog } from './Changelog.tsx'
import { Companies } from './Companies.tsx'
import { Feedback } from './Feedback.tsx'
import { Metrics } from './Metrics.tsx'
import { Offers } from './Offers.tsx'
import { Services } from './Services.tsx'
import { TregPlans } from './TregPlans.tsx'
import { Usage } from './Usage.tsx'

const TABS = [
  { id: 'companies', label: 'admin.tab.companies' },
  { id: 'offers', label: 'admin.tab.offers' },
  { id: 'services', label: 'admin.tab.services' },
  { id: 'featured', label: 'admin.tab.featured' },
  { id: 'feedback', label: 'admin.tab.feedback' },
  { id: 'metrics', label: 'admin.tab.metrics' },
  { id: 'treg', label: 'admin.tab.treg' },
  { id: 'usage', label: 'admin.tab.usage' },
  { id: 'admins', label: 'admin.tab.admins' },
  { id: 'changelog', label: 'admin.tab.changelog' },
] as const satisfies readonly { id: string; label: MessageKey }[]

type Tab = (typeof TABS)[number]['id']

export function Admin({ onLeft }: { onLeft: () => void }) {
  const t = useT()
  const [tab, setTab] = useState<Tab>('companies')
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')

  /** Una sesión vencida saca de la pantalla, no muestra un error rojo. */
  const handle = useCallback(
    (cause: unknown) => {
      if (cause instanceof Unauthorized) return onLeft()
      setError(cause instanceof Error ? cause.message : t('panel.failed'))
    },
    [onLeft, t],
  )

  return (
    <div className="min-h-svh">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-onpanel"
        href="#contenido"
      >
        {t('a11y.skip')}
      </a>
      <h1 className="sr-only">{t('admin.title')}</h1>
      <div className="pointer-events-none sticky top-0 z-40 px-4 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <header className={`${ISLAND_SHELL} mx-auto max-w-3xl`}>
          <div className={ISLAND_ROW}>
            <BrandLockup compact onPanel />
            <span
              aria-hidden
              className="hidden h-6 w-px shrink-0 bg-onpanel/20 sm:block"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-onpanel/70">
              {total === 1
                ? t('admin.countOne')
                : t('admin.count', { n: total })}
            </span>
            <button
              aria-label={t('panel.leave')}
              className={islandIconButton(false)}
              title={t('panel.leave')}
              type="button"
              onClick={() =>
                void logout()
                  .catch(() => {})
                  .finally(onLeft)
              }
            >
              <LogOut aria-hidden className="size-4" />
            </button>
          </div>
        </header>
      </div>

      <nav
        aria-label={t('admin.title')}
        className="mx-auto flex w-full max-w-3xl gap-1.5 overflow-x-auto px-5 pt-4 pb-1"
      >
        {TABS.map((item) => (
          <button
            key={item.id}
            aria-current={tab === item.id ? 'page' : undefined}
            className={islandTab(tab === item.id)}
            type="button"
            onClick={() => {
              setTab(item.id)
              setError('')
            }}
          >
            {t(item.label)}
          </button>
        ))}
      </nav>

      <main
        className={`mx-auto px-5 py-6 ${tab === 'metrics' ? 'max-w-5xl' : 'max-w-3xl'}`}
        id="contenido"
        tabIndex={-1}
      >
        {error ? (
          <p className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : null}

        {/* Las dos pestañas se montan y desmontan a propósito: al volver
            releen, que es lo que hace falta cuando aprobar una empresa cambia
            lo que la otra puede mostrar. */}
        {tab === 'companies' ? (
          <Companies onCount={setTotal} onFail={handle} />
        ) : tab === 'offers' ? (
          <Offers onFail={handle} />
        ) : tab === 'services' ? (
          <Services onFail={handle} />
        ) : tab === 'featured' ? (
          <Boosts onFail={handle} />
        ) : tab === 'feedback' ? (
          <Feedback onFail={handle} />
        ) : tab === 'metrics' ? (
          <Metrics onFail={handle} />
        ) : tab === 'treg' ? (
          <TregPlans onFail={handle} />
        ) : tab === 'usage' ? (
          <Usage onFail={handle} />
        ) : tab === 'changelog' ? (
          <Changelog />
        ) : (
          <Admins onFail={handle} />
        )}
      </main>
    </div>
  )
}
