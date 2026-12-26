import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { ArrowUp } from '../../lib/icons.tsx'
import { press } from '../../lib/motion.ts'

/** Pasada la primera pantalla aparece el botón. */
const THRESHOLD = 600

function useScrolledPast(threshold: number): boolean {
  const [past, setPast] = useState(false)

  useEffect(() => {
    const update = () => setPast(window.scrollY > threshold)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [threshold])

  return past
}

/** Con menos movimiento (el del sistema o el de Configuración) el salto es
 * directo, sin desplazamiento animado. */
function reducedMotion(): boolean {
  return (
    document.documentElement.dataset.motion === 'reduce' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * Volver arriba en las listas largas (Ofertas, Guardadas): con "Cargar más"
 * crecen sin fin y los filtros quedan muy lejos. Aparece pasada la primera
 * pantalla; en el teléfono va arriba de la barra de pestañas. `right`
 * opcional la corre para que no la tape un panel acoplado.
 */
export function BackToTop({ right }: { right?: number }) {
  const t = useT()
  const visible = useScrolledPast(THRESHOLD)

  return (
    <AnimatePresence>
      {visible ? (
        <m.button
          animate={{ opacity: 1 }}
          aria-label={t('list.backToTop')}
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(6rem+env(safe-area-inset-bottom))] z-30 grid size-11 place-items-center rounded-full bg-panel text-onpanel shadow-[var(--shadow-panel)] transition-colors hover:bg-panel/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:right-6 md:bottom-6"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          style={right === undefined ? undefined : { right }}
          transition={{ duration: 0.2 }}
          type="button"
          whileTap={press}
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: reducedMotion() ? 'auto' : 'smooth',
            })
          }
        >
          <ArrowUp aria-hidden className="size-[18px]" />
        </m.button>
      ) : null}
    </AnimatePresence>
  )
}
