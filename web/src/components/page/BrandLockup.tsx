import { useT } from '../../hooks/useLocale.ts'

/**
 * La marca de la casa, igual en la isla del tablero, el encabezado del panel
 * y el pie: el ícono en squircle (`brand-mark`), "JobIt" y la pastilla beta.
 * Enlaza a las ofertas con una ruta relativa, nunca al dominio de producción.
 */
export function BrandLockup({
  href = '/',
  tagline = false,
  markSize = 'size-8',
  nameClassName = 'text-[0.9375rem]',
}: {
  href?: string
  tagline?: boolean
  markSize?: string
  nameClassName?: string
}) {
  const t = useT()
  return (
    <a
      aria-label={t('header.home')}
      className="inline-flex min-w-0 items-center gap-2.5 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      href={href}
    >
      <span
        aria-hidden
        className={`brand-mark grid shrink-0 place-items-center overflow-hidden rounded-[28%] bg-brand ${markSize}`}
      >
        <img
          alt=""
          className="brand-mark size-full rounded-[28%]"
          src="/icon-64.png"
        />
      </span>
      <span className="min-w-0">
        <span
          className={`flex items-baseline gap-1.5 leading-tight font-semibold tracking-tight ${nameClassName}`}
        >
          JobIt
          <span
            className="rounded-full bg-panel/10 px-1.5 py-0.5 text-[0.625rem] font-semibold tracking-wide text-muted uppercase"
            title={t('island.beta')}
          >
            {t('menu.beta')}
          </span>
        </span>
        {tagline ? (
          <span className="hidden truncate text-xs text-muted sm:block">
            {t('island.tagline')}
          </span>
        ) : null}
      </span>
    </a>
  )
}
