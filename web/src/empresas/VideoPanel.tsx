import {
  Clapperboard,
  Loader2,
  Mic,
  Send,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { Unauthorized } from './api.ts'
import {
  type OfferVideo,
  aiErrorKey,
  editVideoScript,
  generateVideoAudio,
  generateVideoScript,
  getOfferVideo,
  publishOfferVideo,
  removeOfferVideo,
  unpublishOfferVideo,
} from './ai-api.ts'

const button =
  'inline-flex items-center gap-1.5 rounded-lg border border-sky/70 bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand hover:bg-mist disabled:opacity-60'

const primary =
  'inline-flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1.5 text-xs font-medium text-onpanel disabled:opacity-60'

const field =
  'w-full rounded-lg border border-sky/70 bg-mist px-2.5 py-2 text-sm text-ink outline-none focus:border-brand disabled:opacity-60'

type Action = 'script' | 'save' | 'audio' | 'publish' | 'unpublish' | 'remove'

/**
 * El video de una oferta, paso a paso: guion → revisión → voz → publicación.
 * Editar una narración invalida el audio (y despublica), así que el guardado
 * avisa y la voz hay que generarla de nuevo antes de volver a publicar.
 */
export function VideoPanel({
  offerId,
  onFail,
}: {
  offerId: string
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const [video, setVideo] = useState<OfferVideo | null>(null)
  const [drafts, setDrafts] = useState<string[]>([])
  const [busy, setBusy] = useState<Action | null>(null)
  const [error, setError] = useState('')
  const [invalidated, setInvalidated] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)

  const fail = useCallback(
    (cause: unknown) => {
      if (cause instanceof Unauthorized) {
        onFail(cause)
        return
      }
      const key = aiErrorKey(cause)
      setError(
        key
          ? t(key)
          : cause instanceof Error
            ? cause.message
            : t('panel.failed'),
      )
    },
    [onFail, t],
  )

  const apply = (next: OfferVideo) => {
    setVideo(next)
    setDrafts(next.scenes.map((scene) => scene.narration))
    setConfirmingRemove(false)
  }

  useEffect(() => {
    let alive = true
    getOfferVideo(offerId)
      .then((next) => {
        if (!alive) return
        setVideo(next)
        setDrafts(next.scenes.map((scene) => scene.narration))
      })
      .catch((cause: unknown) => {
        if (alive) fail(cause)
      })
    return () => {
      alive = false
    }
  }, [fail, offerId])

  if (!video) {
    return (
      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
        <Loader2 aria-hidden className="size-3.5 animate-spin" />
        {t('panel.loading')}
      </p>
    )
  }

  const scenes = video.scenes
  const hasScript = scenes.length > 0
  const dirty =
    hasScript &&
    drafts.length === scenes.length &&
    drafts.some((line, index) => line.trim() !== scenes[index]?.narration)
  const emptyLine = drafts.some((line) => line.trim() === '')
  const busyNow = busy !== null

  const run = async (action: Action, call: () => Promise<OfferVideo>) => {
    if (busyNow) return
    setBusy(action)
    setError('')
    try {
      const wasAudible = Boolean(video.has_audio || video.published)
      const next = await call()
      apply(next)
      // Guardar el guion borra el audio en el servidor: se avisa una vez.
      setInvalidated(action === 'save' && wasAudible && !next.has_audio)
    } catch (cause) {
      fail(cause)
    } finally {
      setBusy(null)
    }
  }

  const remove = async () => {
    if (busyNow) return
    setBusy('remove')
    setError('')
    try {
      await removeOfferVideo(offerId)
      apply({ offer_id: offerId, scenes: [] })
      setInvalidated(false)
    } catch (cause) {
      fail(cause)
    } finally {
      setBusy(null)
    }
  }

  const spinner = (action: Action) =>
    busy === action ? (
      <Loader2 aria-hidden className="size-3.5 animate-spin" />
    ) : null

  return (
    <div className="mt-3 rounded-lg border border-sky/60 bg-mist/60 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Clapperboard aria-hidden className="size-4 text-brand" />
        <h4 className="text-xs font-semibold text-ink">
          {t('ai.video.title')}
        </h4>
        {video.published ? (
          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] font-medium text-emerald-800">
            {t('ai.video.published')}
          </span>
        ) : null}
      </div>
      <p className="mt-1 text-xs leading-snug text-muted">
        {t('ai.video.intro')}
      </p>

      {video.text_model || video.voice_model ? (
        <p className="mt-1 text-xs text-muted">
          {t('ai.video.models', {
            text: video.text_model || '—',
            voice: video.voice_model || '—',
          })}
        </p>
      ) : null}

      {invalidated ? (
        <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-xs leading-snug text-amber-800">
          {t('ai.video.invalidated')}
        </p>
      ) : null}

      {!hasScript ? (
        <p className="mt-2 text-xs text-soft">{t('ai.video.noScript')}</p>
      ) : (
        <div className="mt-2 space-y-2.5">
          <p className="text-xs leading-snug text-muted">
            {t('ai.video.editHint')}
          </p>
          {scenes.map((scene, index) => (
            <div
              key={`${scene.kind}-${index}`}
              className="rounded-lg border border-sky/70 bg-surface p-2.5"
            >
              <p className="text-sm font-medium text-ink">{scene.title}</p>
              {scene.caption ? (
                <p className="mt-0.5 text-xs whitespace-pre-line text-muted">
                  {scene.caption}
                </p>
              ) : null}
              <label className="mt-2 block text-xs font-medium text-soft">
                {t('ai.video.narration')}
                <textarea
                  className={`${field} mt-1`}
                  disabled={busyNow}
                  maxLength={600}
                  rows={2}
                  value={drafts[index] ?? ''}
                  onChange={(event) =>
                    setDrafts((current) =>
                      current.map((line, i) =>
                        i === index ? event.target.value : line,
                      ),
                    )
                  }
                />
              </label>
            </div>
          ))}
        </div>
      )}

      {hasScript && video.has_audio && !dirty && video.audio_url ? (
        <div className="mt-2.5">
          <p className="text-xs font-medium text-soft">
            {t('ai.video.listen')}
          </p>
          <audio
            className="mt-1 w-full"
            controls
            preload="none"
            src={video.audio_url}
          />
        </div>
      ) : null}

      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          className={button}
          disabled={busyNow}
          type="button"
          onClick={() => void run('script', () => generateVideoScript(offerId))}
        >
          {busy === 'script' ? (
            spinner('script')
          ) : (
            <Sparkles aria-hidden className="size-3.5" />
          )}
          {hasScript
            ? t('ai.video.regenerateScript')
            : t('ai.video.generateScript')}
        </button>

        {hasScript ? (
          <>
            <button
              className={button}
              disabled={busyNow || !dirty || emptyLine}
              type="button"
              onClick={() =>
                void run('save', () => editVideoScript(offerId, drafts))
              }
            >
              {spinner('save')}
              {t('ai.video.saveScript')}
            </button>
            <button
              className={button}
              disabled={busyNow || dirty || emptyLine}
              type="button"
              onClick={() =>
                void run('audio', () => generateVideoAudio(offerId))
              }
            >
              {busy === 'audio' ? (
                spinner('audio')
              ) : (
                <Mic aria-hidden className="size-3.5" />
              )}
              {video.has_audio
                ? t('ai.video.regenerateAudio')
                : t('ai.video.generateAudio')}
            </button>
          </>
        ) : null}

        {video.published ? (
          <button
            className={button}
            disabled={busyNow}
            type="button"
            onClick={() =>
              void run('unpublish', () => unpublishOfferVideo(offerId))
            }
          >
            {spinner('unpublish')}
            <Undo2 aria-hidden className="size-3.5" />
            {t('ai.video.unpublish')}
          </button>
        ) : hasScript ? (
          <button
            className={primary}
            disabled={busyNow || !video.has_audio || dirty}
            type="button"
            onClick={() =>
              void run('publish', () => publishOfferVideo(offerId))
            }
          >
            {spinner('publish')}
            <Send aria-hidden className="size-3.5" />
            {t('ai.video.publish')}
          </button>
        ) : null}

        {hasScript ? (
          <button
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
            disabled={busyNow}
            type="button"
            onBlur={() => setConfirmingRemove(false)}
            onClick={() =>
              confirmingRemove ? void remove() : setConfirmingRemove(true)
            }
          >
            {spinner('remove')}
            <Trash2 aria-hidden className="size-3.5" />
            {confirmingRemove ? t('panel.confirm') : t('ai.video.remove')}
          </button>
        ) : null}
      </div>

      {hasScript && !video.has_audio && !dirty ? (
        <p className="mt-1.5 text-xs text-muted">{t('ai.video.needAudio')}</p>
      ) : null}
    </div>
  )
}
