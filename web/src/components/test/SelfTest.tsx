import { ArrowLeft } from '../../lib/icons.tsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { testDoneEvent } from '../../lib/events.ts'
import {
  type Answer,
  type Answers,
  ITEM_COUNT,
  SECTION_ITEM_COUNT,
  SECTION_PAGE_COUNT,
  type SectionId,
  type TraitScore,
  answeredCount,
  clearSection,
  clearTest,
  firstOpenSectionPage,
  isComplete,
  parseImportedResult,
  pendingSections,
  readTest,
  resumeSection,
  scoreSections,
  sectionOf,
  sectionPageItems,
  sectionProgress,
  writeTest,
} from '../../lib/selfTest.ts'
import { paceMinutes, startPace, tickPace } from '../../lib/selfTestTime.ts'
import { track } from '../../lib/track.ts'
import type { Facet } from '../../lib/types.ts'
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx'
import { SectionTransition } from '../ui/SectionTransition.tsx'
import { SectionHub } from './SectionHub.tsx'
import { type Place, SectionNav } from './SectionNav.tsx'
import {
  type SaveState,
  SectionDone,
  SectionQuestions,
} from './SectionQuestions.tsx'
import { TestResult } from './TestResult.tsx'

interface SelfTestProps {
  /** Para ponerle nombre a los rubros sugeridos; sin esto se ve el slug. */
  categories: Facet[]
  /** Lleva al tablero con ese rubro ya elegido. */
  onExploreCategory: (slug: string) => void
  onBack: () => void
}

/** Lo que pide confirmación antes de borrar respuestas. */
type Confirm =
  | { kind: 'redo'; id: SectionId }
  | { kind: 'restart' }
  | { kind: 'erase' }

const placeKey = (place: Place): string =>
  place.kind === 'section'
    ? `section-${place.id}-${place.done ? 'done' : place.page}`
    : place.kind

/**
 * El test de autoconocimiento, por secciones. Cinco secciones (una por rasgo,
 * `lib/selfTest.ts`) que se eligen y se hacen en cualquier orden: el inicio las
 * lista con su avance, cada una son dos pantallas de cinco frases, y el
 * resultado muestra los rasgos de las que están completas. Todo corre en el
 * navegador y se guarda solo en `localStorage` a cada respuesta.
 */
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
  const [place, setPlace] = useState<Place>(() =>
    isComplete(stored.answers) || stored.scores
      ? { kind: 'result' }
      : { kind: 'hub' },
  )
  /** Recién después de apretar "Siguiente" con algo sin contestar se marcan
   * las que faltan: antes de eso no se le reclama nada a nadie. */
  const [attempted, setAttempted] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [confirm, setConfirm] = useState<Confirm | null>(null)
  /* El diálogo se cierra con `open`, no vaciando `confirm`: así conserva su
     texto durante la salida animada. */
  const [confirmOpen, setConfirmOpen] = useState(false)
  const ask = (next: Confirm) => {
    setConfirm(next)
    setConfirmOpen(true)
  }
  const heading = useRef<HTMLHeadingElement>(null)
  const t = useT()
  /** Cronómetro de esta sesión: si había respuestas guardadas, el tiempo no
   * está completo y no se informa. */
  const pace = useRef(startPace(answeredCount(stored.answers) > 0))

  const scores = useMemo(
    () => imported ?? scoreSections(answers),
    [answers, imported],
  )
  const pending = imported ? [] : pendingSections(answers)
  const hasResult = scores.length > 0

  /* El foco va al título de cada pantalla: quien usa teclado o lector no se
     queda parado en un botón que ya no está. */
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [place])

  const persist = (
    next: Answers,
    nextReported = reported,
    nextScores?: TraitScore[],
  ) => {
    setAnswers(next)
    const ok = writeTest({
      answers: next,
      reported: nextReported,
      ...(nextScores ? { scores: nextScores } : {}),
    })
    setSaveState(ok ? 'saved' : 'error')
  }

  const choose = (id: string, value: Answer) => {
    pace.current = tickPace(pace.current, Date.now())
    /* Contestar a mano reemplaza lo importado: el resultado es el propio. */
    setImported(null)
    persist({ ...answers, [id]: value })
  }

  /** Importar es todo o nada: si el texto no se lee, no cambia ni el estado
   * ni lo guardado, solo se muestra el error. */
  const handleImport = (text: string): boolean => {
    const parsed = parseImportedResult(text)
    if (parsed === null) return false
    setImported(parsed)
    setReported(true)
    persist(answers, true, parsed)
    setPlace({ kind: 'result' })
    return true
  }

  const goHub = () => {
    setAttempted(false)
    setPlace({ kind: 'hub' })
  }

  const goResult = () => {
    setAttempted(false)
    setPlace({ kind: 'result' })
  }

  const openSection = (id: SectionId) => {
    setAttempted(false)
    if (sectionProgress(answers, id).state === 'complete') {
      setPlace({
        kind: 'section',
        id,
        page: SECTION_PAGE_COUNT - 1,
        done: true,
      })
      return
    }
    setPlace({
      kind: 'section',
      id,
      page: firstOpenSectionPage(answers, id),
      done: false,
    })
  }

  const resume = () => {
    const id = resumeSection(answers)
    if (id) openSection(id)
    else goResult()
  }

  const next = () => {
    if (place.kind !== 'section') return
    const missing = sectionPageItems(place.id, place.page).some(
      (entry) => answers[entry.id] === undefined,
    )
    if (missing) {
      setAttempted(true)
      return
    }
    setAttempted(false)
    if (place.page < SECTION_PAGE_COUNT - 1) {
      setPlace({ ...place, page: place.page + 1 })
      return
    }
    /* El aviso de "completado" sale una vez por tanda, cuando se cierra la
       última sección, y sin contenido: ni las respuestas ni los puntajes
       tienen camino hacia la API. */
    if (isComplete(answers) && !reported) {
      track(testDoneEvent(paceMinutes(pace.current) ?? undefined))
      setReported(true)
      persist(answers, true, imported ?? undefined)
    }
    setPlace({ ...place, done: true })
  }

  const previous = () => {
    if (place.kind !== 'section') return
    setAttempted(false)
    setPlace({ ...place, page: Math.max(0, place.page - 1) })
  }

  const redoSection = (id: SectionId) => {
    setConfirmOpen(false)
    setImported(null)
    persist(clearSection(answers, id))
    setAttempted(false)
    setPlace({ kind: 'section', id, page: 0, done: false })
  }

  const restart = () => {
    setConfirmOpen(false)
    setAttempted(false)
    setReported(false)
    setImported(null)
    setAnswers({})
    setSaveState('idle')
    pace.current = startPace(false)
    clearTest()
    setPlace({ kind: 'hub' })
  }

  const eraseAndLeave = () => {
    clearTest()
    setAnswers({})
    setImported(null)
    setReported(false)
    setConfirmOpen(false)
    onBack()
  }

  const confirmCopy = (() => {
    if (!confirm) return null
    if (confirm.kind === 'redo') {
      return {
        title: t('selftest.redo.title', {
          title: t(sectionOf(confirm.id).title),
        }),
        body: t('selftest.redo.body', { n: SECTION_ITEM_COUNT }),
        confirmLabel: t('selftest.redo.confirm'),
      }
    }
    if (confirm.kind === 'restart') {
      return {
        title: t('selftest.restart.title'),
        body: t('selftest.restart.body', { n: ITEM_COUNT }),
        confirmLabel: t('selftest.restart.confirm'),
      }
    }
    return {
      title: t('selftest.erase.title'),
      body: t('selftest.erase.body', { n: ITEM_COUNT }),
      confirmLabel: t('selftest.erase.confirm'),
    }
  })()

  const runConfirm = () => {
    if (!confirm) return
    if (confirm.kind === 'redo') redoSection(confirm.id)
    else if (confirm.kind === 'restart') restart()
    else eraseAndLeave()
  }

  return (
    <div className="mt-2 flex flex-col gap-4 md:gap-6">
      <div className="flex items-center gap-3">
        <button
          aria-label={t('page.back')}
          className="grid size-8 pointer-coarse:size-11 shrink-0 place-items-center rounded-full bg-surface text-muted shadow-[var(--shadow-hairline)] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          type="button"
          onClick={onBack}
        >
          <ArrowLeft aria-hidden className="size-4" />
        </button>
        <p className="text-xs font-medium text-muted">
          {t('selftest.entry.title')}
        </p>
      </div>

      <div className="md:grid md:grid-cols-[14.5rem_minmax(0,1fr)] md:items-start md:gap-10">
        <SectionNav
          answers={answers}
          hasResult={hasResult}
          place={place}
          onHub={goHub}
          onOpenSection={openSection}
          onResult={goResult}
        />

        <SectionTransition
          className="min-w-0 md:max-w-[45rem]"
          id={placeKey(place)}
        >
          {place.kind === 'hub' ? (
            <SectionHub
              answers={answers}
              hasResult={hasResult}
              headingRef={heading}
              imported={imported !== null}
              onImport={handleImport}
              onOpenSection={openSection}
              onRedoSection={(id) => ask({ kind: 'redo', id })}
              onRestart={() => ask({ kind: 'restart' })}
              onResume={resume}
              onSeeResult={goResult}
            />
          ) : place.kind === 'section' && !place.done ? (
            <SectionQuestions
              answers={answers}
              attempted={attempted}
              headingRef={heading}
              page={place.page}
              saveState={saveState}
              section={place.id}
              onChoose={choose}
              onLeave={goHub}
              onNext={next}
              onPrevious={previous}
            />
          ) : place.kind === 'section' ? (
            <SectionDone
              answers={answers}
              headingRef={heading}
              section={place.id}
              onHub={goHub}
              onOpenSection={openSection}
              onRedo={() => ask({ kind: 'redo', id: place.id })}
              onSeeResult={goResult}
            />
          ) : (
            <TestResult
              categories={categories}
              headingRef={heading}
              pending={pending}
              scores={scores}
              onExploreCategory={onExploreCategory}
              onHub={goHub}
              onOpenSection={openSection}
              onRestart={() => ask({ kind: 'restart' })}
              onStartErase={() => ask({ kind: 'erase' })}
            />
          )}
        </SectionTransition>
      </div>

      <ConfirmDialog
        confirmLabel={confirmCopy?.confirmLabel ?? ''}
        open={confirmOpen}
        title={confirmCopy?.title ?? ''}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={runConfirm}
      >
        {confirmCopy?.body}
      </ConfirmDialog>
    </div>
  )
}
