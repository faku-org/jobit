import { LazyMotion } from 'motion/react'
import { createRoot } from 'react-dom/client'
import './job.css'
import { JobFit } from '../components/job/JobFit.tsx'
import { MotionPreference } from '../components/ui/MotionPreference.tsx'
import { readStored } from '../hooks/useJobPrefs.ts'
import { DEFAULT_LOCALE } from '../lib/i18n.ts'
import { profileCount } from '../lib/profile.ts'
import { recommender } from '../lib/recommend.ts'
import type { Job } from '../lib/types.ts'

const features = () =>
  import('../lib/motionFeatures.ts').then((module) => module.default)

/**
 * "En qué encajás" para la ficha del servidor: la oferta (la misma que la
 * página lleva en `#job-data`) medida contra el perfil que esta persona
 * guardó en este navegador. No pide nada ni manda nada: el cálculo es local.
 *
 * Sin perfil no monta. Con perfil pero sin nada que decir, `JobFit` devuelve
 * null y el hueco queda vacío.
 */
export function mount(container: HTMLElement, json: string): void {
  let job: Job
  try {
    job = JSON.parse(json) as Job
  } catch {
    return
  }

  const stored = readStored()
  if (profileCount(stored.profile) === 0) return

  /* La ficha sigue al sistema (`prefers-color-scheme`), no al tema que la
   * persona eligió en la app: la isla hace lo mismo para no desentonar. */
  const dark = window.matchMedia('(prefers-color-scheme: dark)')
  const paint = (): void => {
    container.dataset.theme = dark.matches ? 'dark' : 'light'
  }
  paint()
  dark.addEventListener('change', paint)

  const root = document.documentElement
  if (stored.display.locale !== DEFAULT_LOCALE)
    root.dataset.locale = stored.display.locale
  if (stored.display.reduceMotion) root.dataset.motion = 'reduce'

  const recommendation = recommender(
    stored.preferences,
    stored.profile,
    stored.resume,
    stored.display.locale,
  )(job)

  createRoot(container).render(
    <LazyMotion features={features} strict>
      <MotionPreference>
        <JobFit
          job={job}
          profile={stored.profile}
          recommendation={recommendation}
        />
      </MotionPreference>
    </LazyMotion>,
  )
}
