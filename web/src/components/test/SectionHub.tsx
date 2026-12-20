import {
  ArrowRight,
  ChevronDown,
  Compass,
  RotateCcw,
  Sparkles,
  Upload,
} from '../../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useTestDuration } from '../../hooks/useTestDuration.ts'
import {
  type Answers,
  ITEM_COUNT,
  SECTIONS,
  SECTION_COUNT,
  SECTION_ITEM_COUNT,
  type SectionId,
  allSectionProgress,
  answeredCount,
  completedSections,
} from '../../lib/selfTest.ts'
import { estimatedMinutes, testTimeText } from '../../lib/selfTestTime.ts'
import { Card, Notice, ProgressBar, SectionStatus } from './parts.tsx'
import { SECTION_ICONS } from './sectionIcons.ts'
import {
  linkButton,
  primaryButton,
  secondaryButton,
  titleClass,
} from './testStyles.ts'

interface SectionHubProps {
  answers: Answers
  /** Hay algo que mostrar en "Tu resultado": una sección completa o un
   * resultado importado. */
  hasResult: boolean
  /** Hay un resultado importado de otro test (no hay respuestas propias). */
  imported: boolean
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onOpenSection: (id: SectionId) => void
  onRedoSection: (id: SectionId) => void
  onResume: () => void
  onSeeResult: () => void
  onRestart: () => void
  /** Devuelve `false` si el texto no se pudo leer. */
  onImport: (text: string) => boolean
}

/**
 * El inicio del test: qué es, cuánto pesa cada parte y las cinco secciones para
 * elegir cuál hacer, en el orden que sea. Es también donde se vuelve después de
 * cada sección, así que muestra el avance de cada una y del total.
 */
export function SectionHub({
  answers,
  hasResult,
  imported,
  headingRef,
  onOpenSection,
  onRedoSection,
  onResume,
  onSeeResult,
  onRestart,
  onImport,
}: SectionHubProps) {
  const t = useT()
  const duration = useTestDuration()
  const progress = allSectionProgress(answers)
  const done = completedSections(answers).length
  const answered = answeredCount(answers)
  const started = answered > 0
  const allDone = done === SECTION_COUNT
  const sectionMinutes = estimatedMinutes(SECTION_ITEM_COUNT)

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-brand">
            <Compass aria-hidden className="size-5" />
          </span>
          <div>
            <h1 ref={headingRef} className={titleClass} tabIndex={-1}>
              {t('selftest.entry.title')}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {t('selftest.intro.lead', {
                sections: SECTION_COUNT,
                count: ITEM_COUNT,
                time: testTimeText(duration, t),
              })}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <p className="flex gap-2.5 rounded-xl border border-brand/25 bg-brand/6 px-3.5 py-3 text-sm leading-relaxed text-ink">
            <Sparkles
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-brand"
            />
            <span>
              <strong className="font-semibold">
                {t('selftest.hub.more.strong')}
              </strong>{' '}
              {t('selftest.hub.more.body')}
            </span>
          </p>

          {started ? (
            <div>
              <ProgressBar
                label={t('selftest.progress')}
                max={ITEM_COUNT}
                value={answered}
                valueText={t('selftest.hub.overall', {
                  done,
                  total: SECTION_COUNT,
                })}
              />
              <p className="mt-1.5 text-caption text-muted tabular-nums">
                {t('selftest.hub.overall', { done, total: SECTION_COUNT })}
                {' · '}
                {t('selftest.answered', { n: answered, total: ITEM_COUNT })}
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            {allDone ? null : (
              <button
                className={primaryButton}
                type="button"
                onClick={onResume}
              >
                {started ? t('selftest.resume') : t('selftest.start')}
                <ArrowRight aria-hidden className="size-4" />
              </button>
            )}
            {hasResult ? (
              <button
                className={allDone ? primaryButton : secondaryButton}
                type="button"
                onClick={onSeeResult}
              >
                {allDone || imported
                  ? t('selftest.seeResult')
                  : t('selftest.hub.seePartial')}
              </button>
            ) : null}
            {started ? (
              <button className={linkButton} type="button" onClick={onRestart}>
                <RotateCcw aria-hidden className="size-3.5" />
                {t('selftest.restart')}
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      <Card label={t('selftest.hub.list')}>
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {t('selftest.hub.list')}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {t('selftest.hub.listHint', { min: sectionMinutes })}
        </p>
        <ul className="mt-3 divide-y divide-sky/40">
          {SECTIONS.map((section) => {
            const entry = progress.find((item) => item.id === section.id)
            if (!entry) return null
            const Icon = SECTION_ICONS[section.id]
            const complete = entry.state === 'complete'
            return (
              <li
                key={section.id}
                className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl ${
                      complete ? 'bg-panel text-onpanel' : 'bg-mist text-brand'
                    }`}
                  >
                    <Icon aria-hidden className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-ink">
                      {t(section.title)}
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {t(section.hint)}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <SectionStatus progress={entry} />
                      <span className="text-caption text-muted">
                        {t('selftest.section.time', {
                          min: sectionMinutes,
                          total: entry.total,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2 pl-12 sm:pl-0">
                  {complete ? (
                    <button
                      className={secondaryButton}
                      type="button"
                      onClick={() => onRedoSection(section.id)}
                    >
                      <RotateCcw aria-hidden className="size-4" />
                      {t('selftest.section.redo')}
                      <span className="sr-only"> {t(section.title)}</span>
                    </button>
                  ) : (
                    <button
                      className={
                        entry.state === 'partial'
                          ? primaryButton
                          : secondaryButton
                      }
                      type="button"
                      onClick={() => onOpenSection(section.id)}
                    >
                      {entry.state === 'partial'
                        ? t('selftest.section.continue')
                        : t('selftest.section.start')}
                      <span className="sr-only"> {t(section.title)}</span>
                      <ArrowRight aria-hidden className="size-4" />
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </Card>

      <div className="space-y-3 px-1">
        <Notice />
        <p className="text-xs leading-relaxed text-muted">
          {t('selftest.intro.saved.before')}{' '}
          <strong>{t('selftest.intro.saved.strong')}</strong>
          {t('selftest.intro.saved.after')}
        </p>
      </div>

      <ImportBlock onImport={onImport} />
    </div>
  )
}

/** Importar un resultado hecho en otro lado: plegado, porque es lo menos común
 * y no tiene que competir con elegir una sección. */
function ImportBlock({ onImport }: { onImport: (text: string) => boolean }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState(false)

  const run = (value: string) => {
    const ok = onImport(value)
    setError(!ok)
    if (ok) setText('')
  }

  return (
    <section className="rounded-2xl border border-sky/50 bg-surface shadow-[var(--shadow-card)]">
      <h2 className="m-0">
        <button
          aria-controls="selftest-import"
          aria-expanded={open}
          className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-5 py-3 text-left text-sm font-semibold tracking-tight text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          type="button"
          onClick={() => setOpen(!open)}
        >
          {t('selftest.import.title')}
          <ChevronDown
            aria-hidden
            className={`size-4 shrink-0 text-muted transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </h2>
      {open ? (
        <div className="px-5 pb-5" id="selftest-import">
          <p className="text-xs leading-relaxed text-muted">
            {t('selftest.import.hint')}
          </p>
          <label className="sr-only" htmlFor="selftest-import-text">
            {t('selftest.import.label')}
          </label>
          <textarea
            aria-describedby={error ? 'selftest-import-error' : undefined}
            aria-invalid={error || undefined}
            className="mt-3 min-h-28 w-full rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            id="selftest-import-text"
            placeholder={t('selftest.import.placeholder')}
            rows={5}
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setError(false)
            }}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              className={secondaryButton}
              type="button"
              onClick={() => run(text)}
            >
              <Upload aria-hidden className="size-4" />
              {t('selftest.import.button')}
            </button>
            <label className={`${linkButton} cursor-pointer px-2`}>
              {t('selftest.import.file')}
              <input
                accept=".txt,.md,.json,text/plain,text/markdown,application/json"
                className="sr-only"
                type="file"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  event.target.value = ''
                  if (!file) return
                  void file
                    .text()
                    .then(run)
                    .catch(() => setError(true))
                }}
              />
            </label>
          </div>
          {error ? (
            <p
              className="mt-2 text-xs font-medium text-danger"
              id="selftest-import-error"
              role="alert"
            >
              {t('selftest.import.error')}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
