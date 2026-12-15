import type { MessageKey } from '../lib/i18n.ts'
import type { AdminFeedback, FeedbackStatus } from './api.ts'

export const KIND_LABEL: Record<AdminFeedback['kind'], MessageKey> = {
  bug: 'admin.feedback.kind.bug',
  idea: 'admin.feedback.kind.idea',
  other: 'admin.feedback.kind.other',
  report: 'admin.feedback.kind.report',
}

/** Pastilla de tipo con tokens de la casa y peso medio, sin colores ad hoc. */
export const kindBadgeClass = (kind: AdminFeedback['kind']): string =>
  `inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap ${
    kind === 'bug' ? 'bg-danger/10 text-danger' : 'bg-wash text-muted'
  }`

export const STATUS_LABEL: Record<FeedbackStatus, MessageKey> = {
  open: 'admin.feedback.status.open',
  in_progress: 'admin.feedback.status.in_progress',
  resolved: 'admin.feedback.status.resolved',
  dismissed: 'admin.feedback.status.dismissed',
}

/** Pastilla de estado con tokens de la casa, una por columna del tablero. */
export const statusBadgeClass = (status: FeedbackStatus): string => {
  const base =
    'inline-flex items-center rounded-full px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap'
  if (status === 'open') return `${base} bg-brand/10 text-link`
  if (status === 'in_progress') return `${base} bg-sky/30 text-ink`
  if (status === 'resolved') return `${base} bg-mist text-link`
  return `${base} bg-danger/10 text-danger`
}

/** Estado de la cuenta en el detalle: legible y señalizado, nunca el crudo. */
export const userStatusLabel = (
  status: string,
): { key: MessageKey; className: string } =>
  status === 'active'
    ? {
        key: 'admin.feedback.userStatus.active',
        className: 'bg-mist text-link',
      }
    : status === 'suspended'
      ? {
          key: 'admin.feedback.userStatus.suspended',
          className: 'bg-danger/10 text-danger',
        }
      : {
          key: 'admin.feedback.userStatus.unknown',
          className: 'bg-wash text-muted',
        }

export const isFeedbackEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

/** Solo `http(s)` es enlazable; cualquier otra cosa queda como texto. */
export const safeHttpUrl = (value: string): string | null => {
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      ? trimmed
      : null
  } catch {
    return null
  }
}

const parsedWhen = (iso: string): Date | null => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? null : date
}

export const formatFeedbackWhen = (iso: string): string => {
  const date = parsedWhen(iso)
  return date
    ? date.toLocaleString('es-UY', { dateStyle: 'short', timeStyle: 'short' })
    : iso
}

export const formatFeedbackDate = (iso: string): string => {
  const date = parsedWhen(iso)
  return date ? date.toLocaleDateString('es-UY', { dateStyle: 'medium' }) : iso
}
