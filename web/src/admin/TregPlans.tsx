import { Loader2, X } from '../lib/icons.tsx'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import {
  type TregPlan,
  grantTregPlan,
  listTregPlans,
  revokeTregPlan,
} from './api.ts'

interface Props {
  onFail: (cause: unknown) => void
}

const DAY_OPTIONS = [7, 30, 90] as const

/**
 * Plan premium de cuentas de usuario (#265), a mano: sube el cupo diario de la
 * clave compartida de Treg. Vence solo por fecha, igual que los destacados.
 */
export function TregPlans({ onFail }: Props) {
  const t = useT()
  const [plans, setPlans] = useState<TregPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [handle, setHandle] = useState('')
  const [days, setDays] = useState<number>(30)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(() => {
    listTregPlans()
      .then((data) => setPlans(data.plans))
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [onFail])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const clean = handle.trim()
  const grant = () => {
    if (!clean) return
    setBusyId('grant')
    grantTregPlan(clean, days)
      .then(() => {
        setHandle('')
        void refresh()
      })
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const revoke = (plan: TregPlan) => {
    setBusyId(plan.user_id)
    revokeTregPlan(plan.handle)
      .then(() => {
        void refresh()
      })
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const active = plans.filter((plan) => plan.active)
  const expired = plans.filter((plan) => !plan.active)

  return (
    <>
      <p className="text-xs text-muted">{t('admin.treg.lead')}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-sky/60 bg-surface px-3 py-2.5">
        <label className="sr-only" htmlFor="treg-plan-handle">
          {t('admin.treg.handle')}
        </label>
        <input
          className="min-w-0 flex-1 rounded-lg border border-sky/70 bg-surface px-2.5 py-1.5 text-xs text-ink"
          id="treg-plan-handle"
          placeholder={t('admin.treg.handlePlaceholder')}
          value={handle}
          onChange={(event) => setHandle(event.target.value)}
        />
        <label className="sr-only" htmlFor="treg-plan-days">
          {t('admin.treg.days')}
        </label>
        <select
          className="rounded-lg border border-sky/70 bg-surface px-2 py-1.5 text-xs text-ink"
          id="treg-plan-days"
          value={days}
          onChange={(event) => setDays(Number(event.target.value))}
        >
          {DAY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t('admin.boosts.daysOption', { n: option })}
            </option>
          ))}
        </select>
        <button
          className="inline-flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1.5 text-xs font-medium text-onpanel disabled:opacity-50"
          disabled={clean === '' || busyId === 'grant'}
          title={clean === '' ? t('admin.treg.invalid') : undefined}
          type="button"
          onClick={grant}
        >
          {busyId === 'grant' ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : null}
          {t('admin.treg.grant')}
        </button>
      </div>

      {loading ? (
        <p className="mt-6 text-xs text-muted">{t('panel.loading')}</p>
      ) : plans.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {t('admin.treg.empty')}
        </p>
      ) : (
        <>
          <h2 className="mt-5 text-xs font-semibold tracking-tight text-ink">
            {t('admin.treg.activeTitle')}
          </h2>
          {active.length === 0 ? (
            <p className="mt-2 text-xs text-muted">
              {t('admin.treg.activeEmpty')}
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {active.map((plan) => (
                <li
                  key={plan.user_id}
                  className="flex flex-wrap items-center gap-x-2 gap-y-2 rounded-xl border border-sky/60 bg-surface px-3 py-2.5"
                >
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">
                    @{plan.handle}
                  </span>
                  <span className="text-xs text-muted tabular-nums">
                    {t('admin.treg.until', { date: plan.until })}
                  </span>
                  <button
                    aria-label={t('admin.treg.revokeAria', {
                      handle: plan.handle,
                    })}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink disabled:opacity-50"
                    disabled={busyId === plan.user_id}
                    type="button"
                    onClick={() => revoke(plan)}
                  >
                    {busyId === plan.user_id ? (
                      <Loader2 aria-hidden className="size-3.5 animate-spin" />
                    ) : (
                      <X aria-hidden className="size-3.5" />
                    )}
                    {t('admin.treg.revoke')}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {expired.length > 0 ? (
            <>
              <h2 className="mt-5 text-xs font-semibold tracking-tight text-ink">
                {t('admin.treg.expiredTitle')}
              </h2>
              <ul className="mt-2 space-y-2">
                {expired.map((plan) => (
                  <li
                    key={plan.user_id}
                    className="flex flex-wrap items-center gap-x-2 rounded-xl border border-sky/40 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 flex-1 truncate text-muted">
                      @{plan.handle}
                    </span>
                    <span className="text-muted tabular-nums">
                      {t('admin.treg.until', { date: plan.until })}
                    </span>
                    <button
                      aria-label={t('admin.treg.revokeAria', {
                        handle: plan.handle,
                      })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1 text-xs font-medium text-ink disabled:opacity-50"
                      disabled={busyId === plan.user_id}
                      type="button"
                      onClick={() => revoke(plan)}
                    >
                      {t('admin.treg.revoke')}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </>
      )}
    </>
  )
}
