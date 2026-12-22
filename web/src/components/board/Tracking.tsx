import {
  ArrowUpRight,
  ClipboardList,
  GraduationCap,
  Loader2,
  Maximize2,
  NotebookPen,
  Trash2,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { useState } from 'react'
import type { FollowUp } from '../../hooks/useFollowUp.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { interviewsFor, notesFor, repliesFor } from '../../lib/followup.ts'
import type { Privacy } from '../../lib/privacy.ts'
import { APPLICATION_STATUS_KEY, formatDay } from '../../lib/format.ts'
import { fadeUpTransition, stagger } from '../../lib/motion.ts'
import type { Application, ApplicationStatus } from '../../lib/types.ts'
import { ConfirmDelete } from '../followup/ConfirmDelete.tsx'
import { FollowUpPanel } from '../followup/FollowUpPanel.tsx'

const pillClass =
  'inline-flex items-center gap-1.5 rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-sky/40 hover:text-ink'

interface TrackingProps {
  applications: Application[]
  /** The entry whose offer is being fetched, so the row can say so. */
  openingId: string | null
  /** Offers that are no longer published, so the row stops offering to open. */
  goneIds: Set<string>
  onOpen: (application: Application) => void
  /** Abre el contenido de práctica del rubro de esa postulación. */
  onPractice: (application: Application) => void
  /** Notas y entrevistas: solo del navegador, no viajan con la cuenta. */
  followUp: FollowUp
  /** Qué puede salir del navegador (p. ej. conectar un calendario). */
  privacy: Privacy
  onSetStatus: (id: string, status: ApplicationStatus) => void
  onRemove: (id: string) => void
}

const STATUSES: ApplicationStatus[] = ['applied', 'interview', 'closed']

function StatusPicker({
  status,
  onSetStatus,
}: {
  status: ApplicationStatus
  onSetStatus: (status: ApplicationStatus) => void
}) {
  const t = useT()

  return (
    <div className="flex gap-1">
      {STATUSES.map((option) => (
        <button
          key={option}
          aria-pressed={status === option}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            status === option
              ? 'bg-panel text-onpanel'
              : 'bg-mist text-muted hover:bg-sky/40 hover:text-ink'
          }`}
          type="button"
          onClick={() => onSetStatus(option)}
        >
          {t(APPLICATION_STATUS_KEY[option])}
        </button>
      ))}
    </div>
  )
}

/**
 * The offers the person confirmed they applied to, grouped by how each one is
 * going. This is the list after the decision; "Guardadas" is the one before it.
 *
 * Everything shown is the snapshot taken at the moment of applying, so the list
 * survives the offer leaving the board. The full offer is fetched on demand
 * when a row is opened, and rows whose offer is gone say so instead.
 */
export function Tracking({
  applications,
  openingId,
  goneIds,
  onOpen,
  onPractice,
  followUp,
  privacy,
  onSetStatus,
  onRemove,
}: TrackingProps) {
  /** Una postulación abierta a la vez: el seguimiento no es una pared de
   * formularios. */
  const locale = useLocale()
  const t = useT()
  const [openId, setOpenId] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const countFor = (id: string) =>
    notesFor(followUp.state, id).length +
    interviewsFor(followUp.state, id).length +
    repliesFor(followUp.state, id).length

  if (applications.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sky bg-surface/60 px-6 py-16 text-center">
        <ClipboardList aria-hidden className="mx-auto size-7 text-brand" />
        <p className="mt-4 text-lead font-medium text-ink">
          {t('tracking.empty.title')}
        </p>
        <p className="mt-1 text-sm text-muted">{t('tracking.empty.hint')}</p>
        <p className="mx-auto mt-4 max-w-sm text-xs leading-relaxed text-muted">
          <strong className="font-medium text-soft">
            {t('tracking.empty.savedStrong')}
          </strong>
          {t('tracking.empty.savedRest')}
          <strong className="font-medium text-soft">
            {t('tracking.empty.trackingStrong')}
          </strong>
          {t('tracking.empty.trackingRest')}
        </p>
      </div>
    )
  }

  const groups = STATUSES.map((status) => ({
    status,
    entries: applications.filter((entry) => entry.status === status),
  })).filter((group) => group.entries.length > 0)

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <section key={group.status}>
          <h2 className="mb-3 flex items-baseline gap-2 px-1">
            <span className="text-sm font-semibold tracking-tight text-ink">
              {t(APPLICATION_STATUS_KEY[group.status])}
            </span>
            <span className="text-xs text-muted tabular-nums">
              {group.entries.length}
            </span>
          </h2>

          <div className="space-y-3">
            <AnimatePresence initial={false} mode="popLayout">
              {group.entries.map((entry, index) => (
                <m.article
                  key={entry.id}
                  layout
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-sky/50 bg-surface p-5"
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  initial={{ opacity: 0, y: 16 }}
                  transition={{
                    ...fadeUpTransition,
                    delay: stagger(index),
                    layout: fadeUpTransition,
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-lead leading-snug font-medium text-ink">
                        {goneIds.has(entry.id) ? (
                          entry.title
                        ) : (
                          <button
                            className="text-left transition-colors hover:text-brand"
                            type="button"
                            onClick={() => onOpen(entry)}
                          >
                            {entry.title}
                          </button>
                        )}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-muted">
                        {[entry.company, entry.categoryLabel]
                          .filter(Boolean)
                          .join(' · ')}
                        {entry.appliedAt
                          ? ` · ${t('tracking.appliedOn', {
                              date: formatDay(entry.appliedAt, locale),
                            })}`
                          : ''}
                      </p>
                      {goneIds.has(entry.id) ? (
                        <p className="mt-1 text-caption text-faint">
                          {t('tracking.gone')}
                        </p>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 gap-1">
                      {goneIds.has(entry.id) ? null : (
                        <button
                          aria-label={t('tracking.open')}
                          className="inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink"
                          disabled={openingId === entry.id}
                          type="button"
                          onClick={() => onOpen(entry)}
                        >
                          {openingId === entry.id ? (
                            <Loader2
                              aria-hidden
                              className="size-4 animate-spin"
                            />
                          ) : (
                            <Maximize2 aria-hidden className="size-4" />
                          )}
                        </button>
                      )}
                      {entry.applyUrl ? (
                        <a
                          aria-label={t('tracking.apply')}
                          className="inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-lg text-muted transition-colors hover:bg-mist hover:text-ink"
                          href={entry.applyUrl}
                          rel="noreferrer noopener"
                          target="_blank"
                        >
                          <ArrowUpRight aria-hidden className="size-4" />
                        </a>
                      ) : null}
                      <button
                        aria-label={t('tracking.remove')}
                        className="inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-lg text-faint transition-colors hover:bg-mist hover:text-ink"
                        type="button"
                        onClick={() =>
                          countFor(entry.id) > 0
                            ? setRemovingId(entry.id)
                            : onRemove(entry.id)
                        }
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </button>
                    </div>
                  </div>

                  {removingId === entry.id ? (
                    <ConfirmDelete
                      question={t('tracking.confirm', {
                        n: countFor(entry.id),
                      })}
                      onCancel={() => setRemovingId(null)}
                      onConfirm={() => {
                        setRemovingId(null)
                        onRemove(entry.id)
                      }}
                    />
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <StatusPicker
                      status={entry.status}
                      onSetStatus={(status) => onSetStatus(entry.id, status)}
                    />
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        aria-controls={`followup-${entry.id}`}
                        aria-expanded={openId === entry.id}
                        className={`${pillClass} ${
                          openId === entry.id ? 'bg-sky/40 text-ink' : ''
                        }`}
                        type="button"
                        onClick={() =>
                          setOpenId((current) =>
                            current === entry.id ? null : entry.id,
                          )
                        }
                      >
                        <NotebookPen aria-hidden className="size-3.5" />
                        {t('tracking.notes')}
                        {countFor(entry.id) > 0 ? (
                          <span className="tabular-nums">
                            {countFor(entry.id)}
                          </span>
                        ) : null}
                      </button>
                      <button
                        className={pillClass}
                        type="button"
                        onClick={() => onPractice(entry)}
                      >
                        <GraduationCap aria-hidden className="size-3.5" />
                        {t('tracking.practice')}
                      </button>
                    </div>
                  </div>

                  {openId === entry.id ? (
                    <FollowUpPanel
                      application={entry}
                      followUp={followUp}
                      id={`followup-${entry.id}`}
                      privacy={privacy}
                    />
                  ) : null}
                </m.article>
              ))}
            </AnimatePresence>
          </div>
        </section>
      ))}
    </div>
  )
}
