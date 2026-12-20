import { useCallback, useState } from 'react'
import { SiteFooter } from '../components/page/SiteFooter.tsx'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { type Company, Unauthorized, logout } from './api.ts'
import { Metrics } from './Metrics.tsx'
import { Offers } from './Offers.tsx'
import { PanelHeader } from './PanelHeader.tsx'
import { Settings } from './settings/Settings.tsx'

const TABS = [
  { id: 'metrics', label: 'panel.tab.metrics' },
  { id: 'offers', label: 'panel.tab.offers' },
  { id: 'account', label: 'panel.tab.account' },
] as const satisfies readonly { id: string; label: MessageKey }[]

type Tab = (typeof TABS)[number]['id']

export function Dashboard({
  company: initialCompany,
  onLeft,
}: {
  company: Company
  onLeft: () => void
}) {
  const t = useT()
  const [company, setCompany] = useState(initialCompany)
  const [tab, setTab] = useState<Tab>('metrics')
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
    <div className="app-shell">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-onpanel"
        href="#contenido"
      >
        {t('a11y.skip')}
      </a>
      <PanelHeader
        company={company}
        tab={tab}
        tabs={TABS}
        onLeave={() =>
          void logout()
            .catch(() => {})
            .finally(onLeft)
        }
        onTab={(id) => {
          setTab(id as Tab)
          setError('')
        }}
      />

      <main
        className="mx-auto w-full max-w-3xl flex-1 px-5 py-6"
        id="contenido"
        tabIndex={-1}
      >
        {company.status === 'pending' ? (
          <p className="mb-4 rounded-xl border border-sky/70 bg-wash px-3.5 py-2.5 text-xs leading-relaxed text-ink">
            {t('panel.pending')}
          </p>
        ) : null}

        {error ? (
          <p className="mb-4 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger">
            {error}
          </p>
        ) : null}

        {tab === 'metrics' ? (
          <Metrics onFail={handle} />
        ) : tab === 'offers' ? (
          <Offers company={company} onFail={handle} />
        ) : (
          <Settings
            company={company}
            onFail={handle}
            onUpdated={setCompany}
            onLeft={onLeft}
          />
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
