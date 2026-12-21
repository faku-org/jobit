import { LazyMotion } from 'motion/react'
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ServiceEmbed } from './components/service/ServiceEmbed.tsx'
import { Embed } from './components/ui/Embed.tsx'
import { MotionPreference } from './components/ui/MotionPreference.tsx'
import { markEmbedNotIndexable } from './lib/meta.ts'
import { embedRequest, embedServiceRequest } from './lib/share.ts'

/** Se resuelve después del primer pintado: hasta que llegue, lo que animaría
 * queda en su estado final, que es exactamente lo que hay que mostrar. */
const features = () =>
  import('./lib/motionFeatures.ts').then((module) => module.default)

/** Herramienta de anotación de UI: solo existe en desarrollo; en el build la
 * condición constante se elimina junto con el import dinámico. */
const DevAnnotate = import.meta.env.DEV
  ? lazy(() =>
      import('./components/dev/annotate/AnnotateOverlay.tsx').then(
        (module) => ({ default: module.AnnotateOverlay }),
      ),
    )
  : null

/** Panel de links a las páginas públicas SSR (ficha directa, listados y
 * páginas de marca): solo existe en desarrollo, igual que el de anotaciones. */
const DevDirectLinks = import.meta.env.DEV
  ? lazy(() =>
      import('./components/dev/DirectLinksOverlay.tsx').then((module) => ({
        default: module.DirectLinksOverlay,
      })),
    )
  : null

/** `?embed=<id>` renders one offer for somebody else's page, nothing else.
 * `?embed_service=<slug>` hace lo mismo con un servicio. */
const embed = embedRequest()
const embedService = embed ? null : embedServiceRequest()
if (embed || embedService) {
  document.documentElement.dataset.embed = ''
  markEmbedNotIndexable()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* `strict` hace que un `motion.div` que se cuele tire error en vez de
        volver a meter el paquete entero en el bundle de entrada sin que se
        note. */}
    <LazyMotion features={features} strict>
      {/* Drops the movement out of every animation when the OS asks for it. */}
      <MotionPreference>
        {embed ? (
          <Embed id={embed.id} theme={embed.theme} />
        ) : embedService ? (
          <ServiceEmbed slug={embedService.slug} theme={embedService.theme} />
        ) : (
          <>
            <App />
            {DevAnnotate ? (
              <Suspense fallback={null}>
                <DevAnnotate />
              </Suspense>
            ) : null}
            {DevDirectLinks ? (
              <Suspense fallback={null}>
                <DevDirectLinks />
              </Suspense>
            ) : null}
          </>
        )}
      </MotionPreference>
    </LazyMotion>
  </StrictMode>,
)
