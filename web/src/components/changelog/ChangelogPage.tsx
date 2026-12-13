import { ArrowUpRight, Play, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  PUBLIC_CHANGELOG,
  type ChangelogEntry,
  type ChangelogWhere,
  entriesSince,
  publicNotes,
  releaseDay,
  whereHref,
} from '../../lib/changelog.ts'
import {
  CLAUDE_CONNECTORS_URL,
  cursorInstallUrl,
  vscodeInstallUrl,
} from '../../lib/mcpLinks.ts'
import { SERVICES_ENABLED } from '../../lib/features.ts'
import { PageHeader } from '../page/PageHeader.tsx'

interface ChangelogPageProps {
  onBack: () => void
  /** Lleva a donde se prueba la entrada. Solo lo usa el botón de desarrollo. */
  onTry: (where: ChangelogWhere) => void
  /** La última versión que esta persona ya vio; sin eso no hay "nuevo". */
  seenVersion: string
}

/** Dónde termina cada versión en GitHub: issues y PRs comparten número. */
const issueHref = (issue: number): string =>
  `https://github.com/faku-org/jobit/issues/${issue}`

const isDev = import.meta.env?.DEV === true

const ISSUE_LIST = 'flex flex-wrap items-center gap-1.5'

function Entry({
  entry,
  fresh,
  onTry,
}: {
  entry: ChangelogEntry
  fresh: boolean
  onTry: (where: ChangelogWhere) => void
}) {
  const t = useT()
  const locale = useLocale()

  return (
    <article className="rounded-2xl border border-sky/60 bg-surface p-4">
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="rounded-full bg-wash px-2 py-0.5 font-mono text-[0.6875rem] font-medium text-soft">
          v{entry.version}
        </span>
        <span className="text-xs text-muted tabular-nums">
          {releaseDay(entry.date, locale)}
        </span>
        {fresh ? (
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[0.6875rem] font-semibold text-brand">
            {t('changelog.new')}
          </span>
        ) : null}
      </header>

      <h3 className="mt-2 text-base font-semibold tracking-tight text-ink">
        {entry.title[locale]}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-soft">
        {entry.summary[locale]}
      </p>

      <ul className="mt-2.5 space-y-1.5">
        {publicNotes(entry).map((note) => (
          <li
            className="flex gap-2 text-xs leading-relaxed text-muted"
            key={note.es}
          >
            <span
              aria-hidden
              className="mt-1.5 size-1 shrink-0 rounded-full bg-sky"
            />
            <span className="min-w-0 flex-1">{note[locale]}</span>
          </li>
        ))}
      </ul>

      {/* Con Servicios apagado, la prueba de una entrada de servicios no lleva a nada. */}
      {entry.where.view === 'services' && !SERVICES_ENABLED ? null : (
        <div className="mt-3 rounded-xl bg-wash px-3 py-2.5">
          <p className="text-xs font-semibold text-ink">
            {t('changelog.where')}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-soft">
            {entry.where.check[locale]}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <code className="rounded-lg bg-surface px-2 py-1 font-mono text-[0.6875rem] text-link">
              {whereHref(entry.where)}
            </code>
            {isDev ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-2.5 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90"
                type="button"
                onClick={() => onTry(entry.where)}
              >
                <Play aria-hidden className="size-3" />
                {t('changelog.try')}
              </button>
            ) : null}
          </div>
        </div>
      )}

      <ul className={`mt-2.5 ${ISSUE_LIST}`}>
        {entry.issues.map((issue) => (
          <li key={issue}>
            <a
              className="inline-flex items-center gap-0.5 rounded-full bg-mist px-2 py-0.5 text-[0.6875rem] font-medium text-link hover:underline"
              href={issueHref(issue)}
              rel="noreferrer"
              target="_blank"
            >
              #{issue}
              <ArrowUpRight aria-hidden className="size-3" />
            </a>
          </li>
        ))}
      </ul>
    </article>
  )
}

/**
 * Lo que cambió en JobIt, versión por versión. En desarrollo se recorre entera
 * y cada entrada lleva a donde se prueba; en producción abre en lo que esta
 * persona no vio desde su última visita, y el resto del historial queda abajo,
 * a un toque.
 */
export function ChangelogPage({
  onBack,
  onTry,
  seenVersion,
}: ChangelogPageProps) {
  const t = useT()
  const origin = window.location.origin
  const unseen = useMemo(
    () => entriesSince(seenVersion, PUBLIC_CHANGELOG),
    [seenVersion],
  )
  const fresh = new Set(unseen.map((entry) => entry.version))

  return (
    <div className="mt-6">
      <PageHeader
        icon={<Sparkles aria-hidden className="size-4 text-brand" />}
        lead={t('changelog.lead')}
        title={t('changelog.title')}
        onBack={onBack}
      />

      <div className="mt-4 space-y-3">
        {PUBLIC_CHANGELOG.map((entry) => (
          <Entry
            entry={entry}
            fresh={fresh.has(entry.version)}
            key={entry.version}
            onTry={onTry}
          />
        ))}
      </div>

      <section className="mt-5 rounded-2xl border border-sky/60 bg-surface p-4">
        <h2 className="text-base font-semibold tracking-tight text-ink">
          {t('changelog.agent.title')}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-soft">
          {t('changelog.agent.lead')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky/60 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand"
            href={cursorInstallUrl(origin)}
          >
            Cursor
            <ArrowUpRight aria-hidden className="size-3" />
          </a>
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky/60 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand"
            href={vscodeInstallUrl(origin)}
          >
            VS Code
            <ArrowUpRight aria-hidden className="size-3" />
          </a>
          <a
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky/60 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand"
            href={CLAUDE_CONNECTORS_URL}
            rel="noreferrer"
            target="_blank"
          >
            Claude
            <ArrowUpRight aria-hidden className="size-3" />
          </a>
        </div>
      </section>
    </div>
  )
}
