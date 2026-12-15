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
import { useT } from '../hooks/useLocale.ts'
import { islandTransition } from '../lib/motion.ts'
import { fieldClass } from '../lib/styles.ts'
import {
  type AdminFeedback,
  type FeedbackComment,
  Unauthorized,
  addFeedbackComment,
} from './api.ts'
import {
  KIND_LABEL,
  formatFeedbackDate,
  formatFeedbackWhen,
  isFeedbackEmail,
  kindBadgeClass,
  safeHttpUrl,
  statusBadgeClass,
} from './feedbackDisplay.ts'

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea'

interface FeedbackDetailProps {
  item: AdminFeedback
  onClose: () => void
  /** El comentario ya creado en el servidor; el padre lo suma a la lista. */
  onComment: (comment: FeedbackComment) => void
  onFail?: (cause: unknown) => void
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="text-[0.6875rem] font-medium tracking-wide text-muted uppercase">
        {title}
      </h3>
      <div className="mt-2">{children}</div>
    </section>
  )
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
    <div className="flex items-baseline justify-between gap-4 py-1">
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
 * Detalle de un reporte: contexto completo, captura, perfil y actividad de
 * quien reportó (si tenía sesión) y comentarios del equipo. Modal con portal,
 * foco atrapado, Esc y clic afuera que cierran, como `ConfirmDialog`.
 */
export function FeedbackDetail({
  item,
  onClose,
  onComment,
  onFail,
}: FeedbackDetailProps) {
  const t = useT()
  const titleId = useId()
  const textareaId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const onCloseRef = useRef(onClose)
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const open = item.status === 'open'
  const user = item.user
  const activity = user?.activity
  const context = item.context ?? {}
  const actions = context.actions ?? []
  const comments = item.comments ?? []

  /* Owner de refs fuera del render, como en ConfirmDialog. */
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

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
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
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

  return createPortal(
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
              <span className={statusBadgeClass(open)}>
                {open ? t('admin.feedback.open') : t('admin.feedback.resolved')}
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

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pt-3 pb-5">
          <div>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink">
              {item.message}
            </p>
            {item.contact ? (
              <div className="mt-2">
                <ContactValue value={item.contact} />
              </div>
            ) : null}
            {item.url ? (
              <div className="mt-1">
                <PageValue value={item.url} />
              </div>
            ) : null}
          </div>

          <Section title={t('admin.feedback.profile')}>
            {user ? (
              <dl>
                <Row
                  label={t('admin.feedback.userLabel')}
                  value={`@${user.handle}`}
                />
                {user.display_name ? (
                  <Row
                    label={t('admin.feedback.displayName')}
                    value={user.display_name}
                  />
                ) : null}
                <Row
                  label={t('admin.feedback.statusLabel')}
                  value={user.status}
                />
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
            ) : (
              <div>
                <p className="text-sm font-medium text-ink">
                  {t('admin.feedback.anonymous')}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {t('admin.feedback.anonymousHint')}
                </p>
              </div>
            )}
          </Section>

          {user && activity ? (
            <Section title={t('admin.feedback.activity')}>
              <dl>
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
              <p className="mt-2 text-[0.6875rem] font-medium tracking-wide text-muted uppercase">
                {t('admin.feedback.devices')}
              </p>
              {activity.devices.length === 0 ? (
                <p className="mt-1 text-xs text-muted">
                  {t('admin.feedback.deviceEmpty')}
                </p>
              ) : (
                <ul className="mt-1 space-y-1">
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
                          {parts.length > 0 ? parts.join(' · ') : '—'}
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
            </Section>
          ) : null}

          <Section title={t('admin.feedback.context')}>
            <dl>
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

            <p className="mt-3 text-[0.6875rem] font-medium tracking-wide text-muted uppercase">
              {t('admin.feedback.actions')}
            </p>
            {actions.length === 0 ? (
              <p className="mt-1 text-xs text-muted">
                {t('admin.feedback.actionsEmpty')}
              </p>
            ) : (
              <ol className="mt-1.5 space-y-1.5">
                {actions.map((action, index) => (
                  <li
                    className="flex flex-wrap items-baseline gap-x-2 text-xs"
                    key={`${action.at}-${action.kind}-${index}`}
                  >
                    <span className="text-muted tabular-nums">
                      {formatFeedbackWhen(action.at)}
                    </span>
                    <span className="font-medium text-ink">{action.label}</span>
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

            {elementRows.length > 0 ? (
              <>
                <p className="mt-3 text-[0.6875rem] font-medium tracking-wide text-muted uppercase">
                  {t('admin.feedback.element')}
                </p>
                <dl className="mt-1">
                  {elementRows.map((row) => (
                    <Row
                      key={row.label}
                      label={row.label}
                      mono={row.mono}
                      value={row.value}
                    />
                  ))}
                </dl>
              </>
            ) : null}
          </Section>

          <Section title={t('admin.feedback.screenshot')}>
            {item.screenshot_url ? (
              <>
                <a
                  className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  href={item.screenshot_url}
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  <img
                    alt={t('admin.feedback.screenshotAlt')}
                    className="max-h-96 w-full rounded-xl border border-sky/50 bg-mist object-contain"
                    src={item.screenshot_url}
                  />
                </a>
                <p className="mt-1 text-[0.6875rem] text-muted">
                  {t('admin.feedback.screenshotOpen')}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted">
                {t('admin.feedback.screenshotEmpty')}
              </p>
            )}
          </Section>

          <Section
            title={
              comments.length > 0
                ? `${t('admin.feedback.comments')} · ${
                    comments.length === 1
                      ? t('admin.feedback.commentsCountOne')
                      : t('admin.feedback.commentsCountMany', {
                          count: comments.length,
                        })
                  }`
                : t('admin.feedback.comments')
            }
          >
            {comments.length === 0 ? (
              <p className="text-xs text-muted">
                {t('admin.feedback.commentsEmpty')}
              </p>
            ) : (
              <ul className="space-y-2">
                {comments.map((comment) => (
                  <li className="rounded-xl bg-mist px-3 py-2" key={comment.id}>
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
          </Section>
        </div>
      </m.div>
    </div>,
    document.body,
  )
}
