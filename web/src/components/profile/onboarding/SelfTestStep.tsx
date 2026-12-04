import { Check, ClipboardCheck } from 'lucide-react'
import { isComplete, readTest } from '../../../lib/selfTest.ts'

interface SelfTestStepProps {
  /** Guarda el onboarding y abre el test. */
  onTakeTest: () => void
  /** Sigue con el onboarding sin el test. */
  onLater: () => void
}

/**
 * Paso opcional del onboarding que ofrece el test de autoconocimiento. Si el
 * test ya se hizo en este navegador, lo dice en vez de volver a ofrecerlo.
 */
export function SelfTestStep({ onTakeTest, onLater }: SelfTestStepProps) {
  const done = isComplete(readTest().answers)

  if (done) {
    return (
      <p className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-3 text-sm leading-relaxed text-onpanel/80">
        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
        Ya hiciste el test de autoconocimiento. Sus resultados ya ordenan tus
        recomendaciones.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <p className="flex gap-2.5 text-sm leading-relaxed text-onpanel/80">
        <ClipboardCheck
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-sky"
        />
        Son 50 frases, unos 10 minutos, sobre cómo trabajás. Con las respuestas
        ajustamos tus recomendaciones.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sky/85"
          type="button"
          onClick={onTakeTest}
        >
          Hacerlo ahora
        </button>
        <button
          className="rounded-xl px-3 py-2 text-sm font-medium text-onpanel/70 transition-colors hover:bg-onpanel-wash hover:text-onpanel"
          type="button"
          onClick={onLater}
        >
          Más tarde
        </button>
      </div>
    </div>
  )
}
