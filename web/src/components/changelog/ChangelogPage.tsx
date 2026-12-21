import { ArrowUpRight, Play, Search, Sparkles } from '../../lib/icons.tsx'
import { useMemo, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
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

const selectClass =
  'rounded-xl border border-sky/60 bg-surface px-2.5 py-1.5 text-xs font-medium text-ink focus:border-brand focus:ring-4 focus:ring-brand/25 '

/** El tipo de una entrada es dónde se prueba: la vista de su `where`. */
const VIEW_LABEL: Record<ChangelogWhere['view'], MessageKey> = {
  all: 'tabs.all',
  saved: 'tabs.saved',
  services: 'tabs.services',
  market: 'tabs.market',
  news: 'changelog.type.news',
  analyst: 'changelog.type.analyst',
  test: 'changelog.type.test',
  settings: 'menu.settings',
  help: 'help.title',
  changelog: 'changelog.title',
  salary: 'salary.title',
  postulaciones: 'changelog.type.applications',
  business: 'business.title',
}

const YEARS = [
  ...new Set(PUBLIC_CHANGELOG.map((entry) => entry.date.slice(0, 4))),
]

const TODAY = new Date()

/** Sin mayúsculas ni tildes: «novedades» encuentra «Novedades». */
const fold = (text: string): string =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** `''` es todas; `month` y `last30` cortan contra hoy; el resto es un año. */
function inPeriod(date: string, period: string, now: Date): boolean {
  if (period === '') return true
  if (period === 'month') {
    const month = String(now.getMonth() + 1).padStart(2, '0')
    return date.startsWith(`${now.getFullYear()}-${month}`)
  }
  if (period === 'last30') {
    const start = new Date(now)
    start.setDate(start.getDate() - 30)
    return Date.parse(`${date}T00:00:00`) >= start.getTime()
  }
  return date.startsWith(period)
}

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
        <span className="rounded-full bg-wash px-2 py-0.5 font-mono text-caption font-medium text-soft">
          v{entry.version}
        </span>
        <span className="text-xs text-muted tabular-nums">
          {releaseDay(entry.date, locale)}
        </span>
        {fresh ? (
          <span className="rounded-full bg-brand/10 px-2 py-0.5 text-caption font-semibold text-brand">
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
            <code className="rounded-lg bg-surface px-2 py-1 font-mono text-caption text-link">
              {whereHref(entry.where)}
            </code>
            {isDev ? (
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1 text-xs font-medium text-onpanel transition-opacity hover:opacity-90"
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
              className="inline-flex items-center gap-0.5 rounded-full bg-mist px-2 py-0.5 text-caption font-medium text-link hover:underline"
              href={issueHref(issue)}
              rel="noopener noreferrer"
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
  const fresh = useMemo(
    () => new Set(unseen.map((entry) => entry.version)),
    [unseen],
  )
  const locale = useLocale()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [period, setPeriod] = useState('')
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest')
  const [onlyNew, setOnlyNew] = useState(false)

  /* Los tipos que existen, con su cuenta: un destino sin entradas no se ofrece. */
  const types = useMemo(() => {
    const counts = new Map<ChangelogWhere['view'], number>()
    for (const entry of PUBLIC_CHANGELOG)
      counts.set(entry.where.view, (counts.get(entry.where.view) ?? 0) + 1)
    return [...counts.entries()]
  }, [])

  const visible = useMemo(() => {
    const needle = fold(query.trim())
    const found = PUBLIC_CHANGELOG.filter((entry) => {
      if (type !== '' && entry.where.view !== type) return false
      if (!inPeriod(entry.date, period, TODAY)) return false
      if (onlyNew && !fresh.has(entry.version)) return false
      if (needle === '') return true
      const haystack = fold(
        [
          entry.version,
          entry.date,
          entry.title[locale],
          entry.summary[locale],
          entry.where.check[locale],
          ...publicNotes(entry).map((note) => note[locale]),
        ].join(' '),
      )
      return haystack.includes(needle)
    })
    /* El índice ya viene de la más nueva a la más vieja. */
    return sort === 'newest' ? found : [...found].reverse()
  }, [query, type, period, onlyNew, sort, fresh, locale])

  const filtered =
    query.trim() !== '' || type !== '' || period !== '' || onlyNew
  const clear = () => {
    setQuery('')
    setType('')
    setPeriod('')
    setOnlyNew(false)
  }

  return (
    <div className="mt-6">
      <PageHeader
        icon={<Sparkles aria-hidden className="size-4 text-brand" />}
        lead={t('changelog.lead')}
        publish={false}
        title={t('changelog.title')}
        onBack={onBack}
      />

      <div className="mt-4 space-y-3 rounded-2xl border border-sky/60 bg-surface p-4">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <input
            aria-label={t('changelog.search')}
            className="w-full rounded-xl border border-sky/60 bg-surface py-2 pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/25 "
            placeholder={t('changelog.search')}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-soft">
            {t('changelog.type.label')}
            <select
              className={selectClass}
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="">{t('changelog.type.all')}</option>
              {types.map(([view, count]) => (
                <option key={view} value={view}>
                  {t(VIEW_LABEL[view])} ({count})
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-soft">
            {t('changelog.date.label')}
            <select
              className={selectClass}
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            >
              <option value="">{t('changelog.date.all')}</option>
              <option value="month">{t('changelog.date.month')}</option>
              <option value="last30">{t('changelog.date.last30')}</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-soft">
            {t('changelog.sort.label')}
            <select
              className={selectClass}
              value={sort}
              onChange={(event) =>
                setSort(event.target.value === 'oldest' ? 'oldest' : 'newest')
              }
            >
              <option value="newest">{t('changelog.sort.newest')}</option>
              <option value="oldest">{t('changelog.sort.oldest')}</option>
            </select>
          </label>

          <button
            aria-pressed={onlyNew}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyNew
                ? 'bg-panel text-onpanel'
                : 'bg-mist text-soft hover:text-ink'
            }`}
            type="button"
            onClick={() => setOnlyNew((current) => !current)}
          >
            {t('changelog.onlyNew')}
          </button>

          {filtered ? (
            <button
              className="text-xs font-medium text-link transition-colors hover:text-ink"
              type="button"
              onClick={clear}
            >
              {t('changelog.clear')}
            </button>
          ) : null}
        </div>

        <p aria-live="polite" className="text-xs text-muted tabular-nums">
          {t('changelog.count', { n: visible.length })}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-sky/60 bg-surface p-4">
          <p className="text-sm text-soft">{t('changelog.empty')}</p>
          <button
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-link transition-colors hover:text-ink"
            type="button"
            onClick={clear}
          >
            {t('changelog.clear')}
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {visible.map((entry) => (
            <Entry
              entry={entry}
              fresh={fresh.has(entry.version)}
              key={`${entry.version}-${entry.title.es}`}
              onTry={onTry}
            />
          ))}
        </div>
      )}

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
            rel="noopener noreferrer"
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
