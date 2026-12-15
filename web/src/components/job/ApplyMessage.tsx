import { type CSSProperties, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { type MessageKey } from '../../lib/i18n.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { usePillHeight } from '../../hooks/usePillHeight.ts'
import {
  appendSourceAnswers,
  type SourceAnswers,
  missingRequiredAnswers,
} from '../../lib/applyEmail.ts'
import {
  attachmentList,
  buildMailto,
  contactEmailSource,
  fillTemplate,
  findContactEmail,
  mailSubject,
  messageValues,
  sendHint,
  sendStatus,
  templateFor,
} from '../../lib/message.ts'
import type { MessageKind, Resume } from '../../lib/resume.ts'
import type { Job, SourceQuestion } from '../../lib/types.ts'
import { ComposeForm } from './ComposeForm.tsx'
import { MessagePreview } from './MessagePreview.tsx'
import { SendBar } from './SendBar.tsx'

interface ApplyMessageProps {
  job: Job
  resume: Resume
  onChangeResume: (resume: Resume) => void
  /** La persona salió a mandarlo: la ficha registra la postulación y le
   * pregunta al volver si la mandó. */
  onSend: () => void
}

type Panel = 'edit' | 'preview'

const PANELS: [Panel, MessageKey][] = [
  ['edit', 'message.panel.edit'],
  ['preview', 'message.panel.preview'],
]

const COPIED: MessageKey = 'message.copied'

/* Relleno que libera el final del contenido de la pastilla de enviar: suma su
   alto (`--apply-pill`, medido por `usePillHeight`), el borde inferior que la
   separa del fondo (0,75rem + safe-area abajo de `sm`, 1rem desde `sm`) y un
   respiro. Va en el contenido interno y no en quien scrollea —abajo del `lg`
   scrollea el contenedor y desde el `lg` cada sección— para que el último
   renglón siempre pase por encima de la pastilla. */
const pillPadding =
  'pb-[calc(var(--apply-pill,5rem)+1.5rem+env(safe-area-inset-bottom))] sm:pb-[calc(var(--apply-pill,5rem)+1.75rem)]'

/** Deja `kind` afuera de lo que se está escribiendo sin guardar. */
const without = (
  edits: Partial<Record<MessageKind, string>>,
  kind: MessageKind,
): Partial<Record<MessageKind, string>> => {
  const { [kind]: _done, ...rest } = edits
  return rest
}

const questionFieldClass =
  'w-full rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-brand focus:ring-4 focus:ring-brand/25 focus:outline-none'

interface SourceQuestionsProps {
  questions: readonly SourceQuestion[]
  answers: SourceAnswers
  /** Índices obligatorios sin responder, ya avisados (tras intentar enviar). */
  missing: ReadonlySet<number>
  missingSummary: string
  onAnswer: (index: number, next: string[]) => void
  /** El primer control de cada pregunta, para llevarle el foco al faltante. */
  registerRef: (index: number, element: HTMLInputElement | null) => void
}

/**
 * Las preguntas que la empresa pide en el aviso de origen, para responderlas
 * adentro del mensaje: quedan al final del cuerpo, en vivo. Radio para una
 * sola opción, casillas si la pregunta es múltiple; sin opciones, texto libre.
 */
function SourceQuestions({
  questions,
  answers,
  missing,
  missingSummary,
  onAnswer,
  registerRef,
}: SourceQuestionsProps) {
  const t = useT()
  const id = useId()
  const summaryId = `${id}-missing-summary`
  return (
    <section
      aria-label={t('message.questions.title')}
      className="space-y-3.5 rounded-3xl border border-sky/50 bg-mist px-4 py-3.5"
    >
      <div>
        <h3 className="text-sm font-semibold text-ink">
          {t('message.questions.title')}
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {t('message.questions.hint')}
        </p>
      </div>

      {questions.map((question, index) => {
        const chosen = answers[index] ?? []
        const isMissing = missing.has(index)
        const describedBy = isMissing ? summaryId : undefined
        return (
          <fieldset key={index} className="space-y-1.5">
            <legend
              className={`text-sm font-medium ${
                isMissing ? 'text-red-600 dark:text-red-400' : 'text-ink'
              }`}
            >
              {question.label}
              {question.required ? (
                <>
                  <span aria-hidden> *</span>
                  <span className="sr-only">
                    ({t('message.questions.required')})
                  </span>
                </>
              ) : null}
            </legend>

            {question.options.length === 0 ? (
              <input
                ref={(element) => registerRef(index, element)}
                aria-describedby={describedBy}
                aria-invalid={isMissing || undefined}
                className={`${questionFieldClass} ${isMissing ? 'border-red-600 dark:border-red-400' : ''}`}
                maxLength={200}
                type="text"
                value={chosen[0] ?? ''}
                onChange={(event) =>
                  onAnswer(
                    index,
                    event.target.value === '' ? [] : [event.target.value],
                  )
                }
              />
            ) : (
              <div className="flex flex-col gap-1.5">
                {question.options.map((option, optionIndex) => {
                  const checked = chosen.includes(option)
                  const type = question.multiple ? 'checkbox' : 'radio'
                  return (
                    <label
                      key={option}
                      className="flex items-center gap-2 text-sm text-ink"
                    >
                      <input
                        ref={
                          optionIndex === 0
                            ? (element) => registerRef(index, element)
                            : undefined
                        }
                        aria-describedby={describedBy}
                        aria-invalid={isMissing || undefined}
                        checked={checked}
                        className={`size-4 shrink-0 ${
                          isMissing
                            ? 'accent-red-600 dark:accent-red-400'
                            : 'accent-brand'
                        } focus:ring-4 focus:ring-brand/25 focus:outline-none`}
                        name={`${id}-question-${index}`}
                        type={type}
                        value={option}
                        onChange={() =>
                          onAnswer(
                            index,
                            question.multiple
                              ? checked
                                ? chosen.filter((value) => value !== option)
                                : [...chosen, option]
                              : [option],
                          )
                        }
                        onClick={(event) => {
                          /* En una radio, repetir el clic quita la respuesta. */
                          if (!question.multiple && checked) {
                            event.preventDefault()
                            onAnswer(index, [])
                          }
                        }}
                      />
                      <span className="min-w-0 break-words">{option}</span>
                    </label>
                  )
                })}
              </div>
            )}
          </fieldset>
        )
      })}

      {missing.size > 0 ? (
        <p
          className="text-xs font-medium text-red-600 dark:text-red-400"
          id={summaryId}
          role="status"
        >
          {missingSummary}
        </p>
      ) : null}
    </section>
  )
}

/**
 * La página de armar el mensaje de postulación: a la izquierda lo que se edita
 * (variante, nombre, adjuntos, plantilla) y a la derecha cómo queda el mensaje
 * completo. En el teléfono son dos paneles que se alternan. Las acciones van en
 * un pill que flota abajo. Todo vive en este navegador: nada llega a la API.
 */
export function ApplyMessage({
  job,
  resume,
  onChangeResume,
  onSend,
}: ApplyMessageProps) {
  const locale = useLocale()
  const t = useT()
  const copied = t(COPIED)
  const nameRef = useRef<HTMLInputElement>(null)
  const [pillRef, pillHeight] = usePillHeight()
  const [kind, setKind] = useState<MessageKind>('formal')
  const [panel, setPanel] = useState<Panel>('edit')
  /* Lo que se está escribiendo y todavía no se guardó, por variante: cambiar
     de pestaña no lo pierde. */
  const [edits, setEdits] = useState<Partial<Record<MessageKind, string>>>({})
  const [note, setNote] = useState('')
  /** El nombre se marca como faltante al salir del campo o al querer mandar. */
  const [nameTouched, setNameTouched] = useState(false)
  /* Respuestas a las preguntas de la empresa: sólo viven acá, sin guardar. */
  const [answers, setAnswers] = useState<SourceAnswers>({})
  /** Las obligatorias sin responder se marcan al intentar mandar. */
  const [answersAttempted, setAnswersAttempted] = useState(false)
  const questionRefs = useRef<Array<HTMLInputElement | null>>([])

  const saved = templateFor(resume, kind)
  const template = edits[kind] ?? saved

  const questions = job.source_questions ?? []
  const missingAnswers = missingRequiredAnswers(questions, answers)
  const showMissing = answersAttempted && missingAnswers.length > 0
  const missingSummary =
    missingAnswers.length === 1
      ? t('message.questions.missingOne')
      : t('message.questions.missingMany', { count: missingAnswers.length })

  /* El bloque de respuestas va aparte de la plantilla: se recompone en cada
     render sin duplicarse y la plantilla sigue editable como siempre. */
  const message = appendSourceAnswers(
    fillTemplate(template, messageValues(job, resume)),
    questions,
    answers,
    `${t('message.questions.title')}:`,
  )
  const email = findContactEmail(job)
  const emailSource = contactEmailSource(job)
  const toSource =
    email === null || emailSource?.fromContactEmail !== true
      ? null
      : emailSource.kind === 'offer'
        ? t('message.fromOffer')
        : emailSource.kind === 'site' && emailSource.detail !== null
          ? t('message.fromSiteDomain', { detail: emailSource.detail })
          : emailSource.kind === 'site'
            ? t('message.fromSite')
            : t('message.fromCompany')
  const mailto =
    email === null
      ? null
      : buildMailto(email, mailSubject(job, resume.name), message)
  const ready = resume.name.trim() !== ''

  const keepEdit = () => {
    const next = { ...resume.messages }
    if (template.trim() === '') delete next[kind]
    else next[kind] = template
    onChangeResume({ ...resume, messages: next })
    setEdits((current) => without(current, kind))
    setNote(t('message.savedHere'))
  }

  const restore = () => {
    const { [kind]: _gone, ...next } = resume.messages
    onChangeResume({ ...resume, messages: next })
    setEdits((current) => without(current, kind))
    setNote('')
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message)
      setNote(copied)
    } catch {
      setNote(t('message.copyFailed'))
    }
  }

  /* Un botón que no se puede apretar no dice qué falta: se aprieta igual y lleva
     el foco al campo. En el teléfono primero hay que volver al panel de edición. */
  const askForName = () => {
    setNameTouched(true)
    flushSync(() => setPanel('edit'))
    nameRef.current?.focus()
  }

  const askForAnswers = () => {
    setAnswersAttempted(true)
    flushSync(() => setPanel('edit'))
    const first = missingRequiredAnswers(questions, answers)[0]
    if (first !== undefined) questionRefs.current[first]?.focus()
  }

  return (
    <div
      className="relative flex min-h-0 flex-1 flex-col"
      style={{ '--apply-pill': `${pillHeight}px` } as CSSProperties}
    >
      <div
        aria-label={t('message.panels')}
        className="flex gap-1.5 border-b border-sky/40 px-4 py-2 lg:hidden"
        role="group"
      >
        {PANELS.map(([value, label]) => (
          <button
            key={value}
            aria-pressed={panel === value}
            className={`flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              panel === value
                ? 'bg-panel text-onpanel'
                : 'bg-mist text-soft hover:text-ink'
            }`}
            type="button"
            onClick={() => setPanel(value)}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-2 lg:overflow-hidden">
        <section
          aria-label={t('message.section.edit')}
          className={`${panel === 'edit' ? 'block' : 'hidden'} no-scrollbar px-4 pt-4 lg:block lg:overflow-y-auto lg:overscroll-contain lg:px-5 lg:pt-5`}
        >
          <div className={`space-y-4 ${pillPadding}`}>
            {questions.length > 0 ? (
              <SourceQuestions
                answers={answers}
                missing={showMissing ? new Set(missingAnswers) : new Set()}
                missingSummary={missingSummary}
                questions={questions}
                registerRef={(index, element) => {
                  questionRefs.current[index] = element
                }}
                onAnswer={(index, next) => {
                  setAnswers((current) => ({ ...current, [index]: next }))
                  setNote('')
                }}
              />
            ) : null}
            <ComposeForm
              customized={resume.messages[kind] !== undefined}
              dirty={template !== saved}
              kind={kind}
              missingName={nameTouched && !ready}
              nameRef={nameRef}
              resume={resume}
              template={template}
              onChangeResume={onChangeResume}
              onKeep={keepEdit}
              onKind={(next) => {
                setKind(next)
                setNote('')
              }}
              onNameTouched={() => setNameTouched(true)}
              onRestore={restore}
              onTemplate={(text) => {
                setEdits((current) => ({ ...current, [kind]: text }))
                setNote('')
              }}
            />
          </div>
        </section>

        <section
          aria-label={t('message.section.preview')}
          className={`${panel === 'preview' ? 'block' : 'hidden'} no-scrollbar px-4 pt-4 lg:block lg:overflow-y-auto lg:overscroll-contain lg:px-5 lg:pt-5`}
        >
          <div className={pillPadding}>
            <MessagePreview
              attachments={attachmentList(resume.attachments)}
              body={message}
              subject={mailSubject(job, resume.name)}
              to={email}
              toSource={toSource}
            >
              {sendHint(email, mailto, locale)}
            </MessagePreview>
          </div>
        </section>
      </div>

      <SendBar
        copied={note === copied}
        email={email}
        job={job}
        mailto={mailto}
        missingAnswers={missingAnswers.length}
        pillRef={pillRef}
        ready={ready}
        status={
          showMissing && ready && note === ''
            ? missingSummary
            : sendStatus(note, ready, email, mailto, locale)
        }
        onAskAnswers={askForAnswers}
        onAskName={askForName}
        onCopy={() => void copy()}
        onSend={onSend}
      />
    </div>
  )
}
