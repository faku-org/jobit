import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pause,
  RotateCcw,
  TriangleAlert,
} from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import {
  ANSWER_SCALE,
  type Answer,
  type Answers,
  SECTIONS,
  SECTION_COUNT,
  SECTION_PAGE_COUNT,
  SECTION_PAGE_SIZE,
  type SectionId,
  nextSection,
  pendingSections,
  scoreSection,
  sectionOf,
  sectionPageItems,
  sectionProgress,
} from '../../lib/selfTest.ts'
import { Card, ProgressBar } from './parts.tsx'
import { SECTION_ICONS } from './sectionIcons.ts'
import {
  linkButton,
  primaryButton,
  secondaryButton,
  titleClass,
} from './testStyles.ts'

/** Si lo último que se guardó llegó al dispositivo. `idle` es "todavía no se
 * tocó nada"; `error` es un navegador que no deja guardar. */
export type SaveState = 'idle' | 'saved' | 'error'

interface SectionQuestionsProps {
  section: SectionId
  page: number
  answers: Answers
  /** Recién después de apretar "Siguiente" con algo sin contestar se marcan las
   * que faltan: antes de eso no se le reclama nada a nadie. */
  attempted: boolean
  saveState: SaveState
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onChoose: (id: string, value: Answer) => void
  onPrevious: () => void
  onNext: () => void
  onLeave: () => void
}

const focusItem = (id: string) => {
  document
    .querySelector<HTMLInputElement>(`input[name="${CSS.escape(id)}"]`)
    ?.focus()
}

/** El estado del guardado, siempre a la vista: no hay botón "Guardar". */
export function SaveNote({ state }: { state: SaveState }) {
  const t = useT()
  return (
    <p
      aria-live="polite"
      className={`inline-flex items-center gap-1.5 text-xs ${
        state === 'error' ? 'font-medium text-danger' : 'text-muted'
      }`}
      role="status"
    >
      {state === 'error' ? (
        <TriangleAlert aria-hidden className="size-3.5 shrink-0" />
      ) : state === 'saved' ? (
        <Check aria-hidden className="size-3.5 shrink-0 text-brand" />
      ) : null}
      {state === 'error'
        ? t('selftest.save.error')
        : state === 'saved'
          ? t('selftest.save.saved')
          : t('selftest.save.idle')}
    </p>
  )
}

/**
 * Una pantalla de una sección: cinco frases con su escala. Una sección son dos
 * pantallas; al terminar la segunda se ve la pantalla de "sección completa".
 */
export function SectionQuestions({
  section: sectionId,
  page,
  answers,
  attempted,
  saveState,
  headingRef,
  onChoose,
  onPrevious,
  onNext,
  onLeave,
}: SectionQuestionsProps) {
  const t = useT()
  const section = sectionOf(sectionId)
  const items = sectionPageItems(sectionId, page)
  const missing = items.filter((entry) => answers[entry.id] === undefined)
  const progress = sectionProgress(answers, sectionId)
  const firstIndex = page * SECTION_PAGE_SIZE
  const number = SECTIONS.findIndex((entry) => entry.id === sectionId) + 1
  const Icon = SECTION_ICONS[sectionId]
  const last = page === SECTION_PAGE_COUNT - 1

  const next = () => {
    if (missing.length > 0) {
      const [first] = missing
      if (first) focusItem(first.id)
    }
    onNext()
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-brand">
            <Icon aria-hidden className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-caption font-medium text-muted tabular-nums">
              {t('selftest.section.of', { n: number, total: SECTION_COUNT })}
              {' · '}
              {t('selftest.part', { n: page + 1, total: SECTION_PAGE_COUNT })}
            </p>
            <h1 ref={headingRef} className={titleClass} tabIndex={-1}>
              {t(section.title)}
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {t(section.hint)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {t('selftest.questions.hint')}
        </p>

        <div className="mt-3">
          <ProgressBar
            label={t('selftest.progress')}
            max={progress.total}
            value={progress.answered}
            valueText={t('selftest.answered', {
              n: progress.answered,
              total: progress.total,
            })}
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <p className="text-caption text-muted tabular-nums">
              {t('selftest.answered', {
                n: progress.answered,
                total: progress.total,
              })}
            </p>
            <SaveNote state={saveState} />
          </div>
        </div>
      </Card>

      {items.map((entry, index) => {
        const value = answers[entry.id]
        const isMissing = attempted && value === undefined
        const position = firstIndex + index + 1
        return (
          <fieldset
            key={entry.id}
            aria-invalid={isMissing || undefined}
            className={`rounded-2xl border bg-surface p-4 ${
              isMissing ? 'border-danger/70' : 'border-sky/50'
            }`}
          >
            <legend className="sr-only">
              {t('selftest.itemOf', {
                n: position,
                total: progress.total,
                text: t(entry.key),
              })}
            </legend>
            <p
              aria-hidden
              className="text-sm leading-relaxed font-medium text-ink"
            >
              <span className="mr-1.5 text-xs text-muted tabular-nums">
                {position}.
              </span>
              {t(entry.key)}
            </p>

            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {ANSWER_SCALE.map((option) => {
                const checked = value === option.value
                return (
                  <label
                    key={option.value}
                    className={`flex min-h-12 pointer-coarse:min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${
                      checked
                        ? 'border-panel bg-panel text-onpanel'
                        : 'border-sky/60 text-ink hover:bg-mist'
                    }`}
                  >
                    <input
                      checked={checked}
                      className="sr-only"
                      name={entry.id}
                      type="radio"
                      value={option.value}
                      onChange={() => onChoose(entry.id, option.value)}
                    />
                    <span className="text-sm font-semibold tabular-nums">
                      {option.value}
                    </span>
                    <span className="text-caption leading-tight">
                      {t(option.key)}
                    </span>
                  </label>
                )
              })}
            </div>

            {isMissing ? (
              <p className="mt-2 text-xs font-medium text-danger">
                {t('selftest.missing.one')}
              </p>
            ) : null}
          </fieldset>
        )
      })}

      <div aria-live="polite" className="px-1">
        {attempted && missing.length > 0 ? (
          <p className="text-xs leading-relaxed text-ink">
            {missing.length === 1
              ? t('selftest.missing.prefixOne', { n: missing.length })
              : t('selftest.missing.prefixOther', { n: missing.length })}{' '}
            {missing.map((entry, position) => (
              <span key={entry.id}>
                {position > 0 ? ', ' : ''}
                <button
                  className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-brand"
                  type="button"
                  onClick={() => focusItem(entry.id)}
                >
                  {t('selftest.missing.item', {
                    n: firstIndex + items.indexOf(entry) + 1,
                  })}
                </button>
              </span>
            ))}
            .
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {page > 0 ? (
            <button
              className={secondaryButton}
              type="button"
              onClick={onPrevious}
            >
              <ArrowLeft aria-hidden className="size-4" />
              {t('selftest.previous')}
            </button>
          ) : null}
          <button className={secondaryButton} type="button" onClick={onLeave}>
            <Pause aria-hidden className="size-4" />
            {t('selftest.section.pause')}
          </button>
        </div>
        <button className={primaryButton} type="button" onClick={next}>
          {last ? t('selftest.section.finish') : t('selftest.next')}
          <ArrowRight aria-hidden className="size-4" />
        </button>
      </div>
      <p className="px-1 text-caption text-muted">{t('selftest.pauseHint')}</p>
    </div>
  )
}

interface SectionDoneProps {
  section: SectionId
  answers: Answers
  headingRef: React.RefObject<HTMLHeadingElement | null>
  onOpenSection: (id: SectionId) => void
  onSeeResult: () => void
  onHub: () => void
  onRedo: () => void
}

/**
 * La pantalla al terminar una sección: lo hecho se nota, y lo que sigue se
 * ofrece sin empujar. El texto repite la razón de hacer más: cada sección suma
 * un rasgo al resultado.
 */
export function SectionDone({
  section: sectionId,
  answers,
  headingRef,
  onOpenSection,
  onSeeResult,
  onHub,
  onRedo,
}: SectionDoneProps) {
  const t = useT()
  const section = sectionOf(sectionId)
  const left = pendingSections(answers).length
  const upcoming = nextSection(answers, sectionId)
  const upcomingSection = upcoming ? sectionOf(upcoming) : null
  const scored = scoreSection(answers, sectionId) !== null
  const Icon = SECTION_ICONS[sectionId]

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-panel text-onpanel">
            <Icon aria-hidden className="size-4.5" />
          </span>
          <div>
            <h1 ref={headingRef} className={titleClass} tabIndex={-1}>
              {t('selftest.section.done.title', { title: t(section.title) })}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {scored ? t('selftest.section.done.lead') : null}{' '}
              {left === 0
                ? t('selftest.section.done.all')
                : t('selftest.section.done.left', {
                    done: SECTION_COUNT - left,
                    total: SECTION_COUNT,
                  })}
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {upcomingSection ? (
            <button
              className={primaryButton}
              type="button"
              onClick={() => onOpenSection(upcomingSection.id)}
            >
              {t('selftest.section.next', { title: t(upcomingSection.title) })}
              <ArrowRight aria-hidden className="size-4" />
            </button>
          ) : null}
          <button
            className={upcomingSection ? secondaryButton : primaryButton}
            type="button"
            onClick={onSeeResult}
          >
            {left === 0
              ? t('selftest.seeResult')
              : t('selftest.hub.seePartial')}
          </button>
          <button className={linkButton} type="button" onClick={onHub}>
            {t('selftest.section.back')}
          </button>
          <button className={linkButton} type="button" onClick={onRedo}>
            <RotateCcw aria-hidden className="size-3.5" />
            {t('selftest.section.redo')}
          </button>
        </div>
      </Card>
    </div>
  )
}
