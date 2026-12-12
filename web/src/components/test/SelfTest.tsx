import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Info,
  Pause,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { useTestDuration } from '../../hooks/useTestDuration.ts'
import { badgeModel } from '../../lib/badge.ts'
import { rubroLabel } from '../../lib/rubros.ts'
import { testDoneEvent } from '../../lib/events.ts'
import {
  ANSWER_SCALE,
  type Answer,
  type Answers,
  ITEM_COUNT,
  PAGE_COUNT,
  READING,
  TRAITS,
  type TraitScore,
  answeredCount,
  clearTest,
  firstOpenPage,
  pageItems,
  parseImportedResult,
  phraseText,
  readTest,
  scoreTest,
  standouts,
  suggestRubros,
  writeTest,
} from '../../lib/selfTest.ts'
import {
  paceMinutes,
  startPace,
  testTimeText,
  tickPace,
} from '../../lib/selfTestTime.ts'
import { track } from '../../lib/track.ts'
import type { Facet } from '../../lib/types.ts'
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx'
import { Badge } from './Badge.tsx'
import { Radar } from './Radar.tsx'

interface SelfTestProps {
  /** Para ponerle nombre a los rubros sugeridos; sin esto se ve el slug. */
  categories: Facet[]
  /** Lleva al tablero con ese rubro ya elegido. */
  onExploreCategory: (slug: string) => void
  onBack: () => void
}

type Phase = 'intro' | 'questions' | 'result'

const primaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2 text-sm font-semibold text-onpanel transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const secondaryButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-sky/60 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const dangerButton =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger/8 px-4 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const linkButton =
  'inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/** El aviso que va antes de empezar y de nuevo en el resultado. */
function Notice() {
  const t = useT()
  return (
    <div className="flex gap-2.5 rounded-xl bg-mist px-3.5 py-3">
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
      <p className="text-xs leading-relaxed text-soft">
        <strong className="font-semibold text-ink">
          {t('selftest.notice.strong')}
        </strong>{' '}
        {t('selftest.notice.body')}
      </p>
    </div>
  )
}

function Card({
  children,
  label,
}: {
  children: React.ReactNode
  label?: string
}) {
  return (
    <section
      aria-label={label}
      className="rounded-2xl border border-sky/50 bg-surface p-5 shadow-[var(--shadow-card)]"
    >
      {children}
    </section>
  )
}

export function SelfTest({
  categories,
  onExploreCategory,
  onBack,
}: SelfTestProps) {
  const [stored] = useState(readTest)
  const [answers, setAnswers] = useState<Answers>(stored.answers)
  const [reported, setReported] = useState(stored.reported)
  /** Resultado importado de otro test: reemplaza al puntaje propio hasta que
   * se contesta a mano o se borra el test. */
  const [imported, setImported] = useState<TraitScore[] | null>(
    stored.scores ?? null,
  )
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState(false)
  const [phase, setPhase] = useState<Phase>(() =>
    answeredCount(stored.answers) === ITEM_COUNT || stored.scores
      ? 'result'
      : 'intro',
  )
  const [page, setPage] = useState(() => firstOpenPage(stored.answers))
  /** Recién después de apretar "Siguiente" con algo sin contestar se marcan
   * las que faltan: antes de eso no se le reclama nada a nadie. */
  const [attempted, setAttempted] = useState(false)
  const [confirmingErase, setConfirmingErase] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const t = useT()
  const duration = useTestDuration()
  /** Cronómetro de esta sesión: si había respuestas guardadas, el tiempo no
   * está completo y no se informa. */
  const pace = useRef(startPace(answeredCount(stored.answers) > 0))

  const items = pageItems(page)
  const missing = items.filter((entry) => answers[entry.id] === undefined)
  const answered = answeredCount(answers)
  const scores = useMemo(
    () => imported ?? scoreTest(answers),
    [answers, imported],
  )

  /* El foco va al título de cada pantalla: quien usa teclado o lector no se
     queda parado en un botón que ya no está. */
  useEffect(() => {
    heading.current?.focus()
    window.scrollTo({ top: 0 })
  }, [phase, page])

  const save = (next: Answers, nextReported = reported) => {
    setAnswers(next)
    writeTest({ answers: next, reported: nextReported })
  }

  const choose = (id: string, value: Answer) => {
    pace.current = tickPace(pace.current, Date.now())
    /* Contestar a mano reemplaza lo importado: el resultado es el propio. */
    setImported(null)
    save({ ...answers, [id]: value })
  }

  /** Importar es todo o nada: si el texto no se lee, no cambia ni el estado
   * ni lo guardado, solo se muestra el error. */
  const handleImport = (text: string) => {
    const parsed = parseImportedResult(text)
    if (parsed === null) {
      setImportError(true)
      return
    }
    setImportError(false)
    setImported(parsed)
    setReported(true)
    writeTest({ answers, reported: true, scores: parsed })
    setPhase('result')
  }

  const focusItem = (id: string) => {
    document
      .querySelector<HTMLInputElement>(`input[name="${CSS.escape(id)}"]`)
      ?.focus()
  }

  const start = () => {
    setAttempted(false)
    setPage(firstOpenPage(answers))
    setPhase('questions')
  }

  const next = () => {
    if (missing.length > 0) {
      setAttempted(true)
      const [first] = missing
      if (first) focusItem(first.id)
      return
    }
    setAttempted(false)
    if (page < PAGE_COUNT - 1) {
      setPage(page + 1)
      return
    }
    /* El aviso de "completado" sale una vez por tanda y sin contenido: ni las
       respuestas ni los puntajes tienen camino hacia la API. */
    if (!reported) {
      track(testDoneEvent(paceMinutes(pace.current) ?? undefined))
      setReported(true)
      writeTest({ answers, reported: true })
    }
    setPhase('result')
  }

  const previous = () => {
    setAttempted(false)
    setPage(Math.max(0, page - 1))
  }

  const restart = () => {
    setConfirmingErase(false)
    setAttempted(false)
    setReported(false)
    setImported(null)
    setImportText('')
    setImportError(false)
    setAnswers({})
    pace.current = startPace(false)
    clearTest()
    setPage(0)
    setPhase('intro')
  }

  const eraseAndLeave = () => {
    clearTest()
    setAnswers({})
    setImported(null)
    setReported(false)
    setConfirmingErase(false)
    onBack()
  }

  const titleClass =
    'text-xl font-semibold tracking-tight text-ink outline-none sm:text-2xl'

  if (phase === 'intro') {
    const resuming = answered > 0
    return (
      <div className="mt-6 space-y-4">
        <button className={linkButton} type="button" onClick={onBack}>
          <ArrowLeft aria-hidden className="size-3.5" />
          {t('page.back')}
        </button>

        <Card>
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mist text-brand">
              <Compass aria-hidden className="size-5" />
            </span>
            <div>
              <h1 ref={heading} className={titleClass} tabIndex={-1}>
                {t('selftest.entry.title')}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {t('selftest.intro.lead', {
                  count: ITEM_COUNT,
                  time: testTimeText(duration, t),
                })}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <Notice />
            <p className="text-xs leading-relaxed text-muted">
              {t('selftest.intro.saved.before')}{' '}
              <strong>{t('selftest.intro.saved.strong')}</strong>
              {t('selftest.intro.saved.after')}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button className={primaryButton} type="button" onClick={start}>
                {resuming ? t('selftest.resume') : t('selftest.start')}
                <ArrowRight aria-hidden className="size-4" />
              </button>
              {resuming ? (
                <>
                  <span className="text-xs text-muted tabular-nums">
                    {t('selftest.answered', {
                      n: answered,
                      total: ITEM_COUNT,
                    })}
                  </span>
                  <button
                    className={linkButton}
                    type="button"
                    onClick={restart}
                  >
                    <RotateCcw aria-hidden className="size-3.5" />
                    {t('selftest.restart')}
                  </button>
                </>
              ) : null}
            </div>

            <div className="border-t border-sky/40 pt-4">
              <h2 className="text-sm font-semibold tracking-tight text-ink">
                {t('selftest.import.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t('selftest.import.hint')}
              </p>
              <label className="sr-only" htmlFor="selftest-import-text">
                {t('selftest.import.label')}
              </label>
              <textarea
                aria-describedby={
                  importError ? 'selftest-import-error' : undefined
                }
                aria-invalid={importError || undefined}
                className="mt-3 min-h-28 w-full rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                id="selftest-import-text"
                placeholder={t('selftest.import.placeholder')}
                rows={5}
                value={importText}
                onChange={(event) => {
                  setImportText(event.target.value)
                  setImportError(false)
                }}
              />
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button
                  className={secondaryButton}
                  type="button"
                  onClick={() => handleImport(importText)}
                >
                  <Upload aria-hidden className="size-4" />
                  {t('selftest.import.button')}
                </button>
                <label className={`${linkButton} min-h-10 cursor-pointer px-2`}>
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
                        .then(handleImport)
                        .catch(() => setImportError(true))
                    }}
                  />
                </label>
              </div>
              {importError ? (
                <p
                  className="mt-2 text-xs font-medium text-danger"
                  id="selftest-import-error"
                  role="alert"
                >
                  {t('selftest.import.error')}
                </p>
              ) : null}
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (phase === 'questions') {
    const percent = Math.round((answered / ITEM_COUNT) * 100)
    const firstIndex = page * items.length

    return (
      <div className="mt-6 space-y-4">
        <Card>
          <h1 ref={heading} className={titleClass} tabIndex={-1}>
            {t('selftest.part', { n: page + 1, total: PAGE_COUNT })}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {t('selftest.questions.hint')}
          </p>

          <div
            aria-label={t('selftest.progress')}
            aria-valuemax={ITEM_COUNT}
            aria-valuemin={0}
            aria-valuenow={answered}
            aria-valuetext={t('selftest.answered', {
              n: answered,
              total: ITEM_COUNT,
            })}
            className="mt-3 h-1.5 overflow-hidden rounded-full bg-mist"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-brand transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[0.6875rem] text-muted tabular-nums">
            {t('selftest.answered', { n: answered, total: ITEM_COUNT })}
          </p>
        </Card>

        {items.map((entry, index) => {
          const value = answers[entry.id]
          const isMissing = attempted && value === undefined
          return (
            <fieldset
              key={entry.id}
              aria-invalid={isMissing || undefined}
              className={`rounded-2xl border bg-surface p-4 ${
                isMissing ? 'border-red-500/70' : 'border-sky/50'
              }`}
            >
              <legend className="sr-only">
                {t('selftest.itemOf', {
                  n: firstIndex + index + 1,
                  total: ITEM_COUNT,
                  text: t(entry.key),
                })}
              </legend>
              <p
                aria-hidden
                className="text-sm leading-relaxed font-medium text-ink"
              >
                <span className="mr-1.5 text-xs text-muted tabular-nums">
                  {firstIndex + index + 1}.
                </span>
                {t(entry.key)}
              </p>

              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {ANSWER_SCALE.map((option) => {
                  const checked = value === option.value
                  return (
                    <label
                      key={option.value}
                      className={`flex min-h-12 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1 py-1.5 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${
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
                        onChange={() => choose(entry.id, option.value)}
                      />
                      <span className="text-sm font-semibold tabular-nums">
                        {option.value}
                      </span>
                      <span className="text-[0.625rem] leading-tight sm:text-[0.6875rem]">
                        {t(option.key)}
                      </span>
                    </label>
                  )
                })}
              </div>

              {isMissing ? (
                <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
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
              {missing.map((entry, position) => {
                const number = firstIndex + items.indexOf(entry) + 1
                return (
                  <span key={entry.id}>
                    {position > 0 ? ', ' : ''}
                    <button
                      className="font-semibold underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-brand"
                      type="button"
                      onClick={() => focusItem(entry.id)}
                    >
                      {t('selftest.missing.item', { n: number })}
                    </button>
                  </span>
                )
              })}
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
                onClick={previous}
              >
                <ArrowLeft aria-hidden className="size-4" />
                {t('selftest.previous')}
              </button>
            ) : null}
            <button className={secondaryButton} type="button" onClick={onBack}>
              <Pause aria-hidden className="size-4" />
              {t('selftest.pause')}
            </button>
          </div>
          <button className={primaryButton} type="button" onClick={next}>
            {page < PAGE_COUNT - 1
              ? t('selftest.next')
              : t('selftest.seeResult')}
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
        <p className="px-1 text-[0.6875rem] text-muted">
          {t('selftest.pauseHint')}
        </p>
      </div>
    )
  }

  return (
    <Result
      categories={categories}
      confirmingErase={confirmingErase}
      headingRef={heading}
      scores={scores ?? []}
      titleClass={titleClass}
      onBack={onBack}
      onCancelErase={() => setConfirmingErase(false)}
      onConfirmErase={eraseAndLeave}
      onExploreCategory={onExploreCategory}
      onRestart={restart}
      onStartErase={() => setConfirmingErase(true)}
    />
  )
}

function Result({
  scores,
  categories,
  confirmingErase,
  headingRef,
  titleClass,
  onBack,
  onExploreCategory,
  onRestart,
  onStartErase,
  onCancelErase,
  onConfirmErase,
}: {
  scores: TraitScore[]
  categories: Facet[]
  confirmingErase: boolean
  headingRef: React.RefObject<HTMLHeadingElement | null>
  titleClass: string
  onBack: () => void
  onExploreCategory: (slug: string) => void
  onRestart: () => void
  onStartErase: () => void
  onCancelErase: () => void
  onConfirmErase: () => void
}) {
  const t = useT()
  const locale = useLocale()
  const labelOf = (slug: string): string => {
    const facet = categories.find((entry) => entry.value === slug)
    return facet === undefined ? slug : rubroLabel(facet.value, facet.label, t)
  }
  const rubros = suggestRubros(scores)
  const top = standouts(scores)
  const badge = badgeModel(scores, locale)
  const eraseButton = useRef<HTMLButtonElement>(null)

  return (
    <div className="mt-6 space-y-4">
      <button className={linkButton} type="button" onClick={onBack}>
        <ArrowLeft aria-hidden className="size-3.5" />
        {t('page.back')}
      </button>

      <Card>
        <h1 ref={headingRef} className={titleClass} tabIndex={-1}>
          {t('selftest.result.title')}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {t('selftest.result.lead')}
        </p>
        <div className="mt-4">
          <Notice />
        </div>
      </Card>

      <Card label={t('selftest.chart.card')}>
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {t('selftest.chart.title')}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {t('selftest.chart.hint')}
        </p>
        <div className="mt-3">
          <Radar scores={scores} />
        </div>
      </Card>

      <Card label={t('selftest.traits.card')}>
        <ul className="space-y-5">
          {TRAITS.map((trait) => {
            const score = scores.find((entry) => entry.key === trait.key)
            if (!score) return null
            const highlighted = top.some((entry) => entry.key === trait.key)
            return (
              <li key={trait.key}>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-sm font-semibold text-ink">
                    {t(trait.label)}
                    {highlighted ? (
                      <span className="ml-2 rounded-full bg-mist px-2 py-0.5 text-[0.625rem] font-medium text-soft">
                        {t('selftest.traits.highlight')}
                      </span>
                    ) : null}
                  </h2>
                  <span className="text-xs text-muted tabular-nums">
                    {score.percent} / 100
                  </span>
                </div>

                <div
                  aria-label={t('selftest.traitAria', {
                    trait: t(trait.label),
                    percent: score.percent,
                    phrase: phraseText(score, t),
                  })}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={score.percent}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-mist"
                  role="meter"
                >
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${score.percent}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[0.6875rem] text-muted">
                  <span>{t(trait.low)}</span>
                  <span>{t(trait.high)}</span>
                </div>

                <p className="mt-2 text-xs font-semibold text-ink">
                  {phraseText(score, t)}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-soft">
                  {t(READING[trait.key][score.level])}
                </p>
              </li>
            )
          })}
        </ul>
      </Card>

      <Card label={t('selftest.rubros.card')}>
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          {t('selftest.rubros.title')}
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {t('selftest.rubros.hint')}
        </p>
        {rubros.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {rubros.map((rubro) => (
              <button
                key={rubro.slug}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-sky/60 px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                type="button"
                onClick={() => onExploreCategory(rubro.slug)}
              >
                <Search aria-hidden className="size-3.5 text-brand" />
                {labelOf(rubro.slug)}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-3 rounded-xl border border-dashed border-sky/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
            {t('selftest.rubros.empty')}
          </p>
        )}
      </Card>

      {badge ? (
        <Card label={t('selftest.badge.card')}>
          <h2 className="text-sm font-semibold tracking-tight text-ink">
            {t('selftest.badge.card')}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            {t('selftest.badge.hint')}
          </p>
          <div className="mt-4">
            <Badge model={badge} />
          </div>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <button className={primaryButton} type="button" onClick={onBack}>
          {t('page.back')}
        </button>
        <button className={secondaryButton} type="button" onClick={onRestart}>
          <RotateCcw aria-hidden className="size-4" />
          {t('selftest.repeat')}
        </button>
        <button
          ref={eraseButton}
          className={dangerButton}
          type="button"
          onClick={onStartErase}
        >
          <Trash2 aria-hidden className="size-4" />
          {t('selftest.erase')}
        </button>
      </div>

      <ConfirmDialog
        confirmLabel={t('selftest.erase.confirm')}
        open={confirmingErase}
        returnFocusTo={eraseButton}
        title={t('selftest.erase.title')}
        onCancel={onCancelErase}
        onConfirm={onConfirmErase}
      >
        {t('selftest.erase.body', { n: ITEM_COUNT })}
      </ConfirmDialog>
    </div>
  )
}
