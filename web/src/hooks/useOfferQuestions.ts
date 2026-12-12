import { useEffect, useState } from 'react'
import { fetchOfferQuestions } from '../lib/postulaciones.ts'
import type { Question } from '../lib/questions.ts'
import type { Job } from '../lib/types.ts'

/** Solo las ofertas de JobIt tienen preguntas: las de otras fuentes no se piden. */
const OWN_SOURCE = 'jobit'

/** Las preguntas de la oferta abierta; vacío si no tiene o todavía no llegaron. */
export function useOfferQuestions(job: Job): Question[] {
  const [loaded, setLoaded] = useState<{ id: string; list: Question[] }>({
    id: '',
    list: [],
  })

  useEffect(() => {
    if (job.source !== OWN_SOURCE) return
    const controller = new AbortController()
    fetchOfferQuestions(job.id, controller.signal)
      .then((list) => setLoaded({ id: job.id, list }))
      .catch(() => {
        /* Sin API o cortado: la ficha sigue sin la sección. */
      })
    return () => controller.abort()
  }, [job.id, job.source])

  return loaded.id === job.id ? loaded.list : []
}
