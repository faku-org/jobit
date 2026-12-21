import { Check } from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { useT } from '../../hooks/useLocale.ts'
import {
  CV_BEATS,
  type CvBeat,
  type CvBubble,
  type CvPreviewRow,
} from '../../lib/cvImport.ts'
import { sectionTransition } from '../../lib/motion.ts'
import { EtherCompanion } from '../ether/EtherCompanion.tsx'

/**
 * Ether mientras lee el CV: el orbe de la casa (paleta ether, `mood="think"`)
 * con el latido de la etapa y las burbujas de lo que ya encontró. El orbe es
 * decoración; el texto visible dice qué está pasando y la región viva del
 * componente padre anuncia cada burbuja una sola vez.
 */
export function CvEtherProcessing({
  stage,
  bubbles,
  shown,
}: {
  stage: CvBeat
  bubbles: CvBubble[]
  /** Cuántas burbujas ya aparecieron, de a una mientras trabaja. */
  shown: number
}) {
  const t = useT()
  const beat = CV_BEATS[stage]
  const visible = bubbles.slice(0, Math.max(0, shown))

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <EtherCompanion mood="think" size={48} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-onpanel">
            {t('cv.ether.title')}
          </p>
          <AnimatePresence mode="wait">
            <m.p
              key={stage}
              animate={{ opacity: 1, y: 0 }}
              className="mt-0.5 text-xs text-onpanel-muted"
              exit={{ opacity: 0, y: -4 }}
              initial={{ opacity: 0, y: 4 }}
              transition={sectionTransition}
            >
              {t(beat.label)}
            </m.p>
          </AnimatePresence>
        </div>
      </div>

      {visible.length > 0 ? (
        <ul aria-hidden className="flex flex-col items-start gap-1.5">
          <AnimatePresence initial={false}>
            {visible.map((bubble) => (
              <m.li
                key={bubble.key}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-sky/60 bg-surface px-3 py-1.5 text-xs leading-snug text-soft shadow-[var(--shadow-card)]"
                initial={{ opacity: 0, y: 6 }}
                transition={sectionTransition}
              >
                {bubble.photo ? (
                  <img
                    alt=""
                    className="size-8 shrink-0 rounded-full object-cover"
                    height={32}
                    src={bubble.photo}
                    width={32}
                  />
                ) : (
                  <Check
                    aria-hidden
                    className="mt-0.5 size-3 shrink-0 text-brand"
                  />
                )}
                <span className="min-w-0 break-words">{bubble.text}</span>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
      ) : null}
    </div>
  )
}

/**
 * "Así quedaría tu perfil": el resumen de lo que se suma y de lo que ya estaba,
 * con la foto si la hay. Se recalcula con cada chip que se saca o se corrige.
 */
export function CvProfilePreview({ rows }: { rows: CvPreviewRow[] }) {
  const t = useT()
  if (rows.length === 0) return null

  return (
    <section
      aria-label={t('cv.preview.title')}
      className="rounded-xl bg-onpanel-wash px-3 py-3"
    >
      <p className="text-xs font-semibold text-onpanel">
        {t('cv.preview.title')}
      </p>
      <p className="mt-0.5 text-caption leading-relaxed text-onpanel-muted">
        {t('cv.preview.hint')}
      </p>
      <dl className="mt-2.5 space-y-1.5">
        {rows.map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-3">
            <dt className="shrink-0 text-caption text-onpanel-muted">
              {row.label}
            </dt>
            <dd className="flex min-w-0 items-center justify-end gap-2 text-right text-caption font-medium text-onpanel">
              {row.photo ? (
                <img
                  alt={t('cv.photo.alt')}
                  className="size-8 shrink-0 rounded-full object-cover"
                  height={32}
                  src={row.photo}
                  width={32}
                />
              ) : null}
              <span className="min-w-0 break-words">{row.value}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
