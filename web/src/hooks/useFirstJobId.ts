import { useEffect, useState } from 'react'
import { SAMPLE_JOB_ID } from '../lib/directLinks.ts'

/** La respuesta de `/api/jobs?limit=1` trae la primera oferta actual; si no
 * hay nada válido se usa el id de ejemplo. */
export function firstJobId(body: unknown): string | null {
  const jobs = (body as { jobs?: unknown } | null)?.jobs
  if (!Array.isArray(jobs)) return null
  const id = (jobs[0] as { id?: unknown } | undefined)?.id
  return typeof id === 'string' && id !== '' ? id : null
}

/** Primer id real de oferta para la herramienta de desarrollo; si la API no
 * responde o no hay ofertas, queda el id de ejemplo. */
export function useFirstJobId(): string {
  const [jobId, setJobId] = useState(SAMPLE_JOB_ID)

  useEffect(() => {
    let alive = true
    fetch('/api/jobs?limit=1')
      .then((response) => (response.ok ? response.json() : null))
      .then((body: unknown) => {
        const id = firstJobId(body)
        if (alive && id) setJobId(id)
      })
      .catch(() => {
        /* Sin API o sin ofertas: queda el id de ejemplo. */
      })
    return () => {
      alive = false
    }
  }, [])

  return jobId
}
