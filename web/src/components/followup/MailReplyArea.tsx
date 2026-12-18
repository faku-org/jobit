import { Mail, Trash2 } from '../../lib/icons.tsx'
import { useId, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { type MailReplyKind, type MailReplyRecord } from '../../lib/followup.ts'
import { formatDay } from '../../lib/format.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import {
  analyzeMailReply,
  type MailReplyAnalysis,
} from '../../lib/mailReply.ts'
import { fieldClass } from '../../lib/styles.ts'
import { ConfirmDelete } from './ConfirmDelete.tsx'

interface MailReplyAreaProps {
  replies: MailReplyRecord[]
  /** La postulación la pone el panel: esta área vive dentro de una. */
  onSave: (draft: {
    kind: MailReplyKind
    summary: string
    suggestedDate: string | null
    suggestedTime: string | null
  }) => void
  onRemove: (id: string) => void
  /** Crea la entrevista con la fecha sugerida; la hora va si el texto la traía. */
  onCreateInterview: (date: string, time: string | null) => void
  /** Deja el resumen como nota de la postulación. */
  onNoteOnApplication: (summary: string) => void
}

const primaryClass =
  'rounded-xl bg-panel px-3.5 py-2 text-sm font-medium text-onpanel transition-colors hover:bg-brand focus:ring-4 focus:ring-brand/25 '

const secondaryClass =
  'inline-flex items-center gap-1.5 rounded-xl border border-sky px-3 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist'

const quietClass =
  'rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-mist hover:text-ink'

const rowButtonClass =
  'inline-flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink'

const KIND_KEY: Record<MailReplyKind, MessageKey> = {
  rejection: 'followup.mail.kind.rejection',
  interview: 'followup.mail.kind.interview',
  other: 'followup.mail.kind.other',
}

const whenText = (date: string | null, time: string | null): string =>
  [date ?? '', time ?? ''].filter(Boolean).join(' · ')

function ReplyRow({
  reply,
  onRemove,
  onCreateInterview,
  onNoteOnApplication,
}: {
  reply: MailReplyRecord
  onRemove: (id: string) => void
  onCreateInterview: MailReplyAreaProps['onCreateInterview']
  onNoteOnApplication: MailReplyAreaProps['onNoteOnApplication']
}) {
  const t = useT()
  const [asking, setAsking] = useState(false)
  const when = whenText(reply.suggestedDate, reply.suggestedTime)

  return (
    <li className="py-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
            <Mail aria-hidden className="size-4 shrink-0 text-brand" />
            {t(KIND_KEY[reply.kind])}
          </p>
          <p className="text-sm leading-relaxed [overflow-wrap:anywhere] text-soft">
            {reply.summary}
          </p>
          {when ? (
            <p className="text-xs text-muted">
              {t('followup.mail.suggested', { when })}
            </p>
          ) : null}
          <p className="text-caption text-faint tabular-nums">
            {formatDay(reply.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            aria-label={t('followup.mail.delete')}
            aria-expanded={asking}
            className={rowButtonClass}
            type="button"
            onClick={() => setAsking((current) => !current)}
          >
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>

      {reply.kind === 'interview' && reply.suggestedDate ? (
        <div className="mt-2">
          <button
            className={secondaryClass}
            type="button"
            onClick={() =>
              onCreateInterview(
                reply.suggestedDate as string,
                reply.suggestedTime,
              )
            }
          >
            {t('followup.mail.createInterview')}
          </button>
        </div>
      ) : null}
      {reply.kind === 'rejection' ? (
        <div className="mt-2">
          <button
            className={secondaryClass}
            type="button"
            onClick={() => onNoteOnApplication(reply.summary)}
          >
            {t('followup.mail.noteOnApplication')}
          </button>
        </div>
      ) : null}

      {asking ? (
        <ConfirmDelete
          question={t('followup.mail.deleteQuestion')}
          onCancel={() => setAsking(false)}
          onConfirm={() => onRemove(reply.id)}
        />
      ) : null}
    </li>
  )
}

/**
 * Pegar una respuesta y dejarla anotada en la postulación. El análisis es
 * local (palabras clave, sin red ni IA generativa) y el resumen se edita
 * antes de guardar; el texto pegado no se guarda.
 */
export function MailReplyArea({
  replies,
  onSave,
  onRemove,
  onCreateInterview,
  onNoteOnApplication,
}: MailReplyAreaProps) {
  const t = useT()
  const base = useId()
  const [paste, setPaste] = useState('')
  const [analysis, setAnalysis] = useState<MailReplyAnalysis | null>(null)
  const [summary, setSummary] = useState('')
  const [summaryMissing, setSummaryMissing] = useState(false)
  const summaryRef = useRef<HTMLTextAreaElement>(null)

  const analyze = () => {
    const result = analyzeMailReply(paste)
    setAnalysis(result)
    setSummary(result.summary)
    setSummaryMissing(false)
  }

  const save = () => {
    if (!analysis) return
    if (summary.trim() === '') {
      setSummaryMissing(true)
      summaryRef.current?.focus()
      return
    }
    onSave({
      kind: analysis.kind,
      summary,
      suggestedDate: analysis.suggestedDate,
      suggestedTime: analysis.suggestedTime,
    })
    setPaste('')
    setAnalysis(null)
    setSummary('')
    setSummaryMissing(false)
  }

  const when = analysis
    ? whenText(analysis.suggestedDate, analysis.suggestedTime)
    : ''

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium text-ink">
          {t('followup.mail.title')}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          {t('followup.mail.hint')}
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          analyze()
        }}
      >
        <label
          className="block text-xs font-medium text-soft"
          htmlFor={`${base}-paste`}
        >
          {t('followup.mail.pasteLabel')}
        </label>
        <textarea
          className={`${fieldClass} mt-1 min-h-24 resize-y px-3 py-2`}
          id={`${base}-paste`}
          maxLength={20000}
          rows={5}
          value={paste}
          onChange={(event) => setPaste(event.target.value)}
        />
        <div className="mt-2">
          <button className={primaryClass} type="submit">
            {t('followup.mail.analyze')}
          </button>
        </div>
      </form>

      {analysis ? (
        <div className="space-y-3 rounded-xl border border-line px-3.5 py-3">
          <p className="text-sm font-medium text-ink">
            {t(KIND_KEY[analysis.kind])}
          </p>
          {when ? (
            <p className="text-xs text-muted">
              {t('followup.mail.suggested', { when })}
            </p>
          ) : null}
          <div>
            <label
              className="block text-xs font-medium text-soft"
              htmlFor={`${base}-summary`}
            >
              {t('followup.mail.summaryLabel')}
            </label>
            <textarea
              ref={summaryRef}
              aria-describedby={
                summaryMissing ? `${base}-summary-error` : undefined
              }
              aria-invalid={summaryMissing ? true : undefined}
              className={`${fieldClass} mt-1 min-h-16 resize-y px-3 py-2`}
              id={`${base}-summary`}
              rows={3}
              value={summary}
              onChange={(event) => {
                setSummary(event.target.value)
                if (event.target.value.trim() !== '') setSummaryMissing(false)
              }}
            />
            {summaryMissing ? (
              <p
                className="mt-1 text-xs text-danger"
                id={`${base}-summary-error`}
              >
                {t('followup.mail.summaryMissing')}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            <button className={primaryClass} type="button" onClick={save}>
              {t('followup.mail.save')}
            </button>
            {analysis.kind === 'interview' && analysis.suggestedDate ? (
              <button
                className={secondaryClass}
                type="button"
                onClick={() =>
                  onCreateInterview(
                    analysis.suggestedDate as string,
                    analysis.suggestedTime,
                  )
                }
              >
                {t('followup.mail.createInterview')}
              </button>
            ) : null}
            {analysis.kind === 'rejection' ? (
              <button
                className={secondaryClass}
                type="button"
                onClick={() => onNoteOnApplication(summary)}
              >
                {t('followup.mail.noteOnApplication')}
              </button>
            ) : null}
            <button
              className={quietClass}
              type="button"
              onClick={() => {
                setAnalysis(null)
                setSummary('')
                setSummaryMissing(false)
              }}
            >
              {t('confirm.cancel')}
            </button>
          </div>
        </div>
      ) : null}

      {replies.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sky px-4 py-5 text-center text-xs text-muted">
          {t('followup.mail.empty')}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {replies.map((reply) => (
            <ReplyRow
              key={reply.id}
              reply={reply}
              onCreateInterview={onCreateInterview}
              onNoteOnApplication={onNoteOnApplication}
              onRemove={onRemove}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
