import { useLocale, useT } from '../hooks/useLocale.ts'
import { noteText, releaseDay } from '../lib/changelog.ts'
import { CHANGELOG } from '../lib/changelog/index.ts'

/**
 * El changelog entero, solo para administración: las entradas públicas y las
 * internas, con la marca «Interno» en estas últimas. Es el único lugar donde
 * lo interno se muestra; el bundle de la app importa `public.ts`, sin ellas.
 * No pide nada al servidor: las entradas son datos del repo.
 */
export function Changelog() {
  const t = useT()
  const locale = useLocale()

  return (
    <div>
      <p className="text-sm leading-relaxed text-muted">
        {t('admin.changelog.lead')}
      </p>

      <div className="mt-4 space-y-3">
        {CHANGELOG.map((entry) => (
          <article
            className="rounded-2xl border border-sky/60 bg-surface p-4"
            key={`${entry.version}-${entry.title.es}`}
          >
            <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="rounded-full bg-wash px-2 py-0.5 font-mono text-caption font-medium text-soft">
                v{entry.version}
              </span>
              <span className="text-xs text-muted tabular-nums">
                {releaseDay(entry.date, locale)}
              </span>
              {entry.audience === 'internal' ? (
                <span className="rounded-full bg-brand/10 px-2 py-0.5 text-caption font-semibold text-brand">
                  {t('changelog.internal')}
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
              {entry.notes.map((note) => (
                <li
                  className="flex gap-2 text-xs leading-relaxed text-muted"
                  key={note.es}
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-1 shrink-0 rounded-full bg-sky"
                  />
                  <span className="min-w-0 flex-1">
                    {noteText(note, locale)}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
