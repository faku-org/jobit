import { Flag, Loader2, Pencil, Star, Trash2 } from '../../lib/icons.tsx'
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useDismissable } from '../../hooks/useDismissable.ts'
import {
  MAX_RATING,
  MIN_RATING,
  RATING_KEY,
  type Review,
  type ReviewsPage,
  createReview,
  deleteReview,
  fetchReviews,
  replyReview,
  reportReview,
  updateReview,
} from '../../lib/reviews.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { translate } from '../../lib/i18n.ts'
import {
  REPORT_REASONS,
  REPORT_REASON_KEY,
  type ReportReason,
  formatServiceDay,
} from '../../lib/services.ts'
import { fieldClass, menuItemClass } from '../../lib/styles.ts'
import { AccountPanel } from './AccountPanel.tsx'
import { Rating } from './Rating.tsx'

interface ReviewsProps {
  slug: string
  /** Lo que ya traía la ficha, para no mostrar un cero mientras carga. */
  average: number
  count: number
  /** Quién publica, para firmar su respuesta con su nombre. */
  ownerName: string
}

/** Lo que hay abierto arriba de la lista: nada, la cuenta o el formulario. */
type Panel = 'none' | 'account' | 'form'

const STARS = [1, 2, 3, 4, 5]

/**
 * Elegir la nota con estrellas que se pueden pulsar, y el texto al lado: un
 * 3 pelado no dice lo mismo para todo el mundo.
 */
function StarPicker({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  const t = useT()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex gap-0.5" role="radiogroup">
        {STARS.map((star) => (
          <button
            key={star}
            aria-checked={value === star}
            aria-label={t(
              star === 1 ? 'svc.rating.stars.one' : 'svc.rating.stars.other',
              { n: star, label: t(RATING_KEY[star] ?? 'svc.rating.3') },
            )}
            className="grid size-10 place-items-center rounded-lg transition-transform hover:scale-110"
            role="radio"
            type="button"
            onClick={() => onChange(star)}
          >
            <Star
              aria-hidden
              className={`size-6 ${star <= value ? 'fill-current text-brand' : 'text-sky'}`}
            />
          </button>
        ))}
      </div>
      <span className="text-xs text-soft">
        {value > 0
          ? t(RATING_KEY[value] ?? 'svc.rating.3')
          : t('svc.rating.pick')}
      </span>
    </div>
  )
}

/** La nota de una opinión sola: estrellas y nada más. El promedio y el conteo
 * son de arriba, y repetir "(1)" en cada fila no dice nada. */
function Stars({ rating }: { rating: number }) {
  const t = useT()

  return (
    <span
      aria-label={t('svc.rating.of', { rating, max: MAX_RATING })}
      className="inline-flex"
    >
      {STARS.map((star) => (
        <Star
          key={star}
          aria-hidden
          className={`size-3.5 ${star <= rating ? 'fill-current text-brand' : 'text-sky'}`}
        />
      ))}
    </span>
  )
}

/** La misma lista corta que para un servicio, sin caja de texto. */
function ReportMenu({ reviewId }: { reviewId: string }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [sent, setSent] = useState(false)
  const container = useDismissable<HTMLDivElement>(open, () => setOpen(false))
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [open])

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [
      ...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ??
        []),
    ]
    if (items.length === 0) return
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      items[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      items[items.length - 1]?.focus()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
    }
  }

  if (sent)
    return <span className="text-xs text-muted">{t('svc.report.done')}</span>

  return (
    <div className="relative" ref={container}>
      <button
        ref={triggerRef}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('svc.reviews.reportAria')}
        className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs text-muted transition-colors hover:text-ink"
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <Flag aria-hidden className="size-3" />
        {t('svc.modal.report')}
      </button>

      {open ? (
        <div
          ref={menuRef}
          className="absolute top-full right-0 z-40 mt-1 w-56 rounded-xl border border-sky/60 bg-surface p-1 shadow-[var(--shadow-panel)]"
          role="menu"
          onKeyDown={onMenuKeyDown}
        >
          {REPORT_REASONS.map((reason: ReportReason) => (
            <button
              key={reason}
              className={menuItemClass}
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false)
                setSent(true)
                void reportReview(reviewId, reason).catch(() => {})
              }}
            >
              {t(REPORT_REASON_KEY[reason])}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** El formulario de la nota, que sirve igual para escribirla y para la única
 * corrección que se permite. */
function ReviewForm({
  initial,
  busy,
  error,
  onCancel,
  onSubmit,
}: {
  initial: Review | null
  busy: boolean
  error: string
  onCancel: () => void
  onSubmit: (rating: number, comment: string) => void
}) {
  const t = useT()
  const [rating, setRating] = useState(initial?.rating ?? 0)
  const [comment, setComment] = useState(initial?.comment ?? '')
  const [ratingError, setRatingError] = useState(false)

  return (
    <form
      className="space-y-3 rounded-xl border border-sky/60 bg-wash p-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (rating < MIN_RATING || rating > MAX_RATING) {
          setRatingError(true)
          event.currentTarget
            .querySelector<HTMLElement>('[role="radio"]')
            ?.focus()
          return
        }
        setRatingError(false)
        onSubmit(rating, comment)
      }}
    >
      <StarPicker
        value={rating}
        onChange={(next) => {
          setRating(next)
          setRatingError(false)
        }}
      />

      <label className="block">
        <span className="text-xs font-medium text-soft">
          {t('svc.reviews.comment')}
        </span>
        <textarea
          aria-label={t('svc.reviews.commentLabel')}
          className={`${fieldClass} mt-1 min-h-20 px-3.5 py-2.5`}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </label>

      {ratingError ? (
        <p className="text-xs text-danger" role="alert">
          {t('svc.reviews.ratingRequired')}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : null}
          {initial ? t('svc.reviews.save') : t('svc.reviews.publish')}
        </button>
        <button
          className="inline-flex min-h-10 items-center rounded-lg px-2.5 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
          type="button"
          onClick={onCancel}
        >
          {t('confirm.cancel')}
        </button>
        {initial ? (
          <span className="text-xs text-muted">{t('svc.reviews.once')}</span>
        ) : null}
      </div>
    </form>
  )
}

/** Una calificación con lo que se pueda hacer con ella según quién mire. */
function ReviewRow({
  review,
  mine,
  isOwner,
  ownerName,
  onEdit,
  onDelete,
  onReply,
}: {
  review: Review
  mine: boolean
  isOwner: boolean
  ownerName: string
  onEdit: () => void
  onDelete: () => void
  onReply: (text: string) => void
}) {
  const locale = useLocale()
  const t = useT()
  const [answering, setAnswering] = useState(false)
  const [text, setText] = useState('')
  const [replyError, setReplyError] = useState(false)

  return (
    <li className="rounded-xl border border-sky/50 px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="min-w-0">
          <Stars rating={review.rating} />
          <p className="mt-1 text-xs text-muted">
            {review.author_name || t('svc.reviews.deleted')}
            {review.author_handle ? ` · @${review.author_handle}` : ''} ·{' '}
            {formatServiceDay(review.created_at, locale)}
            {review.edited ? ` · ${t('svc.reviews.edited')}` : ''}
            {mine ? ` · ${t('svc.reviews.own')}` : ''}
          </p>
        </div>
        {mine ? null : <ReportMenu reviewId={review.id} />}
      </div>

      {review.comment ? (
        <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink/85">
          {review.comment}
        </p>
      ) : null}

      {review.reply ? (
        <div className="mt-3 rounded-xl bg-wash px-3 py-2">
          <p className="text-xs font-medium text-soft">
            {t('svc.reviews.replyBy', { name: ownerName })}
          </p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-line text-ink/85">
            {review.reply}
          </p>
        </div>
      ) : null}

      {mine && !review.edited ? (
        <div className="mt-1.5 flex flex-wrap gap-2">
          <button
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
            type="button"
            onClick={onEdit}
          >
            <Pencil aria-hidden className="size-3.5" />
            {t('svc.reviews.edit')}
          </button>
          <button
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
            type="button"
            onClick={onDelete}
          >
            <Trash2 aria-hidden className="size-3.5" />
            {t('svc.reviews.delete')}
          </button>
        </div>
      ) : mine ? (
        <div className="mt-1.5 flex flex-wrap gap-2">
          <button
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
            type="button"
            onClick={onDelete}
          >
            <Trash2 aria-hidden className="size-3.5" />
            {t('svc.reviews.delete')}
          </button>
        </div>
      ) : null}

      {isOwner && !review.reply ? (
        answering ? (
          <form
            className="mt-3 space-y-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (!text.trim()) {
                setReplyError(true)
                event.currentTarget.querySelector('textarea')?.focus()
                return
              }
              setReplyError(false)
              onReply(text)
            }}
          >
            <textarea
              aria-label={t('svc.reviews.replyLabel')}
              aria-invalid={replyError ? true : undefined}
              className={`${fieldClass} min-h-16 px-3.5 py-2.5`}
              maxLength={1000}
              placeholder={t('svc.reviews.replyPlaceholder')}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                if (replyError) setReplyError(false)
              }}
            />
            {replyError ? (
              <p className="text-xs text-danger" role="alert">
                {t('svc.reviews.replyRequired')}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex min-h-10 items-center rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand"
                type="submit"
              >
                {t('svc.reviews.reply')}
              </button>
              <button
                className="inline-flex min-h-10 items-center rounded-lg px-2.5 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
                type="button"
                onClick={() => {
                  setAnswering(false)
                  setReplyError(false)
                }}
              >
                {t('confirm.cancel')}
              </button>
            </div>
          </form>
        ) : (
          <button
            className="mt-2 text-xs font-medium text-muted transition-colors hover:text-ink"
            type="button"
            onClick={() => setAnswering(true)}
          >
            {t('svc.reviews.replyOnce')}
          </button>
        )
      ) : null}
    </li>
  )
}

/**
 * La calificación de un servicio dentro de la ficha: el promedio con el conteo
 * al lado, las opiniones y, si hay con qué, la forma de dejar la propia.
 *
 * Calificar pide cuenta y la cuenta aparece acá adentro, como en el alta de un
 * servicio: es un paso, no un lugar al que ir.
 */
export function Reviews({ slug, average, count, ownerName }: ReviewsProps) {
  const locale = useLocale()
  const t = useT()
  const [page, setPage] = useState<ReviewsPage | null>(null)
  const [panel, setPanel] = useState<Panel>('none')
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')

  const load = useCallback(
    (signal?: AbortSignal) => {
      fetchReviews(slug, signal)
        .then((fresh) => setPage(fresh))
        .catch((cause: unknown) => {
          if (cause instanceof DOMException && cause.name === 'AbortError')
            return
          setError(
            cause instanceof Error
              ? cause.message
              : translate(locale, 'svc.reviews.loadError'),
          )
        })
    },
    [slug, locale],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  /** Cada escritura vuelve a pedir todo: el promedio lo calcula la API y
   * adivinarlo acá sería mostrar un número que nadie escribió. */
  const run = (work: () => Promise<unknown>, done = '') => {
    setBusy(true)
    setError('')
    work()
      .then(() => {
        setPanel('none')
        setEditing(false)
        setNote(done)
        load()
      })
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : t('svc.reviews.failed'),
        )
      })
      .finally(() => setBusy(false))
  }

  const summary = page?.summary ?? { average, count }
  const mine = page?.mine ?? null
  const others = (page?.reviews ?? []).filter(
    (review) => review.id !== mine?.id,
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Rating average={summary.average} count={summary.count} size="md" />

        {page && !mine && !page.is_owner ? (
          <button
            className="rounded-xl border border-sky/70 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand hover:bg-mist"
            type="button"
            onClick={() => {
              setError('')
              setNote('')
              setPanel(page.can_review === null ? 'account' : 'form')
            }}
          >
            {t('svc.reviews.write')}
          </button>
        ) : null}
      </div>

      {note ? <p className="text-xs text-soft">{note}</p> : null}
      {error && panel === 'none' && !editing ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {panel === 'account' ? (
        <AccountPanel
          reason={t('svc.account.review')}
          onCancel={() => setPanel('none')}
          onReady={() => {
            setPanel('form')
            load()
          }}
        />
      ) : null}

      {panel === 'form' ? (
        <ReviewForm
          busy={busy}
          error={error}
          initial={null}
          onCancel={() => setPanel('none')}
          onSubmit={(rating, comment) =>
            run(
              () => createReview(slug, { rating, comment }),
              t('svc.reviews.thanks'),
            )
          }
        />
      ) : null}

      {editing && mine ? (
        <ReviewForm
          busy={busy}
          error={error}
          initial={mine}
          onCancel={() => setEditing(false)}
          onSubmit={(rating, comment) =>
            run(
              () => updateReview(mine.id, { rating, comment }),
              t('svc.reviews.fixed'),
            )
          }
        />
      ) : null}

      {mine && mine.status === 'hidden' ? (
        <p className="rounded-xl border border-sky/60 bg-mist px-3.5 py-2.5 text-xs leading-relaxed text-soft">
          {t('svc.reviews.hidden')}
        </p>
      ) : null}

      {mine || others.length > 0 ? (
        <ul className="space-y-2">
          {mine && !editing ? (
            <ReviewRow
              key={mine.id}
              isOwner={false}
              mine
              ownerName={ownerName}
              review={mine}
              onDelete={() =>
                run(() => deleteReview(mine.id), t('svc.reviews.deletedMine'))
              }
              onEdit={() => {
                setError('')
                setEditing(true)
              }}
              onReply={() => {}}
            />
          ) : null}

          {others.map((review) => (
            <ReviewRow
              key={review.id}
              isOwner={page?.is_owner ?? false}
              mine={false}
              ownerName={ownerName}
              review={review}
              onDelete={() => {}}
              onEdit={() => {}}
              onReply={(text) =>
                run(
                  () => replyReview(review.id, text),
                  t('svc.reviews.replied'),
                )
              }
            />
          ))}
        </ul>
      ) : null}

      {page?.is_owner ? (
        <p className="text-xs text-muted">{t('svc.reviews.owner')}</p>
      ) : null}
    </div>
  )
}
