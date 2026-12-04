import { Inbox, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useSession } from '../../hooks/useSession.ts'
import {
  type MyApplications,
  dismissNotice,
  fetchMyApplications,
  withdrawApplication,
} from '../../lib/postulaciones.ts'
import { PageHeader } from '../page/PageHeader.tsx'

const EMPTY: MyApplications = { applications: [], notices: [] }

/**
 * Lo que la persona mandó con preguntas y lo que la empresa descartó. Es una
 * página con su enlace (`?view=postulaciones`), no un modal. No muestra las
 * respuestas: esas las lee la empresa y la persona ya las sabe; acá se ve
 * cuánto se conservan y se puede retirar la postulación, que la borra.
 */
export function MyApplicationsPage({ onBack }: { onBack: () => void }) {
  const t = useT()
  const { user, ready } = useSession()
  const [data, setData] = useState<MyApplications>(EMPTY)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [confirming, setConfirming] = useState('')

  const load = useCallback(async () => {
    const result = await fetchMyApplications()
    if (result.ok) {
      setData(result.value)
      setState('ready')
    } else {
      setState('error')
    }
  }, [])

  useEffect(() => {
    if (!ready || !user) return
    void load()
  }, [ready, user, load])

  const withdraw = async (id: string) => {
    if (confirming !== id) {
      setConfirming(id)
      return
    }
    setConfirming('')
    await withdrawApplication(id)
    await load()
  }

  const dismiss = async (id: string) => {
    await dismissNotice(id)
    await load()
  }

  return (
    <div className="mt-6 max-w-2xl space-y-5">
      <PageHeader
        icon={<Inbox aria-hidden className="size-5" />}
        lead={t('applications.lead')}
        title={t('applications.title')}
        onBack={onBack}
      />

      {ready && !user ? (
        <p className="text-sm text-muted">
          {t('applications.login')}{' '}
          <a
            className="font-medium text-brand underline underline-offset-2"
            href="/?view=settings"
          >
            {t('apply.settings')}
          </a>
        </p>
      ) : null}

      {user && state === 'loading' ? (
        <p className="text-sm text-muted">{t('applications.loading')}</p>
      ) : null}
      {user && state === 'error' ? (
        <p className="text-sm text-danger" role="alert">
          {t('applications.error')}
        </p>
      ) : null}

      {data.notices.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold tracking-wide text-muted uppercase">
            {t('applications.notices')}
          </h2>
          <ul className="space-y-2">
            {data.notices.map((notice) => (
              <li
                key={notice.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-sky/50 bg-surface px-4 py-3 text-sm text-ink"
              >
                <span>
                  {t('applications.discarded', { title: notice.offer_title })}
                </span>
                <button
                  className="shrink-0 rounded-lg text-xs font-medium text-brand underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  type="button"
                  onClick={() => void dismiss(notice.id)}
                >
                  {t('applications.dismiss')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {user && state === 'ready' && data.applications.length === 0 ? (
        <p className="text-sm text-muted">{t('applications.empty')}</p>
      ) : null}

      {data.applications.length > 0 ? (
        <ul className="space-y-3">
          {data.applications.map((application) => (
            <li
              key={application.id}
              className="rounded-2xl border border-sky/50 bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {application.offer_title}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {application.company_name} ·{' '}
                    {t('applications.sentOn', { day: application.created_on })}
                  </p>
                </div>
                <button
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                    confirming === application.id
                      ? 'bg-danger-solid text-ondanger'
                      : 'text-muted hover:text-ink'
                  }`}
                  type="button"
                  onClick={() => void withdraw(application.id)}
                >
                  <Trash2 aria-hidden className="size-3.5" />
                  {confirming === application.id
                    ? t('applications.withdrawSure')
                    : t('applications.withdraw')}
                </button>
              </div>
              <p className="mt-2 text-xs text-soft">
                {application.kept
                  ? t('applications.kept')
                  : application.retained_until
                    ? t('applications.until', {
                        day: application.retained_until,
                      })
                    : t('applications.open')}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
