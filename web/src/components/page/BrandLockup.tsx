import { useT } from '../../hooks/useLocale.ts'
import { ISLAND_BETA, ISLAND_MARK, ISLAND_NAME } from './island-chrome.ts'

/**
 * La marca de la casa, la misma de la isla del tablero: el ícono en círculo
 * (`brand-mark`), "JobIt" y la pastilla beta. `onPanel` la pinta para ir sobre
 * el vidrio de la isla (encabezado del panel); sin él va sobre la página (pie).
 * Enlaza a las ofertas con una ruta relativa, nunca al dominio de producción.
 */
export function BrandLockup({
  href = '/',
  onPanel = false,
  /** Debajo de `sm` solo el ícono: el nombre cede lugar a lo que sigue. */
  compact = false,
}: {
  href?: string
  onPanel?: boolean
  compact?: boolean
}) {
  const t = useT()
  return (
    <a
      aria-label={t('header.home')}
      className={`inline-flex min-w-0 shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        onPanel ? 'text-onpanel' : 'text-ink'
      }`}
      href={href}
    >
      <span aria-hidden className={ISLAND_MARK}>
        <img
          alt=""
          className="brand-mark size-full rounded-full"
          height={32}
          src="/icon-64.png"
          width={32}
        />
      </span>
      <span className={`${ISLAND_NAME} ${compact ? 'max-sm:hidden' : ''}`}>
        JobIt
        <span
          className={
            onPanel
              ? ISLAND_BETA
              : 'rounded-full bg-panel/10 px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-wide text-muted uppercase'
          }
          title={t('island.beta')}
        >
          {t('menu.beta')}
        </span>
      </span>
    </a>
  )
}
