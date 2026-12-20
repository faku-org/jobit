import { Clapperboard } from '../../lib/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { type PublicVideo, getPublicVideo } from '../../lib/video.ts'
import type { Job } from '../../lib/types.ts'

/** Solo las ofertas propias de JobIt pueden tener video publicado. */
const OWN_SOURCE = 'jobit'

/**
 * El video de presentación de la oferta: las escenas del guion con la voz que
 * la empresa generó y publicó. El audio es un solo archivo, así que la escena
 * activa se estima por el largo de cada narración; tocar una escena lleva la
 * reproducción a ese punto. Sin video publicado no se muestra nada.
 */
export function OfferVideo({ job }: { job: Job }) {
  const t = useT()
  const own = job.source === OWN_SOURCE
  // El video pedido queda atado a la oferta: al cambiar de ficha no se
  // muestra el anterior mientras llega el nuevo.
  const [loaded, setLoaded] = useState<{
    offerId: string
    video: PublicVideo | null
  } | null>(null)
  const [active, setActive] = useState(0)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!own) return

    const controller = new AbortController()
    void getPublicVideo(job.id, controller.signal).then((next) => {
      if (!controller.signal.aborted)
        setLoaded({ offerId: job.id, video: next })
    })
    return () => controller.abort()
  }, [job.id, own])

  const video = loaded?.offerId === job.id ? loaded.video : null

  if (!own || !video) return null

  const weights = video.scenes.map((scene) =>
    Math.max(1, scene.narration.trim().length),
  )
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  const starts = weights.map((_, index) =>
    weights.slice(0, index).reduce((sum, weight) => sum + weight, 0),
  )

  const sceneAt = (audio: HTMLAudioElement): number => {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return 0
    const fraction = audio.currentTime / audio.duration
    let current = 0
    for (let index = 0; index < weights.length; index += 1) {
      if (fraction >= (starts[index] ?? 0) / total) current = index
    }
    return current
  }

  const seekTo = (index: number) => {
    const audio = audioRef.current
    setActive(index)
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0)
      return
    audio.currentTime = ((starts[index] ?? 0) / total) * audio.duration
    void audio.play().catch(() => undefined)
  }

  return (
    <section>
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
        <Clapperboard aria-hidden className="size-3.5" />
        {t('ai.video.title')}
      </h3>

      <div className="mt-2 rounded-xl border border-sky/50 bg-surface px-3 py-2.5">
        <audio
          ref={audioRef}
          className="w-full"
          controls
          preload="metadata"
          src={video.audio_url}
          onTimeUpdate={(event) => setActive(sceneAt(event.currentTarget))}
        />

        <div className="mt-2.5 space-y-1.5" aria-live="off">
          {video.scenes.map((scene, index) => {
            const current = index === active
            return (
              <button
                key={`${scene.kind}-${index}`}
                aria-current={current ? 'true' : undefined}
                className={`block w-full rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  current
                    ? 'border-brand bg-mist'
                    : 'border-sky/50 hover:border-brand'
                }`}
                type="button"
                onClick={() => seekTo(index)}
              >
                <span className="block text-sm font-medium text-ink">
                  {scene.title}
                </span>
                {scene.caption ? (
                  <span className="mt-0.5 block text-xs whitespace-pre-line text-muted">
                    {scene.caption}
                  </span>
                ) : null}
                <span className="mt-1 block text-sm text-soft">
                  {scene.narration}
                </span>
              </button>
            )
          })}
        </div>

        <p className="mt-2 text-xs text-muted">{t('ai.video.publicNote')}</p>
        {video.voice_model ? (
          <p className="mt-0.5 text-xs text-muted">
            {t('ai.video.voiceModel', { model: video.voice_model })}
          </p>
        ) : null}
      </div>
    </section>
  )
}
