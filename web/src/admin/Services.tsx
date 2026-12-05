import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import {
  type Decision,
  type QueueItem,
  type ReviewStatus,
  decideReview,
  decideService,
  listServiceQueue,
} from './api.ts'
import { ServiceRow } from './ServiceRow.tsx'

interface Props {
  onFail: (cause: unknown) => void
}

/**
 * La cola de moderación. Llega ordenada de la API: primero lo denunciado,
 * después lo que el filtro puso más arriba. Acá no se reordena nada, para que
 * lo que se ve sea lo que el filtro dijo.
 */
export function Services({ onFail }: Props) {
  const t = useT()
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [counts, setCounts] = useState({
    pending: 0,
    reported: 0,
    reported_reviews: 0,
  })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(
    () =>
      listServiceQueue()
        .then((data) => {
          setQueue(data.queue)
          setCounts(data.counts)
        })
        .catch(onFail)
        .finally(() => setLoading(false)),
    [onFail],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const decide = (id: string, decision: Decision) => {
    setBusyId(id)
    decideService(id, decision)
      .then(refresh)
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  /** La fila que se bloquea es la del servicio: la calificación se decide
   * adentro y el resto de la tarjeta tiene que esperar igual. */
  const decideFlagged = (
    serviceId: string,
    reviewId: string,
    status: ReviewStatus,
  ) => {
    setBusyId(serviceId)
    decideReview(reviewId, status)
      .then(refresh)
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  return (
    <>
      <p className="text-xs text-muted">
        {counts.pending === 1
          ? t('admin.services.waitingOne')
          : t('admin.services.waiting', { n: counts.pending })}
        {counts.reported > 0
          ? ` · ${t('admin.services.reported', { n: counts.reported })}`
          : ''}
        {counts.reported_reviews > 0
          ? ` · ${
              counts.reported_reviews === 1
                ? t('admin.services.flaggedOne')
                : t('admin.services.flagged', { n: counts.reported_reviews })
            }`
          : ''}
      </p>

      {loading ? (
        <p className="mt-6 text-xs text-muted">{t('panel.loading')}</p>
      ) : queue.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {t('admin.services.empty')}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {queue.map((item) => (
            <ServiceRow
              key={item.service.id}
              busy={busyId === item.service.id}
              item={item}
              onDecide={(decision) => decide(item.service.id, decision)}
              onDecideReview={(reviewId, status) =>
                decideFlagged(item.service.id, reviewId, status)
              }
            />
          ))}
        </ul>
      )}
    </>
  )
}
