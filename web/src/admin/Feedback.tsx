import { Check, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { type AdminFeedback, getFeedback, setFeedbackStatus } from './api.ts'

const KIND_LABEL: Record<AdminFeedback['kind'], MessageKey> = {
  bug: 'admin.feedback.kind.bug',
  idea: 'admin.feedback.kind.idea',
  other: 'admin.feedback.kind.other',
  report: 'admin.feedback.kind.report',
}

/**
 * Lo que reporta quien usa JobIt desde el botón de Feedback: bugs, ideas u
 * otra cosa, con el elemento marcado y la página si los dejó. Se puede marcar
 * como resuelto y reabrir; no se borra nada desde acá.
 */
export function Feedback({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const [items, setItems] = useState<AdminFeedback[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    getFeedback()
      .then((body) => setItems(body.feedback))
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [onFail])

  useEffect(load, [load])

  const toggle = (item: AdminFeedback) => {
    const next = item.status === 'open' ? 'resolved' : 'open'
    setBusy(item.id)
    setFeedbackStatus(item.id, next)
      .then(() =>
        setItems((current) =>
          current.map((entry) =>
            entry.id === item.id ? { ...entry, status: next } : entry,
          ),
        ),
      )
      .catch(onFail)
      .finally(() => setBusy(''))
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-relaxed text-muted">
          {t('admin.feedback.lead')}
        </p>
        <button
          aria-label={t('admin.feedback.refresh')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky/60 px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-brand hover:text-ink"
          type="button"
          onClick={load}
        >
          <RefreshCw aria-hidden className="size-3.5" />
        </button>
      </div>

      {loading ? (
        <p className="mt-4 text-xs text-muted">{t('admin.feedback.loading')}</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t('admin.feedback.empty')}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <article
              className={`rounded-2xl border bg-surface p-4 ${
                item.status === 'open'
                  ? 'border-sky/60'
                  : 'border-sky/30 opacity-70'
              }`}
              key={item.id}
            >
              <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-semibold ${
                    item.kind === 'bug'
                      ? 'bg-red-600/10 text-red-700 dark:text-red-300'
                      : 'bg-brand/10 text-brand'
                  }`}
                >
                  {t(KIND_LABEL[item.kind])}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
                    item.status === 'open'
                      ? 'bg-wash text-soft'
                      : 'bg-brand/10 text-brand'
                  }`}
                >
                  {item.status === 'open'
                    ? t('admin.feedback.open')
                    : t('admin.feedback.resolved')}
                </span>
                <span className="text-xs text-muted tabular-nums">
                  {new Date(item.created_at).toLocaleString('es-UY', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                  })}
                </span>
              </header>

              <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                {item.message}
              </p>

              {item.contact ? (
                <p className="mt-2 text-xs text-soft">
                  <span className="font-medium">
                    {t('admin.feedback.contact')}:
                  </span>{' '}
                  {item.contact}
                </p>
              ) : null}

              {item.url ? (
                <p className="mt-1 text-xs break-all text-muted">
                  <span className="font-medium">
                    {t('admin.feedback.url')}:
                  </span>{' '}
                  {item.url}
                </p>
              ) : null}

              {item.selector ? (
                <div className="mt-2 rounded-xl bg-mist px-3 py-2">
                  <p className="text-[0.625rem] font-medium tracking-wide text-muted uppercase">
                    {t('admin.feedback.element')}
                  </p>
                  {item.element ? (
                    <p className="mt-0.5 text-xs font-medium text-ink">
                      {item.element}
                    </p>
                  ) : null}
                  <p className="mt-0.5 font-mono text-[0.625rem] break-all text-muted">
                    {item.selector}
                  </p>
                </div>
              ) : null}

              <div className="mt-3 flex justify-end">
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky/60 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand disabled:opacity-40"
                  disabled={busy === item.id}
                  type="button"
                  onClick={() => toggle(item)}
                >
                  <Check aria-hidden className="size-3.5" />
                  {item.status === 'open'
                    ? t('admin.feedback.resolve')
                    : t('admin.feedback.reopen')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
