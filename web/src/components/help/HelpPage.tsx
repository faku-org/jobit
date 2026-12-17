import { CircleHelp, Download } from '../../lib/icons.tsx'
import type { ReactNode } from 'react'
import { useInstallPrompt } from '../../hooks/useInstallPrompt.ts'
import { useT } from '../../hooks/useLocale.ts'
import { CONTACT_EMAIL, contactHref } from '../../lib/contact.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { SERVICES_ENABLED } from '../../lib/features.ts'
import { SHORTCUTS } from '../../lib/search.ts'
import { PageHeader } from '../page/PageHeader.tsx'

const SECTIONS: { name: MessageKey; what: MessageKey }[] = [
  { name: 'help.sections.offers', what: 'help.sections.offersWhat' },
  { name: 'help.sections.services', what: 'help.sections.servicesWhat' },
  { name: 'help.sections.saved', what: 'help.sections.savedWhat' },
  { name: 'help.sections.market', what: 'help.sections.marketWhat' },
  { name: 'help.sections.news', what: 'help.sections.newsWhat' },
  { name: 'help.sections.profile', what: 'help.sections.profileWhat' },
]

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-card)]">
      <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  )
}

/**
 * La ayuda corta: qué es JobIt, cómo se busca, los atajos y dónde vive lo que
 * la persona guarda. Es la referencia, no el tutorial paso a paso: el buscador
 * tiene su propio "?" con la misma tabla, y esto es lo general. Es una página
 * con su enlace (`?view=help`), así se puede mandar a alguien.
 */
export function HelpPage({ onBack }: { onBack: () => void }) {
  const t = useT()
  const install = useInstallPrompt()

  return (
    <div className="mt-6 space-y-5">
      <PageHeader
        icon={<CircleHelp aria-hidden className="size-5" />}
        lead={t('help.lead')}
        title={t('help.title')}
        onBack={onBack}
      />

      <Card title={t('help.search.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {t('help.search.body')}
        </p>
      </Card>

      <Card title={t('help.shortcuts.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {t('help.shortcuts.body')}{' '}
          <code className="rounded bg-mist px-1">
            soporte @urudata modalidad:remoto
          </code>
          .
        </p>
        <dl className="mt-3 divide-y divide-sky/40 overflow-hidden rounded-xl border border-sky/50">
          {SHORTCUTS.map((shortcut) => (
            <div
              key={shortcut.syntax}
              className="flex items-baseline gap-3 px-3 py-2"
            >
              <dt className="shrink-0 font-mono text-xs font-medium text-link">
                {shortcut.syntax}
              </dt>
              <dd className="min-w-0 flex-1 text-right text-xs text-soft">
                {t(shortcut.what)}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title={t('help.sections.title')}>
        <dl className="space-y-2.5">
          {SECTIONS.filter(
            (section) =>
              SERVICES_ENABLED || section.name !== 'help.sections.services',
          ).map((section) => (
            <div
              key={section.name}
              className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3"
            >
              <dt className="shrink-0 text-sm font-medium text-ink sm:w-28">
                {t(section.name)}
              </dt>
              <dd className="min-w-0 flex-1 text-sm leading-relaxed text-muted">
                {t(section.what)}
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card title={t('help.install.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {install.installed ? t('menu.installDone') : t('help.install.body')}
        </p>
        {install.canInstall ? (
          <button
            className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-panel px-4 py-2 text-sm font-medium text-onpanel transition-opacity hover:opacity-90"
            type="button"
            onClick={() => void install.install()}
          >
            <Download aria-hidden className="size-4" />
            {t('help.install.button')}
          </button>
        ) : null}
        {install.ios && !install.installed ? (
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {t('help.install.ios')}
          </p>
        ) : null}
      </Card>

      <Card title={t('help.beta.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {t('help.beta.body')}
        </p>
      </Card>

      <Card title={t('help.privacy.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {t('help.privacy.body')}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t('help.privacy.stats')}{' '}
          <a
            className="font-medium text-link hover:opacity-80"
            href="/privacidad"
          >
            {t('help.privacy.policy')}
          </a>{' '}
          ·{' '}
          <a
            className="font-medium text-link hover:opacity-80"
            href="/terminos"
          >
            {t('help.privacy.terms')}
          </a>
        </p>
      </Card>

      <Card title={t('help.contact.title')}>
        <p className="text-sm leading-relaxed text-muted">
          {t('help.contact.body')}{' '}
          <a
            className="font-medium text-link hover:opacity-80"
            href={contactHref('JobIt: contacto')}
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {t('help.contact.more')}
        </p>
      </Card>
    </div>
  )
}
