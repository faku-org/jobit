import type { AdminFeedback } from './api.ts'

/** Un grupo de feedback: el mismo comentario y la misma página, una o más veces. */
export interface FeedbackGroup {
  key: string
  /** Del más nuevo al más viejo. */
  items: AdminFeedback[]
  latest: AdminFeedback
  count: number
  /** Abierto si alguno de los reportes del grupo sigue abierto. */
  open: boolean
}

/** Clave de agrupación: mensaje y página, sin distinguir mayúsculas ni espacios. */
export const feedbackGroupKey = (
  item: Pick<AdminFeedback, 'message' | 'url'>,
): string =>
  `${item.message.trim().replace(/\s+/g, ' ').toLowerCase()}\u0000${item.url.trim().toLowerCase()}`

/**
 * Junta el feedback repetido para que el panel no muestre la misma tarjeta
 * varias veces. Los grupos salen ordenados por el reporte más reciente.
 */
export function groupFeedback(
  items: readonly AdminFeedback[],
): FeedbackGroup[] {
  const groups = new Map<string, AdminFeedback[]>()
  for (const item of items) {
    const key = feedbackGroupKey(item)
    const group = groups.get(key)
    if (group) group.push(item)
    else groups.set(key, [item])
  }

  return [...groups.entries()]
    .map(([key, entries]) => {
      const sorted = [...entries].sort(
        (a, b) =>
          b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id),
      )
      const latest = sorted[0] as AdminFeedback
      return {
        key,
        items: sorted,
        latest,
        count: sorted.length,
        open: sorted.some((entry) => entry.status === 'open'),
      }
    })
    .sort(
      (a, b) =>
        b.latest.created_at.localeCompare(a.latest.created_at) ||
        b.latest.id.localeCompare(a.latest.id),
    )
}
