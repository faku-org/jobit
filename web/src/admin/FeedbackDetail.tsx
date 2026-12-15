import { X } from 'lucide-react'
import { m } from 'motion/react'
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { Tabs, type TabOption } from '../components/ui/Tabs.tsx'
import { useT } from '../hooks/useLocale.ts'
import { islandTransition } from '../lib/motion.ts'
import { fieldClass } from '../lib/styles.ts'
import {
  type AdminFeedback,
  FEEDBACK_STATUSES,
  type FeedbackComment,
  type FeedbackStatus,
  Unauthorized,
  addFeedbackComment,
} from './api.ts'
import {
  KIND_LABEL,
  STATUS_LABEL,
  formatFeedbackDate,
  formatFeedbackWhen,
  isFeedbackEmail,
  kindBadgeClass,
  safeHttpUrl,
  statusBadgeClass,
  userStatusLabel,
} from './feedbackDisplay.ts'

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea'
const selectClass =
  'rounded-lg border border-sky/60 bg-surface px-2 py-1 text-xs font-medium text-ink focus:border-brand focus:ring-2 focus:ring-brand/25 focus:outline-none disabled:opacity-40'

type DetailTab = 'report' | 'context' | 'person' | 'comments'

interface FeedbackDetailProps {
  item: AdminFeedback
  busy?: boolean
  onClose: () => void
  /** El comentario ya creado en el servidor; el padre lo suma a la lista. */
  onComment: (comment: FeedbackComment) => void
  onFail?: (cause: unknown) => void
  onStatus?: (status: FeedbackStatus) => void
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string
  value: ReactNode
  mono?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-xs text-muted">{label}</dt>
      <dd
        className={`min-w-0 text-right text-xs text-ink ${
          mono ? 'font-mono text-[0.6875rem] break-all' : 'break-words'
        }`}
      >
        {value}
      </dd>
    </div>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-sky/40 bg-surface p-3.5">
      <h3 className="text-xs font-semibold tracking-tight text-ink">{title}</h3>
      <div className="mt-2">{children}</div>
    </section>
  )
}

function ContactValue({ value }: { value: string }) {
  const t = useT()
  return (
    <p className="text-xs text-soft">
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

function PageValue({ value }: { value: string }) {
  const t = useT()
  const href = safeHttpUrl(value)
  return (
    <p className="text-xs text-muted">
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
        <span className="break-all">{value}</span>
      )}
    </p>
  )
}

/**
 * Detalle de un reporte en secciones (Reporte, Contexto, Persona y
 * Comentarios) para que no sea un scroll largo con todo mezclado. La captura
 * se amplía en un lightbox propio. Modal con portal, foco atrapado, Esc y clic
 * afuera que cierran, como `ConfirmDialog`.
 */
export function FeedbackDetail({
  item,
  busy = false,
  onClose,
  onComment,
  onFail,
  onStatus,
}: FeedbackDetailProps) {
  const t = useT()
  const titleId = useId()
  const textareaId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const zoomClose = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  const zoomedRef = useRef(false)
  const [tab, setTab] = useState<DetailTab>('report')
  const [zoomed, setZoomed] = useState(false)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const user = item.user
  const activity = user?.activity
  const context = item.context ?? {}
  const actions = context.actions ?? []
  const comments = item.comments ?? []
  const statusInfo = user ? userStatusLabel(user.status) : null

  const tabs: TabOption<DetailTab>[] = [
    { value: 'report', label: t('admin.feedback.tab.report') },
    { value: 'context', label: t('admin.feedback.tab.context') },
    { value: 'person', label: t('admin.feedback.tab.person') },
    {
      value: 'comments',
      label: t('admin.feedback.tab.comments'),
      count: comments.length,
    },
  ]

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    zoomedRef.current = zoomed
    if (zoomed) zoomClose.current?.focus()
  }, [zoomed])

  /* Foco atrapado y Esc: primero cierra la captura ampliada, si está abierta. */
  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (zoomedRef.current) {
          setZoomed(false)
          return
        }
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      if (zoomedRef.current) {
        event.preventDefault()
        zoomClose.current?.focus()
        return
      }
      const items = Array.from(
        panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const active = document.activeElement
      if (!panel.current?.contains(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      opener?.focus()
    }
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    if (!body.trim()) {
      setError(t('admin.feedback.commentEmptyError'))
      textarea.current?.focus()
      return
    }
    setError('')
    setSending(true)
    addFeedbackComment(item.id, body.trim())
      .then(({ comment }) => {
        onComment(comment)
        setBody('')
      })
      .catch((cause: unknown) => {
        if (cause instanceof Unauthorized && onFail) {
          onFail(cause)
          return
        }
        setError(
          cause instanceof Error && cause.message
            ? cause.message
            : t('admin.feedback.commentFailed'),
        )
      })
      .finally(() => setSending(false))
  }

  const elementRows: Array<{
    label: string
    value: string
    mono?: boolean
  }> = [
    ...(item.element
      ? [{ label: t('admin.feedback.element'), value: item.element }]
      : []),
    ...(item.selector
      ? [
          {
            label: t('admin.feedback.selector'),
            value: item.selector,
            mono: true,
          },
        ]
      : []),
    ...(item.role
      ? [{ label: t('admin.feedback.role'), value: item.role }]
      : []),
    ...(item.tag ? [{ label: t('admin.feedback.tag'), value: item.tag }] : []),
    ...(item.text
      ? [{ label: t('admin.feedback.elementText'), value: item.text }]
      : []),
    ...(item.rect
      ? [{ label: t('admin.feedback.rect'), value: item.rect, mono: true }]
      : []),
  ]

  const hasContext =
    Boolean(context.title) ||
    Boolean(context.viewport) ||
    Boolean(context.scroll) ||
    actions.length > 0 ||
    Boolean(item.screenshot_url)

  return createPortal(
    <>
      <div className="fixed inset-0 z-80 grid place-items-center p-4">
        <m.div
          animate={{ opacity: 1 }}
          aria-hidden
          className="absolute inset-0 bg-[var(--scrim)]"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          onClick={onClose}
        />
        <m.div
          ref={panel}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          aria-labelledby={titleId}
          aria-modal="true"
          className="relative flex max-h-[85svh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-sky/50 bg-surface shadow-[var(--shadow-panel)]"
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          role="dialog"
          transition={islandTransition}
        >
          <div className="flex items-start gap-3 px-5 pt-5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={kindBadgeClass(item.kind)}>
                  {t(KIND_LABEL[item.kind])}
                </span>
                <span className={statusBadgeClass(item.status)}>
                  {t(STATUS_LABEL[item.status])}
                </span>
                <span className="text-xs text-muted tabular-nums">
                  {formatFeedbackWhen(item.created_at)}
                </span>
              </div>
              <h2
                className="mt-2 text-base font-semibold tracking-tight text-ink"
                id={titleId}
              >
                {t('admin.feedback.detailTitle')}
              </h2>
            </div>
            <button
              ref={closeButton}
              aria-label={t('admin.feedback.close')}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-sky/60 text-muted transition-colors hover:border-brand hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              type="button"
              onClick={onClose}
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <div className="px-5 pt-3">
            <Tabs
              fill
              label={t('admin.feedback.detailSections')}
              layoutId={`feedback-detail-${item.id}`}
              onChange={setTab}
              options={tabs}
              value={tab}
            />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-5">
            {tab === 'report' ? (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink">
                  {item.message}
                </p>
                {item.contact ? <ContactValue value={item.contact} /> : null}
                {item.url ? <PageValue value={item.url} /> : null}

                <dl className="divide-y divide-sky/30 rounded-xl border border-sky/40 bg-surface px-3">
                  <Row
                    label={t('admin.feedback.statusLabel')}
                    value={
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {onStatus ? (
                          <select
                            aria-label={t('admin.feedback.changeStatus')}
                            className={selectClass}
                            disabled={busy}
                            value={item.status}
                            onChange={(event) =>
                              onStatus(event.target.value as FeedbackStatus)
                            }
                          >
                            {FEEDBACK_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {t(STATUS_LABEL[status])}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className={statusBadgeClass(item.status)}>
                            {t(STATUS_LABEL[item.status])}
                          </span>
                        )}
                      </div>
                    }
                  />
                </dl>

                {elementRows.length > 0 ? (
                  <Block title={t('admin.feedback.element')}>
                    <dl className="divide-y divide-sky/30">
                      {elementRows.map((row) => (
                        <Row
                          key={row.label}
                          label={row.label}
                          mono={row.mono}
                          value={row.value}
                        />
                      ))}
                    </dl>
                  </Block>
                ) : null}
              </div>
            ) : null}

            {tab === 'context' ? (
              <div className="space-y-4">
                {!hasContext ? (
                  <p className="text-xs text-muted">
                    {t('admin.feedback.contextEmpty')}
                  </p>
                ) : null}

                {item.screenshot_url ? (
                  <Block title={t('admin.feedback.screenshot')}>
                    <button
                      aria-label={t('admin.feedback.screenshotZoom')}
                      className="block w-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      type="button"
                      onClick={() => setZoomed(true)}
                    >
                      <img
                        alt={t('admin.feedback.screenshotAlt')}
                        className="max-h-64 w-full rounded-xl border border-sky/50 bg-mist object-contain"
                        src={item.screenshot_url}
                      />
                    </button>
                    <p className="mt-1.5 text-[0.6875rem] text-muted">
                      {t('admin.feedback.screenshotOpen')}
                    </p>
                  </Block>
                ) : (
                  <Block title={t('admin.feedback.screenshot')}>
                    <p className="text-xs text-muted">
                      {t('admin.feedback.screenshotEmpty')}
                    </p>
                  </Block>
                )}

                {context.title || context.viewport || context.scroll ? (
                  <Block title={t('admin.feedback.context')}>
                    <dl className="divide-y divide-sky/30">
                      {context.title ? (
                        <Row
                          label={t('admin.feedback.pageTitle')}
                          value={context.title}
                        />
                      ) : null}
                      {context.viewport ? (
                        <Row
                          label={t('admin.feedback.viewport')}
                          value={t('admin.feedback.viewportSize', {
                            width: context.viewport.width,
                            height: context.viewport.height,
                          })}
                        />
                      ) : null}
                      {context.scroll ? (
                        <Row
                          label={t('admin.feedback.scroll')}
                          value={t('admin.feedback.scrollPosition', {
                            x: context.scroll.x,
                            y: context.scroll.y,
                          })}
                        />
                      ) : null}
                    </dl>
                  </Block>
                ) : null}

                <Block title={t('admin.feedback.actions')}>
                  {actions.length === 0 ? (
                    <p className="text-xs text-muted">
                      {t('admin.feedback.actionsEmpty')}
                    </p>
                  ) : (
                    <ol className="space-y-1.5">
                      {actions.map((action, index) => (
                        <li
                          className="flex flex-wrap items-baseline gap-x-2 text-xs"
                          key={`${action.at}-${action.kind}-${index}`}
                        >
                          <span className="text-muted tabular-nums">
                            {formatFeedbackWhen(action.at)}
                          </span>
                          <span className="font-medium text-ink">
                            {action.label}
                          </span>
                          <span className="text-muted">{action.kind}</span>
                          {action.path ? (
                            <span className="break-all text-muted">
                              {action.path}
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ol>
                  )}
                </Block>
              </div>
            ) : null}

            {tab === 'person' ? (
              <div className="space-y-4">
                {user ? (
                  <>
                    <Block title={t('admin.feedback.profile')}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink">
                          @{user.handle}
                        </span>
                        {user.display_name ? (
                          <span className="text-xs text-muted">
                            {user.display_name}
                          </span>
                        ) : null}
                        {statusInfo ? (
                          <span
                            className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium ${statusInfo.className}`}
                          >
                            <span
                              aria-hidden
                              className="size-1.5 rounded-full bg-current"
                            />
                            {t(statusInfo.key)}
                          </span>
                        ) : null}
                      </div>
                      <dl className="mt-2 divide-y divide-sky/30">
                        <Row
                          label={t('admin.feedback.accountCreated')}
                          value={formatFeedbackDate(user.created_at)}
                        />
                        <Row
                          label={t('admin.feedback.email')}
                          value={
                            user.has_email
                              ? user.email_verified
                                ? t('admin.feedback.emailVerified')
                                : t('admin.feedback.emailNotVerified')
                              : t('admin.feedback.noEmail')
                          }
                        />
                        <Row
                          label={t('admin.feedback.twoFactor')}
                          value={
                            user.totp_enabled
                              ? t('admin.feedback.twoFactorOn')
                              : t('admin.feedback.twoFactorOff')
                          }
                        />
                      </dl>
                    </Block>

                    {activity ? (
                      <>
                        <Block title={t('admin.feedback.activity')}>
                          <dl className="grid gap-x-6 divide-y divide-sky/30 sm:grid-cols-2 sm:divide-y-0">
                            <Row
                              label={t('admin.feedback.lastSeen')}
                              value={
                                activity.last_seen
                                  ? formatFeedbackWhen(activity.last_seen)
                                  : t('admin.feedback.neverSeen')
                              }
                            />
                            <Row
                              label={t('admin.feedback.services')}
                              value={t('admin.feedback.servicesCount', {
                                published: activity.services.published,
                                total: activity.services.total,
                              })}
                            />
                            <Row
                              label={t('admin.feedback.reviews')}
                              value={activity.reviews}
                            />
                            <Row
                              label={t('admin.feedback.applications')}
                              value={activity.applications}
                            />
                            <Row
                              label={t('admin.feedback.feedbackSent')}
                              value={activity.feedback}
                            />
                            <Row
                              label={t('admin.feedback.syncedAt')}
                              value={
                                activity.synced_at
                                  ? formatFeedbackWhen(activity.synced_at)
                                  : t('admin.feedback.notSynced')
                              }
                            />
                          </dl>
                        </Block>

                        <Block title={t('admin.feedback.devices')}>
                          {activity.devices.length === 0 ? (
                            <p className="text-xs text-muted">
                              {t('admin.feedback.deviceEmpty')}
                            </p>
                          ) : (
                            <ul className="space-y-1">
                              {activity.devices.map((device, index) => {
                                const parts = [
                                  device.label,
                                  device.browser,
                                  device.os,
                                  device.country,
                                ].filter(Boolean)
                                return (
                                  <li
                                    className="flex flex-wrap items-baseline gap-x-2 text-xs text-ink"
                                    key={`${device.created_at}-${device.browser}-${index}`}
                                  >
                                    <span className="break-words">
                                      {parts.length > 0
                                        ? parts.join(' · ')
                                        : '—'}
                                    </span>
                                    {device.last_seen ? (
                                      <span className="text-muted tabular-nums">
                                        {formatFeedbackWhen(device.last_seen)}
                                      </span>
                                    ) : null}
                                  </li>
                                )
                              })}
                            </ul>
                          )}
                        </Block>
                      </>
                    ) : null}
                  </>
                ) : (
                  <div className="rounded-xl border border-sky/40 bg-surface p-3.5">
                    <p className="text-sm font-medium text-ink">
                      {t('admin.feedback.anonymous')}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t('admin.feedback.anonymousHint')}
                    </p>
                  </div>
                )}
              </div>
            ) : null}

            {tab === 'comments' ? (
              <div>
                {comments.length === 0 ? (
                  <p className="text-xs text-muted">
                    {t('admin.feedback.commentsEmpty')}
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {comments.map((comment) => (
                      <li
                        className="rounded-xl bg-mist px-3 py-2"
                        key={comment.id}
                      >
                        <p className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-xs font-medium text-ink">
                            {comment.author}
                          </span>
                          <span className="text-[0.625rem] text-muted tabular-nums">
                            {formatFeedbackWhen(comment.created_at)}
                          </span>
                        </p>
                        <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-ink">
                          {comment.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}

                <form className="mt-3" onSubmit={submit}>
                  <label
                    className="text-xs font-medium text-ink"
                    htmlFor={textareaId}
                  >
                    {t('admin.feedback.commentLabel')}
                  </label>
                  <textarea
                    ref={textarea}
                    aria-invalid={error ? true : undefined}
                    className={`${fieldClass} mt-1.5 min-h-24 px-3 py-2`}
                    id={textareaId}
                    placeholder={t('admin.feedback.commentPlaceholder')}
                    value={body}
                    onChange={(event) => {
                      setBody(event.target.value)
                      if (error) setError('')
                    }}
                  />
                  {error ? (
                    <p
                      aria-live="polite"
                      className="mt-2 rounded-lg bg-danger/10 px-3 py-2 text-xs text-danger"
                      role="alert"
                    >
                      {error}
                    </p>
                  ) : null}
                  <div className="mt-3 flex justify-end">
                    <button
                      className="inline-flex min-h-10 items-center justify-center rounded-xl bg-panel px-4 py-2 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
                      disabled={sending}
                      type="submit"
                    >
                      {sending
                        ? t('admin.feedback.commentSending')
                        : t('admin.feedback.commentSend')}
                    </button>
                  </div>
                </form>
              </div>
            ) : null}
          </div>
        </m.div>
      </div>

      {zoomed && item.screenshot_url
        ? createPortal(
            <div
              className="fixed inset-0 z-90 grid place-items-center bg-black/80 p-4"
              onClick={() => setZoomed(false)}
            >
              <div
                aria-label={t('admin.feedback.screenshotAlt')}
                aria-modal="true"
                className="relative flex max-h-full max-w-full items-center justify-center"
                role="dialog"
              >
                <button
                  ref={zoomClose}
                  aria-label={t('admin.feedback.screenshotClose')}
                  className="absolute top-2 right-2 z-10 inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white transition-colors hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  type="button"
                  onClick={() => setZoomed(false)}
                >
                  <X aria-hidden className="size-4" />
                </button>
                <img
                  alt={t('admin.feedback.screenshotAlt')}
                  className="max-h-[90svh] max-w-[95vw] rounded-xl border border-white/20 bg-mist object-contain shadow-[var(--shadow-panel)]"
                  src={item.screenshot_url}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
    </>,
    document.body,
  )
}
