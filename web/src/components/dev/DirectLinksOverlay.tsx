import { useEffect, useState } from 'react'
import {
  directLinks,
  SAMPLE_JOB_ID,
  type DirectLinkGroup,
} from '../../lib/directLinks.ts'
import { ExternalLink, Link2, X } from '../../lib/icons.tsx'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/** La respuesta de `/api/jobs?limit=1` trae la primera oferta actual; si no
 * hay nada válido se usa el id de ejemplo. */
function firstJobId(body: unknown): string | null {
  const jobs = (body as { jobs?: unknown } | null)?.jobs
  if (!Array.isArray(jobs)) return null
  const id = (jobs[0] as { id?: unknown } | undefined)?.id
  return typeof id === 'string' && id !== '' ? id : null
}

interface DirectLinksPanelProps {
  groups: DirectLinkGroup[]
  onClose: () => void
}

/** Panel flotante con los links agrupados; cada uno abre en otra pestaña para
 * no perder el estado de la app al volver. */
export function DirectLinksPanel({ groups, onClose }: DirectLinksPanelProps) {
  return (
    <section
      aria-label="Links directos de desarrollo"
      className="pointer-events-auto flex max-h-[min(70vh,560px)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-sky/50 bg-surface text-ink shadow-[var(--shadow-panel)]"
      id="dev-direct-links-panel"
    >
      <header className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          Páginas directas (SSR)
        </h2>
        <button
          aria-label="Cerrar links directos"
          className={`grid size-9 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-mist hover:text-ink pointer-coarse:size-11 ${FOCUS}`}
          type="button"
          onClick={onClose}
        >
          <X aria-hidden className="size-4" />
        </button>
      </header>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-2.5">
        {groups.map((group) => (
          <div key={group.id}>
            <h3 className="px-1.5 pb-1 text-caption font-semibold tracking-wide text-muted uppercase">
              {group.title}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <a
                    className={`flex min-h-9 items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-sm text-ink transition-colors hover:bg-mist pointer-coarse:min-h-11 ${FOCUS}`}
                    href={link.href}
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    <span className="min-w-0 truncate">{link.label}</span>
                    <span className="flex shrink-0 items-center gap-1.5 text-caption text-muted">
                      <span className="hidden font-mono sm:inline">
                        {link.href}
                      </span>
                      <ExternalLink aria-hidden className="size-3.5" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/**
 * Herramienta de desarrollo para abrir las páginas públicas SSR (ficha
 * directa de oferta, listados y páginas de marca). Solo se monta detrás de
 * `import.meta.env.DEV` en `main.tsx`: no existe en el build de producción.
 * El botón queda abajo a la izquierda, lejos del dock de anotaciones, y en
 * pantallas chicas se corre hacia arriba para no chocar con él.
 */
export function DirectLinksOverlay() {
  const [open, setOpen] = useState(false)
  const [jobId, setJobId] = useState(SAMPLE_JOB_ID)

  useEffect(() => {
    let alive = true
    fetch('/api/jobs?limit=1')
      .then((response) => (response.ok ? response.json() : null))
      .then((body: unknown) => {
        const id = firstJobId(body)
        if (alive && id) setJobId(id)
      })
      .catch(() => {
        /* Sin API o sin ofertas: queda el id de ejemplo. */
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div
      className="pointer-events-none fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-[94] flex flex-col items-start gap-2 sm:bottom-[calc(1rem+env(safe-area-inset-bottom))]"
      data-dev-links
    >
      {open ? (
        <DirectLinksPanel
          groups={directLinks(jobId)}
          onClose={() => setOpen(false)}
        />
      ) : null}

      <div className="surface-glass pointer-events-auto flex items-center rounded-full border border-sky/50 p-1 shadow-[var(--shadow-panel)]">
        <button
          aria-controls="dev-direct-links-panel"
          aria-expanded={open}
          className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors pointer-coarse:min-h-11 ${FOCUS} ${
            open
              ? 'bg-wash text-ink ring-1 ring-brand'
              : 'bg-panel text-onpanel hover:bg-brand'
          }`}
          title="Páginas públicas directas (SSR)"
          type="button"
          onClick={() => setOpen((value) => !value)}
        >
          <Link2 aria-hidden className="size-3.5" />
          Páginas
        </button>
      </div>
    </div>
  )
}
