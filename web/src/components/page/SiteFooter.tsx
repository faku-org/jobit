import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { BrandLockup } from './BrandLockup.tsx'
import { FooterArt } from './FooterArt.tsx'

const COLUMNS: {
  label: MessageKey
  links: { href: string; label: MessageKey }[]
}[] = [
  {
    label: 'footer.col.search',
    links: [
      { href: '/', label: 'footer.search.offers' },
      {
        href: '/donde-buscar-trabajo-en-uruguay',
        label: 'footer.search.where',
      },
      { href: '/mercado', label: 'footer.search.market' },
      { href: '/?view=news', label: 'footer.search.news' },
    ],
  },
  {
    label: 'footer.col.companies',
    links: [
      { href: '/empresas', label: 'footer.companies.directory' },
      { href: '/publicar', label: 'footer.companies.publish' },
      { href: '/emprender', label: 'footer.companies.business' },
      { href: '/empresas/entrar', label: 'footer.companies.panel' },
      { href: '/servicios', label: 'footer.companies.services' },
    ],
  },
  {
    label: 'footer.col.jobit',
    links: [
      { href: '/que-es-jobit', label: 'footer.jobit.about' },
      { href: '/agentes', label: 'footer.jobit.agents' },
      { href: '/privacidad', label: 'footer.jobit.privacy' },
      { href: '/terminos', label: 'footer.jobit.terms' },
      { href: '/contacto', label: 'footer.jobit.contact' },
    ],
  },
]

/** El año del © se fija al cargar la página: no cambia con los renders. */
const YEAR = String(new Date().getFullYear())

const linkClass =
  'text-lead text-ink no-underline transition-colors hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const legalClass =
  'hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * El pie de la app y del panel de empresa: la franja de arte (el sol de las
 * ofertas) y debajo un cuerpo callado, con la marca, una promesa de una línea,
 * tres columnas de enlaces relativos y la barra de crédito. Las páginas del
 * servidor llevan el mismo pie en `api/src/pages/footer.ts`.
 */
export function SiteFooter({
  className = '',
  count,
  texts,
}: {
  className?: string
  count?: number
  texts?: readonly string[]
}) {
  const t = useT()
  return (
    <footer
      className={`relative mt-16 overflow-hidden border-t border-line bg-mist ${className}`}
    >
      <FooterArt count={count} texts={texts} />

      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-x-8 gap-y-10 px-4 pt-4 pb-12 md:grid-cols-[1.7fr_repeat(3,1fr)] md:pt-10 md:pb-16 lg:px-6">
        <div className="col-span-2 grid max-w-sm content-start justify-items-start gap-3 md:col-span-1">
          <BrandLockup />
          <p className="text-lead leading-relaxed text-soft">
            {t('footer.promise')}
          </p>
          <p className="text-small leading-relaxed text-muted">
            {t('footer.zeroData')}
          </p>
        </div>

        {COLUMNS.map((column) => (
          <nav aria-label={t(column.label)} key={column.label}>
            <p className="mb-3.5 text-xs font-semibold text-ink">
              {t(column.label)}
            </p>
            <ul className="grid gap-2.5">
              {column.links.map((link) => (
                <li key={link.label}>
                  <a className={linkClass} href={link.href}>
                    {t(link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 pt-4.5 pb-7 text-small text-muted lg:px-6">
        <p>{t('footer.credit', { year: YEAR })}</p>
        <nav aria-label={t('footer.legalNav')} className="flex gap-4">
          <a className={legalClass} href="/design">
            {t('footer.legal.design')}
          </a>
          <a className={legalClass} href="/press">
            {t('footer.legal.press')}
          </a>
          <a className={legalClass} href="/investors">
            {t('footer.legal.investors')}
          </a>
        </nav>
      </div>
    </footer>
  )
}
