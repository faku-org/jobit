import { LogOut } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import {
  type Company,
  COMPANY_STATUS_LABEL,
  Unauthorized,
  logout,
} from './api.ts'
import { Metrics } from './Metrics.tsx'
import { Offers } from './Offers.tsx'
import { Settings } from './settings/Settings.tsx'

const TABS = [
  { id: 'metrics', label: 'panel.tab.metrics' },
  { id: 'offers', label: 'panel.tab.offers' },
  { id: 'account', label: 'panel.tab.account' },
] as const satisfies readonly { id: string; label: MessageKey }[]

type Tab = (typeof TABS)[number]['id']

const STATUS_BADGE: Record<Company['status'], string> = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  suspended: 'bg-red-100 text-red-700',
}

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
    <div className="min-h-svh">
      <header className="border-b border-sky/60 bg-surface">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-3.5">
          <h1 className="truncate text-[15px] font-semibold tracking-tight text-ink">
            {company.name}
          </h1>
          <span
            className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[company.status]}`}
          >
            {t(COMPANY_STATUS_LABEL[company.status])}
          </span>
          <button
            className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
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

        <nav className="mx-auto flex max-w-3xl gap-1 px-5">
          {TABS.map((item) => (
            <button
              key={item.id}
              aria-current={tab === item.id ? 'page' : undefined}
              className={`-mb-px border-b-2 px-2.5 py-2 text-xs font-medium ${tab === item.id ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'}`}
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

      <main className="mx-auto max-w-3xl px-5 py-6">
        {company.status === 'pending' ? (
          <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800">
            {t('panel.pending')}
          </p>
        ) : null}

        {error ? (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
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
    </div>
  )
}
