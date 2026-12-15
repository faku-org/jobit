import {
  Check,
  Download,
  Loader2,
  MessageSquarePlus,
  MousePointerClick,
  Send,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import {
  type FeedbackElement,
  type FeedbackKind,
  type FeedbackPayload,
  sendFeedback,
} from '../../lib/feedback.ts'
import {
  collectFeedbackContext,
  installFeedbackContextTracker,
} from '../../lib/feedbackContext.ts'
import { captureFeedbackScreenshot } from '../../lib/feedbackScreenshot.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { currentUser } from '../../lib/session.ts'

interface Pick {
  selector: string
  tag: string
  role: string | null
  name: string
  text: string
  rect: { x: number; y: number; width: number; height: number }
}

const KIND_LABEL: Record<FeedbackKind, MessageKey> = {
  bug: 'feedback.kind.bug',
  idea: 'feedback.kind.idea',
  other: 'feedback.kind.other',
  report: 'feedback.kind.report',
}

const KIND_OPTIONS: FeedbackKind[] = ['bug', 'idea', 'other']

function selectorFor(element: Element): string {
  const parts: string[] = []
  let current: Element | null = element
  while (current !== null && parts.length < 6) {
    const node: Element = current
    const tag = node.tagName.toLowerCase()
    const id = node.getAttribute('id')
    if (id) {
      const escaped =
        typeof CSS !== 'undefined' && 'escape' in CSS ? CSS.escape(id) : id
      parts.unshift(`${tag}#${escaped}`)
      break
    }
    const parent: Element | null = node.parentElement
    if (parent === null) {
      parts.unshift(tag)
      break
    }
    const sameTag = [...parent.children].filter(
      (child) => child.tagName === node.tagName,
    )
    parts.unshift(
      sameTag.length > 1
        ? `${tag}:nth-of-type(${sameTag.indexOf(node) + 1})`
        : tag,
    )
    current = parent
  }
  return parts.join(' > ')
}

function describe(element: Element): Pick {
  const rect = element.getBoundingClientRect()
  const text = (element.textContent ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 80)
  const tag = element.tagName.toLowerCase()
  const role =
    element.getAttribute('role') ??
    (tag === 'button'
      ? 'button'
      : tag === 'a' && element.hasAttribute('href')
        ? 'link'
        : tag === 'input' || tag === 'textarea' || tag === 'select'
          ? 'textbox'
          : null)
  return {
    selector: selectorFor(element),
    tag,
    role,
    name:
      element.getAttribute('aria-label')?.trim() ||
      element.getAttribute('placeholder')?.trim() ||
      text.slice(0, 60),
    text,
    rect: {
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    },
  }
}

function toElement(pick: Pick): FeedbackElement {
  return {
    selector: pick.selector,
    element: pick.name,
    ...(pick.role === null ? {} : { role: pick.role }),
    tag: pick.tag,
    text: pick.text,
    rect: JSON.stringify(pick.rect),
  }
}

const fieldClass =
  'w-full rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/25 focus:outline-none'

/**
 * El botón de feedback para quien usa JobIt: reporta un bug, una idea o
 * cualquier otra cosa, con la opción de marcar el elemento de la página que
 * tiene que ver. El reporte viaja a la API y se lee en /admin. Vive aparte del
 * contenido de la app, abajo a la derecha.
 */
export function FeedbackTool() {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [picking, setPicking] = useState(false)
  const [draftElement, setDraftElement] = useState<Pick | null>(null)
  const [kind, setKind] = useState<FeedbackKind>('bug')
  const [message, setMessage] = useState('')
  const [contact, setContact] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [lastPayload, setLastPayload] = useState<FeedbackPayload | null>(null)
  const [handle, setHandle] = useState<string | null>(null)
  const [hover, setHover] = useState<Pick | null>(null)
  const hoverRef = useRef<Element | null>(null)

  /* Al montar: empezar a recordar las acciones recientes de la página (solo
     en memoria) para adjuntarlas al reporte. */
  useEffect(() => {
    installFeedbackContextTracker()
  }, [])

  /* Al abrir: si hay sesión iniciada, avisar que el reporte va a quedar
     vinculado a esa cuenta. Sin sesión (401) o con error, no se muestra nada. */
  useEffect(() => {
    if (!open) return
    let alive = true
    currentUser()
      .then((user) => {
        if (alive) setHandle(user?.handle ?? null)
      })
      .catch(() => {
        if (alive) setHandle(null)
      })
    return () => {
      alive = false
    }
  }, [open])

  /* Modo selección: se toca un elemento de la página y queda adjunto al
     reporte; los clics sobre el propio panel se ignoran. */
  useEffect(() => {
    if (!picking) return
    const previousCursor = document.body.style.cursor
    document.body.style.cursor = 'crosshair'
    const inspect = (event: MouseEvent | PointerEvent) => {
      const target = document.elementFromPoint(event.clientX, event.clientY)
      const own =
        target !== null && target.closest('[data-feedback-tool]') !== null
      hoverRef.current = target !== null && !own ? target : null
      setHover(hoverRef.current === null ? null : describe(hoverRef.current))
    }
    const onMove = (event: PointerEvent) => inspect(event)
    const onScroll = () => {
      if (hoverRef.current !== null) setHover(describe(hoverRef.current))
    }
    const onClick = (event: MouseEvent) => {
      const target = event.target
      if (
        !(target instanceof Element) ||
        target.closest('[data-feedback-tool]') !== null
      )
        return
      event.preventDefault()
      event.stopPropagation()
      setDraftElement(describe(target))
      setPicking(false)
      setHover(null)
      setOpen(true)
    }
    document.addEventListener('pointermove', onMove, true)
    document.addEventListener('click', onClick, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.body.style.cursor = previousCursor
      document.removeEventListener('pointermove', onMove, true)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
  }, [picking])

  const reset = () => {
    setDraftElement(null)
    setKind('bug')
    setMessage('')
    setContact('')
    setError('')
    setSent(false)
  }

  const close = () => {
    setOpen(false)
    setPicking(false)
    setHover(null)
    if (sent) reset()
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (picking) {
        setPicking(false)
        setHover(null)
        return
      }
      if (!open) return
      setOpen(false)
      setPicking(false)
      setHover(null)
      if (sent) {
        setDraftElement(null)
        setKind('bug')
        setMessage('')
        setContact('')
        setError('')
        setSent(false)
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [picking, open, sent])

  const startPicking = () => {
    setOpen(false)
    setSent(false)
    setPicking(true)
  }

  const submit = async () => {
    const text = message.trim()
    if (text === '' || sending) return
    setSending(true)
    setError('')
    const context = collectFeedbackContext()
    const screenshot = await captureFeedbackScreenshot()
    const payload: FeedbackPayload = {
      kind,
      message: text,
      url: window.location.href,
      context,
      ...(screenshot === undefined ? {} : { screenshot }),
      ...(contact.trim() === '' ? {} : { contact: contact.trim() }),
      ...(draftElement === null ? {} : { element: toElement(draftElement) }),
    }
    try {
      await sendFeedback(payload)
      setLastPayload(payload)
      setSent(true)
      setDraftElement(null)
      setMessage('')
      setContact('')
    } catch {
      setError(t('feedback.error'))
    } finally {
      setSending(false)
    }
  }

  const exportJson = () => {
    if (lastPayload === null) return
    const blob = new Blob(
      [
        JSON.stringify(
          {
            app: 'jobit',
            exportedAt: new Date().toISOString(),
            annotations: [lastPayload],
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    )
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = `jobit-feedback-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(href)
  }

  return (
    <div
      className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[80] flex flex-col items-end gap-2 md:bottom-4"
      data-feedback-tool
    >
      {picking && hover !== null ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[90] rounded-md border-2 border-brand bg-brand/10"
          style={{
            left: hover.rect.x,
            top: hover.rect.y,
            width: hover.rect.width,
            height: hover.rect.height,
          }}
        >
          <span className="absolute -top-6 left-0 max-w-full truncate rounded-md bg-panel px-1.5 py-0.5 text-[0.625rem] font-medium text-onpanel">
            {hover.name || hover.selector}
          </span>
        </div>
      ) : null}

      {picking ? (
        <div className="fixed top-20 left-1/2 z-[85] flex -translate-x-1/2 items-center gap-2">
          <p className="float-pill surface-glass border border-sky/50 px-3 py-1.5 text-xs font-medium text-ink shadow-[var(--shadow-panel)]">
            {t('feedback.element.hint')}
          </p>
          <button
            aria-label={t('feedback.element.cancel')}
            className="float-pill surface-glass grid size-8 place-items-center border border-sky/50 text-soft shadow-[var(--shadow-panel)] transition-colors hover:text-ink"
            type="button"
            onClick={() => {
              setPicking(false)
              setHover(null)
            }}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ) : null}

      {open ? (
        <section
          aria-label={t('feedback.title')}
          className="float-pill surface-glass max-h-[min(36rem,calc(100svh-9rem))] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain border border-sky/50 p-4 shadow-[var(--shadow-panel)]"
        >
          {sent ? (
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"
                >
                  <Check className="size-4" />
                </span>
                <button
                  aria-label={t('feedback.close')}
                  className="grid size-7 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
                  type="button"
                  onClick={close}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>
              <div>
                <h2 className="text-sm font-semibold text-ink">
                  {t('feedback.sent')}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-soft">
                  {t('feedback.sentLead')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand"
                  type="button"
                  onClick={close}
                >
                  {t('feedback.close')}
                </button>
                {import.meta.env.DEV ? (
                  <button
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky/60 bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-brand"
                    type="button"
                    onClick={exportJson}
                  >
                    <Download aria-hidden className="size-3.5" />
                    {t('feedback.export')}
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    {t('feedback.title')}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-soft">
                    {t('feedback.lead')}
                  </p>
                </div>
                <button
                  aria-label={t('feedback.close')}
                  className="grid size-7 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:text-ink"
                  type="button"
                  onClick={close}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>

              <div
                aria-label={t('feedback.kind.label')}
                className="mt-3 flex flex-wrap gap-1.5"
                role="group"
              >
                {KIND_OPTIONS.map((option) => (
                  <button
                    key={option}
                    aria-pressed={kind === option}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      kind === option
                        ? 'bg-panel text-onpanel'
                        : 'bg-mist text-soft hover:text-ink'
                    }`}
                    type="button"
                    onClick={() => setKind(option)}
                  >
                    {t(KIND_LABEL[option])}
                  </button>
                ))}
              </div>

              {draftElement === null ? (
                <button
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-sky/60 bg-surface px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-brand"
                  type="button"
                  onClick={startPicking}
                >
                  <MousePointerClick aria-hidden className="size-4" />
                  {t('feedback.element.attach')}
                </button>
              ) : (
                <div className="mt-3 rounded-xl bg-mist px-3 py-2">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.625rem] font-medium tracking-wide text-muted uppercase">
                        {t('feedback.element.attached')}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-ink">
                        {draftElement.name || draftElement.tag}
                      </p>
                      <p className="mt-0.5 font-mono text-[0.625rem] break-all text-muted">
                        {draftElement.selector}
                      </p>
                    </div>
                    <button
                      aria-label={t('feedback.element.remove')}
                      className="grid size-6 shrink-0 place-items-center rounded-md text-muted transition-colors hover:text-ink"
                      type="button"
                      onClick={() => setDraftElement(null)}
                    >
                      <X aria-hidden className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <label className="mt-3 block">
                <span className="text-xs font-medium text-soft">
                  {t('feedback.message.label')}
                </span>
                <textarea
                  autoFocus
                  className={`${fieldClass} mt-1 min-h-24 resize-y leading-relaxed`}
                  maxLength={2000}
                  placeholder={t('feedback.messagePlaceholder')}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>

              <label className="mt-2 block">
                <span className="text-xs font-medium text-soft">
                  {t('feedback.contact.label')}
                </span>
                <input
                  autoComplete="email"
                  className={`${fieldClass} mt-1`}
                  maxLength={160}
                  placeholder={t('feedback.contactPlaceholder')}
                  type="text"
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                />
              </label>

              {error ? (
                <p
                  className="mt-2 flex items-start gap-1.5 text-xs text-red-700 dark:text-red-300"
                  role="alert"
                >
                  <TriangleAlert
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  {error}
                </p>
              ) : null}

              {handle !== null ? (
                <p className="mt-2 text-[0.625rem] leading-relaxed text-muted">
                  {t('feedback.identify', { handle })}
                </p>
              ) : null}

              <p className="mt-2 text-[0.625rem] leading-relaxed text-muted">
                {t('feedback.note')}
              </p>

              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  className="rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:text-ink"
                  type="button"
                  onClick={close}
                >
                  {t('feedback.cancel')}
                </button>
                <button
                  className="inline-flex items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand disabled:opacity-40"
                  disabled={message.trim() === '' || sending}
                  type="button"
                  onClick={() => void submit()}
                >
                  {sending ? (
                    <Loader2 aria-hidden className="size-3.5 animate-spin" />
                  ) : (
                    <Send aria-hidden className="size-3.5" />
                  )}
                  {sending ? t('feedback.sending') : t('feedback.send')}
                </button>
              </div>
            </>
          )}
        </section>
      ) : null}

      <button
        aria-expanded={open}
        className={`float-pill inline-flex items-center gap-1.5 border px-3.5 py-2.5 text-xs font-medium shadow-[var(--shadow-panel)] transition-colors ${
          open
            ? 'border-brand bg-brand text-white'
            : 'surface-glass border-sky/50 text-ink hover:border-brand'
        }`}
        type="button"
        onClick={() => {
          if (open) close()
          else {
            setOpen(true)
            setSent(false)
          }
        }}
      >
        <MessageSquarePlus aria-hidden className="size-4" />
        {t('feedback.open')}
      </button>
    </div>
  )
}
