import type { MessageKey } from '../lib/i18n.ts'
import type { AdminFeedback } from './api.ts'

export const KIND_LABEL: Record<AdminFeedback['kind'], MessageKey> = {
  bug: 'admin.feedback.kind.bug',
  idea: 'admin.feedback.kind.idea',
  other: 'admin.feedback.kind.other',
  report: 'admin.feedback.kind.report',
}

/** Pastilla de tipo con tokens de la casa y peso medio, sin colores ad hoc. */
export const kindBadgeClass = (kind: AdminFeedback['kind']): string =>
  `rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
    kind === 'bug' ? 'bg-danger/10 text-danger' : 'bg-wash text-muted'
  }`

/** Pastilla de estado: resuelto en `mist`/`link`, abierto en `wash`/`soft`. */
export const statusBadgeClass = (open: boolean): string =>
  `rounded-full px-2 py-0.5 text-[0.6875rem] font-medium ${
    open ? 'bg-wash text-soft' : 'bg-mist text-link'
  }`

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
