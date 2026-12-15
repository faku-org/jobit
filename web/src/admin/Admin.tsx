import { LogOut } from 'lucide-react'
import { useCallback, useState } from 'react'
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
import { Usage } from './Usage.tsx'

const TABS = [
  { id: 'companies', label: 'admin.tab.companies' },
  { id: 'offers', label: 'admin.tab.offers' },
  { id: 'services', label: 'admin.tab.services' },
  { id: 'featured', label: 'admin.tab.featured' },
  { id: 'feedback', label: 'admin.tab.feedback' },
  { id: 'metrics', label: 'admin.tab.metrics' },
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
      <header className="border-b border-sky/60 bg-surface">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3.5">
          <h1 className="text-[0.9375rem] font-semibold tracking-tight text-ink">
            {t('admin.title')}
          </h1>
          <span className="text-xs text-muted">
            {total === 1 ? t('admin.countOne') : t('admin.count', { n: total })}
          </span>
          <button
            className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
            type="button"
            onClick={() =>
              void logout()
                .catch(() => {})
                .finally(onLeft)
            }
          >
            <LogOut aria-hidden className="size-3.5" />
            {t('panel.leave')}
          </button>
        </div>

        <nav className="mx-auto flex max-w-3xl gap-1 overflow-x-auto px-5">
          {TABS.map((item) => (
            <button
              key={item.id}
              aria-current={tab === item.id ? 'page' : undefined}
              className={`-mb-px inline-flex min-h-10 shrink-0 items-center border-b-2 px-2.5 py-2 text-xs font-medium whitespace-nowrap ${tab === item.id ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'}`}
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
      </header>

      <main
        className="mx-auto max-w-3xl px-5 py-6"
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
