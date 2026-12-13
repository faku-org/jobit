import { ShieldCheck } from 'lucide-react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { BrandLockup } from './BrandLockup.tsx'

const COLUMNS: {
  label: MessageKey
  links: { href: string; label: MessageKey }[]
}[] = [
  {
    label: 'footer.col.search',
    links: [
      { href: '/', label: 'footer.search.offers' },
      { href: '/mercado', label: 'footer.search.market' },
      { href: '/?view=news', label: 'footer.search.news' },
    ],
  },
  {
    label: 'footer.col.companies',
    links: [
      { href: '/empresas', label: 'footer.companies.directory' },
      { href: '/publicar', label: 'footer.companies.publish' },
      { href: '/empresas/entrar', label: 'footer.companies.panel' },
    ],
  },
  {
    label: 'footer.col.services',
    links: [
      { href: '/?view=services', label: 'footer.services.list' },
      { href: '/recursos', label: 'footer.services.resources' },
      { href: '/mercado', label: 'footer.services.market' },
    ],
  },
  {
    label: 'footer.col.jobit',
    links: [
      { href: '/privacidad', label: 'footer.jobit.privacy' },
      { href: '/terminos', label: 'footer.jobit.terms' },
      { href: '/?view=changelog', label: 'footer.jobit.changelog' },
      { href: '/contacto', label: 'footer.jobit.contact' },
    ],
  },
]

const linkClass =
  'text-sm text-ink no-underline transition-colors hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * El pie de la app y del panel de empresa: bloque de marca con la promesa
 * Zero Data, cuatro columnas de enlaces relativos y la barra de crédito.
 * Las páginas del servidor llevan el mismo pie en `api/src/pages/footer.ts`.
 */
export function SiteFooter({ className = '' }: { className?: string }) {
  const t = useT()
  return (
    <footer className={`border-t border-sky/60 bg-surface ${className}`}>
      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.8fr_repeat(4,1fr)] lg:px-6">
        <div className="grid max-w-sm content-start gap-3.5 sm:col-span-2 lg:col-span-1">
          <BrandLockup markSize="size-9" nameClassName="text-xl" />
          <p className="text-[0.9375rem] leading-relaxed text-soft">
            {t('footer.promise')}
          </p>
          <p className="flex items-start gap-2 rounded-xl border border-line bg-mist px-3 py-2.5 text-[0.8125rem] leading-relaxed font-medium text-ink">
            <ShieldCheck
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-link"
            />
            <span>{t('footer.zeroData')}</span>
          </p>
          <a
            className="text-[0.9375rem] font-semibold break-anywhere text-ink underline-offset-4 hover:text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            href="mailto:hola@wefaber.net"
          >
            hola@wefaber.net
          </a>
        </div>

        {COLUMNS.map((column) => (
          <nav aria-label={t(column.label)} key={column.label}>
            <p className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
              {t(column.label)}
            </p>
            <ul className="grid gap-2.5">
              {column.links.map((link) => (
                <li key={`${link.label}`}>
                  <a className={linkClass} href={link.href}>
                    {t(link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[0.8125rem] text-muted lg:px-6">
          <p>{t('footer.credit')}</p>
          <nav aria-label={t('footer.legalNav')} className="flex gap-4">
            <a
              className="hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              href="/design"
            >
              {t('footer.legal.design')}
            </a>
            <a
              className="hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              href="/press"
            >
              {t('footer.legal.press')}
            </a>
            <a
              className="hover:text-link hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              href="/investors"
            >
              {t('footer.legal.investors')}
            </a>
          </nav>
          <p>{t('footer.zeroDataShort')}</p>
        </div>
      </div>
    </footer>
  )
}
