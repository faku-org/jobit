import { Loader2 } from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useRef, type ReactNode } from 'react'
import { fadeUpTransition, press, stagger } from '../../lib/motion.ts'
import { type Job, groupByCategory } from '../../lib/types.ts'

interface JobListProps {
  jobs: Job[]
  /** Splits the list into one section per rubro, biggest first. */
  byCategory?: boolean
  renderJob: (job: Job) => ReactNode
  /** Hay otra página para traer: se muestra el centinela y el botón. */
  hasMore?: boolean
  /** Una página se está trayendo: el botón se deshabilita y no se repite
   * el pedido aunque el centinela siga a la vista. */
  loadingMore?: boolean
  /** Texto del botón de respaldo, el que queda para teclado y lector. */
  moreLabel?: string
  /** Texto del botón mientras llega la página siguiente. */
  loadingMoreLabel?: string
  /** Trae la página siguiente; lo dispara el centinela y el botón. */
  onLoadMore?: () => void
  /** La última página falló: el centinela se apaga hasta que el botón
   * reintente, para no pedirla sin parar con el final a la vista. */
  autoLoad?: boolean
}

/** Las que alguien llega a ver entrar. Cambiar de pestaña con cincuenta
 * tarjetas animando de las dos puntas es trabajo que se paga en cuadros y que
 * nadie mira: abajo de la primera pantalla la tarjeta aparece y ya está. */
const ANIMATED = 12

/** `translateY(0)` still creates a stacking context and would trap the
 * match-card bloom inside this wrapper, painting it over the card above. */
function restTransform({
  y,
  scale,
}: {
  y?: string | number
  scale?: string | number
}): string {
  const ty = typeof y === 'number' ? y : Number.parseFloat(String(y ?? 0)) || 0
  const s =
    typeof scale === 'number'
      ? scale
      : Number.parseFloat(String(scale ?? 1)) || 1
  if (!ty && s === 1) return 'none'
  const parts: string[] = []
  if (ty) parts.push(`translateY(${ty}px)`)
  if (s !== 1) parts.push(`scale(${s})`)
  return parts.join(' ')
}

function Item({ index, children }: { index: number; children: ReactNode }) {
  if (index >= ANIMATED) return <div>{children}</div>

  return (
    <m.div
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, scale: 0.98 }}
      initial={false}
      transformTemplate={restTransform}
      transition={{ ...fadeUpTransition, delay: stagger(index) }}
    >
      {children}
    </m.div>
  )
}

/** The animated list of offers, flat or split by rubro. */
export function JobList({
  jobs,
  byCategory = false,
  renderJob,
  hasMore = false,
  loadingMore = false,
  moreLabel,
  loadingMoreLabel,
  onLoadMore,
  autoLoad = true,
}: JobListProps) {
  const sentinel = useRef<HTMLDivElement>(null)
  const loadRef = useRef(onLoadMore)

  useEffect(() => {
    loadRef.current = onLoadMore
  }, [onLoadMore])

  /* Al acercarse al final se trae la página siguiente sola. El centinela es
   * una línea de 1 px siempre presente con hasMore, así que disparar no
   * mueve nada: el botón de respaldo queda donde estaba. Al disparar se
   * desconecta, y el efecto se rearma recién cuando el pedido termina; si
   * la lista nueva todavía no llena la pantalla, vuelve a disparar. */
  useEffect(() => {
    if (!hasMore || loadingMore || !autoLoad || !onLoadMore) return
    const node = sentinel.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        loadRef.current?.()
      },
      { rootMargin: '480px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, autoLoad, onLoadMore])

  const footer =
    hasMore && onLoadMore ? (
      <>
        <div aria-hidden className="h-px" ref={sentinel} />
        <div className="mt-6 flex justify-center">
          <m.button
            aria-busy={loadingMore || undefined}
            className="inline-flex items-center gap-2 rounded-xl border border-sky/70 bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-mist disabled:opacity-60"
            disabled={loadingMore}
            type="button"
            whileTap={press}
            onClick={onLoadMore}
          >
            {loadingMore ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : null}
            {loadingMore && loadingMoreLabel ? loadingMoreLabel : moreLabel}
          </m.button>
        </div>
      </>
    ) : null

  if (!byCategory) {
    return (
      <div className="isolate space-y-3">
        <AnimatePresence initial={false}>
          {jobs.map((job, index) => (
            <Item key={job.id} index={index}>
              {renderJob(job)}
            </Item>
          ))}
        </AnimatePresence>
        {footer}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {groupByCategory(jobs).map((group) => (
        <section key={group.value}>
          <h2 className="mb-3 flex items-baseline gap-2 px-1">
            <span className="text-sm font-semibold tracking-tight text-ink">
              {group.label}
            </span>
            <span className="text-xs text-muted tabular-nums">
              {group.jobs.length}
            </span>
          </h2>
          <div className="isolate space-y-3">
            <AnimatePresence initial={false}>
              {group.jobs.map((job, index) => (
                <Item key={job.id} index={index}>
                  {renderJob(job)}
                </Item>
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
      {footer}
    </div>
  )
}
