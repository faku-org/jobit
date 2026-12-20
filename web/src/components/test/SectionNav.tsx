import { ChartColumn, Check, Compass } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import {
  type Answers,
  SECTIONS,
  type SectionId,
  allSectionProgress,
} from '../../lib/selfTest.ts'
import { SECTION_ICONS } from './sectionIcons.ts'

/** Dónde está la persona dentro del test. */
export type Place =
  | { kind: 'hub' }
  | { kind: 'section'; id: SectionId; page: number; done: boolean }
  | { kind: 'result' }

interface SectionNavProps {
  place: Place
  answers: Answers
  /** "Tu resultado" solo se abre si hay algo que mostrar. */
  hasResult: boolean
  onHub: () => void
  onOpenSection: (id: SectionId) => void
  onResult: () => void
}

const item =
  'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * El índice fijo de la izquierda en escritorio, como el de Configuración: el
 * inicio, las cinco secciones con su avance y el resultado. En el teléfono no
 * se muestra: ahí la lista de secciones del inicio hace de menú.
 */
export function SectionNav({
  place,
  answers,
  hasResult,
  onHub,
  onOpenSection,
  onResult,
}: SectionNavProps) {
  const t = useT()
  const progress = allSectionProgress(answers)
  const cls = (active: boolean, disabled = false): string =>
    `${item} ${
      active
        ? 'bg-panel text-onpanel'
        : disabled
          ? 'cursor-not-allowed text-muted/60'
          : 'text-muted hover:bg-surface hover:text-ink'
    }`

  return (
    <nav
      aria-label={t('selftest.section.nav')}
      className="sticky top-28 hidden md:block"
    >
      <ul className="flex flex-col gap-1">
        <li>
          <button
            aria-current={place.kind === 'hub' ? 'page' : undefined}
            className={cls(place.kind === 'hub')}
            type="button"
            onClick={onHub}
          >
            <Compass aria-hidden className="size-4 shrink-0" />
            {t('selftest.section.home')}
          </button>
        </li>
        {SECTIONS.map((section) => {
          const entry = progress.find((row) => row.id === section.id)
          const active = place.kind === 'section' && place.id === section.id
          const Icon = SECTION_ICONS[section.id]
          return (
            <li key={section.id}>
              <button
                aria-current={active ? 'page' : undefined}
                className={cls(active)}
                type="button"
                onClick={() => onOpenSection(section.id)}
              >
                <Icon aria-hidden className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">{t(section.title)}</span>
                {entry?.state === 'complete' ? (
                  <>
                    <Check
                      aria-hidden
                      className={`size-4 shrink-0 ${active ? '' : 'text-brand'}`}
                    />
                    <span className="sr-only">
                      {t('selftest.section.status.complete')}
                    </span>
                  </>
                ) : entry?.state === 'partial' ? (
                  <span className="text-caption tabular-nums opacity-80">
                    {entry.answered}/{entry.total}
                  </span>
                ) : null}
              </button>
            </li>
          )
        })}
        <li className="mt-1 border-t border-sky/40 pt-2">
          <button
            aria-current={place.kind === 'result' ? 'page' : undefined}
            aria-disabled={hasResult ? undefined : true}
            className={cls(place.kind === 'result', !hasResult)}
            type="button"
            onClick={hasResult ? onResult : undefined}
          >
            <ChartColumn aria-hidden className="size-4 shrink-0" />
            {t('selftest.section.result')}
          </button>
        </li>
      </ul>
    </nav>
  )
}
