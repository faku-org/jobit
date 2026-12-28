import { Megaphone } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/locales/es.ts'
import { FEATURED_HINT_KEY, FEATURED_KEY } from '../../lib/services.ts'
import { chipClass } from '../../lib/styles.ts'

/**
 * La marca de un destacado. Va con texto y con ícono, nunca solo con color, y
 * el ícono no es una estrella: una estrella se lee como calificación y esto es
 * lo contrario, algo que no tiene que ver con cómo le fue a nadie.
 */
export function FeaturedBadge({
  hintKey = FEATURED_HINT_KEY,
}: {
  hintKey?: MessageKey
}) {
  const t = useT()
  const hint = t(hintKey)

  return (
    <span className={`${chipClass} bg-mist text-link`} title={hint}>
      <Megaphone aria-hidden className="size-3.5" />
      {t(FEATURED_KEY)}
      <span className="sr-only">. {hint}</span>
    </span>
  )
}
