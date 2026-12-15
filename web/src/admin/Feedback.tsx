import { ChevronDown, RefreshCw } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { fadeUpTransition, revealPresence } from '../lib/motion.ts'
import {
  type AdminFeedback,
  FEEDBACK_STATUSES,
  type FeedbackComment,
  type FeedbackStatus,
  getFeedback,
  setFeedbackStatus,
} from './api.ts'
import { FeedbackDetail } from './FeedbackDetail.tsx'
import {
  KIND_LABEL,
  STATUS_LABEL,
  formatFeedbackWhen,
  isFeedbackEmail,
  kindBadgeClass,
  safeHttpUrl,
  statusBadgeClass,
} from './feedbackDisplay.ts'
import { groupFeedback, type FeedbackGroup } from './feedbackGroups.ts'

const selectClass =
  'min-h-9 rounded-lg border border-sky/60 bg-surface px-2 py-1 text-xs font-medium whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-40'

function ContactLine({ value }: { value: string }) {
  const t = useT()
  return (
    <p className="mt-1.5 text-xs text-soft">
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

function StatusSelect({
  value,
  onChange,
  disabled = false,
  label,
}: {
  value: FeedbackStatus
  onChange: (next: FeedbackStatus) => void
  disabled?: boolean
  label: string
}) {
  const t = useT()
  return (
    <select
      aria-label={label}
      className={selectClass}
      disabled={disabled}
      value={value}
      onChange={(event) => onChange(event.target.value as FeedbackStatus)}
    >
      {FEEDBACK_STATUSES.map((status) => (
        <option key={status} value={status}>
          {t(STATUS_LABEL[status])}
        </option>
      ))}
    </select>
  )
}

/**
 * Lo que reporta quien usa JobIt desde el botón de Feedback: bugs, ideas u
 * otra cosa, con el elemento marcado y la página si los dejó. Los reportes
 * repetidos (mismo mensaje y página) se agrupan en una tarjeta con su conteo y
 * se despliegan con el patrón de la casa. El tablero se separa por estado
 * (abierto, en curso, resuelto, descartado) y cada reporte se abre en detalle
 * con contexto, captura, perfil, actividad y comentarios. No se borra nada.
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

  const updateStatuses = async (
    busyKey: string,
    ids: string[],
    next: FeedbackStatus,
  ) => {
    if (ids.length === 0) return
    setBusy(busyKey)
    try {
      await Promise.all(ids.map((id) => setFeedbackStatus(id, next)))
      const changed = new Set(ids)
      setItems((current) =>
        current.map((entry) =>
          changed.has(entry.id) ? { ...entry, status: next } : entry,
        ),
      )
    } catch (cause) {
      onFail(cause)
    } finally {
      setBusy('')
    }
  }

  /* Mover una tarjeta del kanban aplica el estado a todo el grupo; el detalle
     cambia solo el reporte abierto. */
  const moveGroup = (group: FeedbackGroup, next: FeedbackStatus) => {
    const ids = group.items
      .filter((entry) => entry.status !== next)
      .map((entry) => entry.id)
    void updateStatuses(group.key, ids, next)
  }

  const moveItem = (item: AdminFeedback, next: FeedbackStatus) => {
    if (item.status === next) return
    void updateStatuses(`item:${item.id}`, [item.id], next)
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
  const indexed = groups.map((group, index) => ({ group, index }))
  const columns = FEEDBACK_STATUSES.map((status) => ({
    status,
    groups: indexed.filter(({ group }) => group.status === status),
  }))
  const selected = items.find((entry) => entry.id === selectedId) ?? null

  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-5 text-muted">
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
        <div
          aria-label={t('admin.feedback.boardLabel')}
          className="mt-4 grid items-start gap-3 md:grid-cols-2"
        >
          {columns.map(({ status, groups: column }) => (
            <section
              aria-labelledby={`feedback-col-${status}`}
              className="min-w-0 space-y-2"
              key={status}
            >
              <h2
                className="flex items-center justify-between gap-2 px-1"
                id={`feedback-col-${status}`}
              >
                <span className={statusBadgeClass(status)}>
                  {t(STATUS_LABEL[status])}
                </span>
                <span className="text-xs text-muted tabular-nums">
                  {column.length}
                </span>
              </h2>

              {column.length === 0 ? (
                <p className="px-1 py-2 text-xs text-muted">
                  {t('admin.feedback.columnEmpty')}
                </p>
              ) : (
                <div className="space-y-2">
                  {column.map(({ group, index }) => {
                    const item = group.latest
                    const isExpanded = expanded.has(group.key)
                    const panelId = `feedback-reports-${index}`
                    const commentCount = (item.comments ?? []).length
                    return (
                      <article
                        className="rounded-2xl border border-sky/50 bg-surface p-3.5"
                        key={group.key}
                      >
                        <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className={kindBadgeClass(item.kind)}>
                            {t(KIND_LABEL[item.kind])}
                          </span>
                          {group.count > 1 ? (
                            <span className="inline-flex items-center rounded-full bg-wash px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap text-soft tabular-nums">
                              {t('admin.feedback.times', {
                                count: group.count,
                              })}
                            </span>
                          ) : null}
                          {commentCount > 0 ? (
                            <span className="inline-flex items-center rounded-full bg-wash px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap text-soft tabular-nums">
                              {t('admin.feedback.commentsCount', {
                                count: commentCount,
                              })}
                            </span>
                          ) : null}
                          <span className="ml-auto text-xs text-muted tabular-nums">
                            {formatFeedbackWhen(item.created_at)}
                          </span>
                        </header>

                        <button
                          className="mt-2 block w-full rounded-lg text-left text-sm leading-5 whitespace-pre-wrap text-ink transition-colors hover:text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                          title={t('admin.feedback.openDetail')}
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                        >
                          {item.message}
                        </button>

                        {item.contact ? (
                          <ContactLine value={item.contact} />
                        ) : null}
                        {item.url ? <UrlLine value={item.url} /> : null}

                        {group.count > 1 ? (
                          <div className="mt-2">
                            <button
                              aria-controls={panelId}
                              aria-expanded={isExpanded}
                              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg py-0.5 text-xs whitespace-nowrap text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                              type="button"
                              onClick={() => toggleExpanded(group.key)}
                            >
                              <ChevronDown
                                aria-hidden
                                className={`size-3.5 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                              {t('admin.feedback.reports', {
                                count: group.count,
                              })}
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
                                            onClick={() =>
                                              setSelectedId(entry.id)
                                            }
                                          >
                                            <span className="tabular-nums">
                                              {formatFeedbackWhen(
                                                entry.created_at,
                                              )}
                                            </span>
                                            <span>
                                              · {t(STATUS_LABEL[entry.status])}
                                            </span>
                                            {entry.kind !== item.kind ? (
                                              <span>
                                                · {t(KIND_LABEL[entry.kind])}
                                              </span>
                                            ) : null}
                                            {entry.user ? (
                                              <span>
                                                · @{entry.user.handle}
                                              </span>
                                            ) : null}
                                            {(entry.comments ?? []).length >
                                            0 ? (
                                              <span>
                                                ·{' '}
                                                {t(
                                                  'admin.feedback.commentsCount',
                                                  {
                                                    count: (
                                                      entry.comments ?? []
                                                    ).length,
                                                  },
                                                )}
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

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <StatusSelect
                            disabled={busy === group.key}
                            label={t('admin.feedback.changeStatus')}
                            value={group.status}
                            onChange={(next) => moveGroup(group, next)}
                          />
                          <button
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sky/60 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-ink transition-colors hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                            type="button"
                            onClick={() => setSelectedId(item.id)}
                          >
                            {t('admin.feedback.openDetail')}
                          </button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {selected ? (
        <FeedbackDetail
          busy={busy === `item:${selected.id}`}
          item={selected}
          onClose={() => setSelectedId(null)}
          onComment={addComment}
          onFail={onFail}
          onStatus={(next) => moveItem(selected, next)}
        />
      ) : null}
    </div>
  )
}
