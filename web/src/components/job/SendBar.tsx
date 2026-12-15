import {
  ArrowUpRight,
  Check,
  Clock3,
  Copy,
  Mail,
  TriangleAlert,
} from 'lucide-react'
import type { Ref } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { opensOn } from '../../lib/format.ts'
import type { Job } from '../../lib/types.ts'

/* `float-pill-action`: el radio de los botones sigue al de la pastilla con
   inset (ver index.css); sin inset es el mismo rounded-xl de siempre. */
const actionClass =
  'float-pill-action inline-flex flex-1 items-center justify-center gap-1.5 px-3.5 py-2.5 text-sm font-medium transition-colors sm:flex-none sm:py-2'

const primaryClass = `${actionClass} bg-panel text-onpanel hover:bg-brand focus:ring-4 focus:ring-brand/25 focus:outline-none`

const quietClass = `${actionClass} border border-sky/70 bg-surface text-ink hover:border-brand hover:bg-mist focus:ring-4 focus:ring-brand/25 focus:outline-none`

interface SendBarProps {
  job: Job
  /** El mail del aviso y el `mailto:` ya armado; null si no entra o no hay. */
  email: string | null
  mailto: string | null
  /** Hay nombre: sin él los botones piden el nombre en vez de mandar. */
  ready: boolean
  /** Preguntas obligatorias de la empresa sin responder; 0 si no falta ninguna. */
  missingAnswers: number
  /** Lleva el foco a la primera pregunta obligatoria sin responder. */
  onAskAnswers: () => void
  /** Lo que dice el pie (aviso en vivo), o null si lo que falta es el nombre. */
  status: string | null
  copied: boolean
  onAskName: () => void
  onCopy: () => void
  onSend: () => void
  pillRef: Ref<HTMLDivElement>
}

/** El botón principal: mail si el aviso trae uno, si no copiar y abrir el aviso. */
function SendAction({
  job,
  email,
  mailto,
  ready,
  missingAnswers,
  onAskAnswers,
  onAskName,
  onCopy,
  onSend,
}: Omit<SendBarProps, 'status' | 'copied' | 'pillRef'>) {
  const t = useT()
  const byMail = email !== null && mailto !== null
  const content = byMail ? (
    <>
      <Mail aria-hidden className="size-4" />
      {t('message.send.mail')}
    </>
  ) : (
    <>
      {t('message.send.copy')}
      <ArrowUpRight aria-hidden className="size-4" />
    </>
  )

  if (!ready) {
    return (
      <button className={primaryClass} type="button" onClick={onAskName}>
        {content}
      </button>
    )
  }
  /* Nunca deshabilitado: apretarlo dice qué falta y lleva el foco ahí. */
  if (missingAnswers > 0) {
    return (
      <button className={primaryClass} type="button" onClick={onAskAnswers}>
        {content}
      </button>
    )
  }
  if (byMail) {
    return (
      <a className={primaryClass} href={mailto} onClick={onSend}>
        {content}
      </a>
    )
  }
  return (
    <a
      className={primaryClass}
      href={job.apply_url}
      rel="noreferrer noopener"
      target="_blank"
      onClick={() => {
        onCopy()
        onSend()
      }}
    >
      {content}
    </a>
  )
}

/**
 * Las acciones de la página de armar: flotan como el pie de la ficha, a la vista
 * en las dos columnas y en el teléfono, sin tapar el final del contenido.
 */
export function SendBar({
  job,
  email,
  mailto,
  ready,
  missingAnswers,
  onAskAnswers,
  status,
  copied,
  onAskName,
  onCopy,
  onSend,
  pillRef,
}: SendBarProps) {
  const t = useT()
  const locale = useLocale()
  /* Si las inscripciones abren más adelante, acá tampoco hay envío posible,
     aunque se llegue a esta página por el enlace directo. */
  const upcoming = opensOn(job.opens_at, locale)

  /* Pastilla con radio concéntrico a la esquina del iPhone (float-pill) y
     márgenes laterales que respetan el safe area en landscape. */
  return (
    <div
      ref={pillRef}
      className="absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-[max(0.75rem,env(safe-area-inset-left))] right-[max(0.75rem,env(safe-area-inset-right))] z-10 flex flex-col gap-2 float-pill surface-glass border border-sky/50 px-3 py-2.5 shadow-[var(--shadow-panel)] sm:bottom-4 sm:left-[max(1rem,env(safe-area-inset-left))] sm:right-[max(1rem,env(safe-area-inset-right))] sm:flex-row sm:items-center sm:gap-3 sm:px-4"
    >
      <p
        aria-live="polite"
        className="min-w-0 flex-1 text-xs break-words text-soft"
      >
        {status ?? (
          <button
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-red-600/35 bg-red-600/10 px-2.5 py-1 text-left font-medium text-red-700 transition-colors hover:bg-red-600/15 focus:ring-4 focus:ring-brand/25 focus:outline-none dark:border-red-400/40 dark:bg-red-400/10 dark:text-red-300 dark:hover:bg-red-400/15"
            type="button"
            onClick={onAskName}
          >
            <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
            {t('message.send.missingName')}
          </button>
        )}
      </p>

      {upcoming ? (
        <span
          aria-disabled="true"
          className={`${actionClass} cursor-not-allowed border border-sky/70 bg-surface text-muted`}
        >
          <Clock3 aria-hidden className="size-4" />
          {upcoming}
        </span>
      ) : (
        <div className="flex items-center gap-2">
          <SendAction
            email={email}
            job={job}
            mailto={mailto}
            missingAnswers={missingAnswers}
            ready={ready}
            onAskAnswers={onAskAnswers}
            onAskName={onAskName}
            onCopy={onCopy}
            onSend={onSend}
          />

          <button
            className={quietClass}
            type="button"
            onClick={ready ? onCopy : onAskName}
          >
            {copied ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Copy aria-hidden className="size-4" />
            )}
            {t('message.send.copyButton')}
            <span className="sr-only">{t('message.send.copySr')}</span>
          </button>
        </div>
      )}
    </div>
  )
}
