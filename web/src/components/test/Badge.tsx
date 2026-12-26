import { Download, Share2 } from '../../lib/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { type Translate, useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import {
  BADGE_FILE_NAME,
  BADGE_HEIGHT,
  BADGE_WIDTH,
  type BadgeModel,
  type BadgeShareResult,
  browserShareEnv,
  downloadBlob,
  drawBadge,
  renderBadge,
  shareBadge,
} from '../../lib/badge.ts'

const primaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2 text-sm font-semibold text-onpanel transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-sky/60 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const bodyFont = (): string | undefined =>
  getComputedStyle(document.body).fontFamily || undefined

const MESSAGES: Record<BadgeShareResult, MessageKey> = {
  shared: 'selftest.badge.shared',
  copied: 'selftest.badge.copied',
  downloaded: 'selftest.badge.downloaded',
  cancelled: 'selftest.badge.cancelled',
}

/** Corre la tarea y devuelve el mensaje; un fallo se vuelve mensaje, no error. */
async function attempt(
  task: () => Promise<string>,
  failed: string,
): Promise<string> {
  try {
    return await task()
  } catch {
    return failed
  }
}

/**
 * El badge del resultado: una imagen vertical con el rasgo que más se nota, el
 * radar y la marca. Se dibuja en un canvas del navegador; descargar y
 * compartir trabajan sobre ese mismo dibujo. No hay red de por medio.
 */
export function Badge({ model }: { model: BadgeModel }) {
  const t: Translate = useT()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) drawBadge(ctx, model, bodyFont())
  }, [model])

  const run = async (task: () => Promise<string>) => {
    if (busy) return
    setBusy(true)
    setStatus(await attempt(task, t('selftest.badge.failed')))
    setBusy(false)
  }

  const download = () =>
    run(async () => {
      downloadBlob(await renderBadge(model, bodyFont()), BADGE_FILE_NAME)
      return t('selftest.badge.downloadedNow')
    })

  const share = () =>
    run(async () =>
      t(
        MESSAGES[
          await shareBadge(
            await renderBadge(model, bodyFont()),
            t('selftest.badge.share'),
            browserShareEnv(),
            t('selftest.badge.shareTitle'),
          )
        ],
      ),
    )

  return (
    <div>
      <canvas
        ref={canvas}
        aria-label={model.alt}
        className="mx-auto block h-auto w-full max-w-72 rounded-2xl border border-sky/50 shadow-[var(--shadow-panel)]"
        height={BADGE_HEIGHT}
        role="img"
        width={BADGE_WIDTH}
      />

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button className={primaryButton} type="button" onClick={share}>
          <Share2 aria-hidden className="size-4" />
          {t('selftest.badge.shareButton')}
        </button>
        <button className={secondaryButton} type="button" onClick={download}>
          <Download aria-hidden className="size-4" />
          {t('selftest.badge.download')}
        </button>
      </div>

      <p
        aria-live="polite"
        className="mt-2 min-h-4 text-center text-xs text-ink"
      >
        {status}
      </p>
    </div>
  )
}
