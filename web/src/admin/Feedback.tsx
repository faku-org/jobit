import { Check, ChevronDown, RefreshCw } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { fadeUpTransition, revealPresence } from '../lib/motion.ts'
import {
  type AdminFeedback,
  type FeedbackComment,
  getFeedback,
  setFeedbackStatus,
} from './api.ts'
import { groupFeedback, type FeedbackGroup } from './feedbackGroups.ts'
import { FeedbackDetail } from './FeedbackDetail.tsx'
import {
  KIND_LABEL,
  formatFeedbackWhen,
  isFeedbackEmail,
  kindBadgeClass,
  safeHttpUrl,
  statusBadgeClass,
} from './feedbackDisplay.ts'

function ContactLine({ value }: { value: string }) {
  const t = useT()
  return (
    <p className="mt-2 text-xs text-soft">
      <span className="font-medium">{t('admin.feedback.contact')}:</span>{' '}
      {isFeedbackEmail(value) ? (
        <a
          className="text-link hover:underline"
          href={`mailto:${value.trim()}`}
        >
          {value}
        </a>
      ) : (
        value
      )}
    </p>
  )
}

function UrlLine({ value }: { value: string }) {
  const t = useT()
  const href = safeHttpUrl(value)
  return (
    <p className="mt-1 text-xs break-all text-muted">
      <span className="font-medium">{t('admin.feedback.url')}:</span>{' '}
      {href ? (
        <a
          className="break-all text-link hover:underline"
          href={href}
          rel="noreferrer noopener"
          target="_blank"
        >
          {value}
        </a>
      ) : (
        value
      )}
    </p>
  )
}

/**
 * Lo que reporta quien usa JobIt desde el botón de Feedback: bugs, ideas u
 * otra cosa, con el elemento marcado y la página si los dejó. Los reportes
 * repetidos (mismo mensaje y página) se agrupan en una tarjeta con su conteo
 * y se despliegan con el patrón de la casa. Cada reporte se abre en detalle
 * (contexto, captura, perfil y comentarios). Se puede marcar como resuelto
 * y reabrir; no se borra nada desde acá.
 */
export function Feedback({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const [items, setItems] = useState<AdminFeedback[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const load = useCallback(() => {
    setLoading(true)
    getFeedback()
      .then((body) => setItems(body.feedback))
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [onFail])

  useEffect(load, [load])

  const toggle = (group: FeedbackGroup) => {
    const next = group.open ? 'resolved' : 'open'
    const ids = new Set(
      group.items
        .filter((entry) => entry.status !== next)
        .map((entry) => entry.id),
    )
    setBusy(group.key)
    Promise.all([...ids].map((id) => setFeedbackStatus(id, next)))
      .then(() =>
        setItems((current) =>
          current.map((entry) =>
            ids.has(entry.id) ? { ...entry, status: next } : entry,
          ),
        ),
      )
      .catch(onFail)
      .finally(() => setBusy(''))
  }

  const toggleExpanded = (key: string) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const addComment = (comment: FeedbackComment) => {
    setItems((current) =>
      current.map((entry) =>
        entry.id === comment.feedback_id
          ? {
              ...entry,
              comments: [...(entry.comments ?? []), comment],
            }
          : entry,
      ),
    )
  }

  const groups = groupFeedback(items)
  const selected = items.find((entry) => entry.id === selectedId) ?? null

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
      ) : groups.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{t('admin.feedback.empty')}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {groups.map((group, index) => {
            const item = group.latest
            const isExpanded = expanded.has(group.key)
            const panelId = `feedback-reports-${index}`
            const commentCount = (item.comments ?? []).length
            return (
              <article
                className={`rounded-2xl border bg-surface p-4 ${
                  group.open ? 'border-sky/60' : 'border-sky/30 opacity-70'
                }`}
                key={group.key}
              >
                <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className={kindBadgeClass(item.kind)}>
                    {t(KIND_LABEL[item.kind])}
                  </span>
                  <span className={statusBadgeClass(group.open)}>
                    {group.open
                      ? t('admin.feedback.open')
                      : t('admin.feedback.resolved')}
                  </span>
                  {group.count > 1 ? (
                    <span className="rounded-full bg-wash px-2 py-0.5 text-[0.6875rem] font-medium text-soft tabular-nums">
                      {t('admin.feedback.times', { count: group.count })}
                    </span>
                  ) : null}
                  {commentCount > 0 ? (
                    <span className="rounded-full bg-wash px-2 py-0.5 text-[0.6875rem] font-medium text-soft tabular-nums">
                      {t('admin.feedback.commentsCount', {
                        count: commentCount,
                      })}
                    </span>
                  ) : null}
                  <span className="text-xs text-muted tabular-nums">
                    {formatFeedbackWhen(item.created_at)}
                  </span>
                </header>

                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                  {item.message}
                </p>

                {item.contact ? <ContactLine value={item.contact} /> : null}
                {item.url ? <UrlLine value={item.url} /> : null}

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

                {group.count > 1 ? (
                  <div className="mt-2">
                    <button
                      aria-controls={panelId}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      type="button"
                      onClick={() => toggleExpanded(group.key)}
                    >
                      <ChevronDown
                        aria-hidden
                        className={`size-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                      {t('admin.feedback.reports', { count: group.count })}
                    </button>
                    <AnimatePresence initial={false}>
                      {isExpanded ? (
                        <m.div
                          {...revealPresence}
                          className="grid overflow-hidden"
                          id={panelId}
                          transition={fadeUpTransition}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <ul className="mt-1.5 space-y-1">
                              {group.items.map((entry) => (
                                <li
                                  className="flex flex-wrap items-center gap-x-2 rounded-lg px-1.5 py-1 text-xs text-muted transition-colors hover:bg-mist"
                                  key={entry.id}
                                >
                                  <button
                                    className="flex flex-wrap gap-x-2 text-left hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                    type="button"
                                    onClick={() => setSelectedId(entry.id)}
                                  >
                                    <span className="tabular-nums">
                                      {formatFeedbackWhen(entry.created_at)}
                                    </span>
                                    <span>
                                      ·{' '}
                                      {entry.status === 'open'
                                        ? t('admin.feedback.open')
                                        : t('admin.feedback.resolved')}
                                    </span>
                                    {entry.kind !== item.kind ? (
                                      <span>· {t(KIND_LABEL[entry.kind])}</span>
                                    ) : null}
                                    {(entry.comments ?? []).length > 0 ? (
                                      <span>
                                        ·{' '}
                                        {t('admin.feedback.commentsCount', {
                                          count: (entry.comments ?? []).length,
                                        })}
                                      </span>
                                    ) : null}
                                  </button>
                                  {entry.contact ? (
                                    isFeedbackEmail(entry.contact) ? (
                                      <a
                                        className="text-link hover:underline"
                                        href={`mailto:${entry.contact.trim()}`}
                                      >
                                        {entry.contact}
                                      </a>
                                    ) : (
                                      <span>· {entry.contact}</span>
                                    )
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </m.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky/60 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                  >
                    {t('admin.feedback.openDetail')}
                  </button>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky/60 px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    disabled={busy === group.key}
                    type="button"
                    onClick={() => toggle(group)}
                  >
                    <Check aria-hidden className="size-3.5" />
                    {group.open
                      ? t('admin.feedback.resolve')
                      : t('admin.feedback.reopen')}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {selected ? (
        <FeedbackDetail
          item={selected}
          onClose={() => setSelectedId(null)}
          onComment={addComment}
          onFail={onFail}
        />
      ) : null}
    </div>
  )
}
