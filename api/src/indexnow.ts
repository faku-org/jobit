import { publicOrigin } from './pages/html.ts'
import type { Job } from './types.ts'

/**
 * IndexNow: avisar a Bing (y los buscadores que lo comparten) cuando una
 * oferta aparece, cambia o se retira, sin esperar a que vuelvan a rastrear.
 *
 * La clave es pública por diseño: el buscador la lee desde
 * `https://jobs.wefaber.net/<clave>.txt` (web/public) y la manda de vuelta en
 * el POST. Si en una instalación propia se quiere activar en otro dominio,
 * `INDEXNOW_ENABLED=1` la prende; con `0` se apaga. Sin la variable solo corre
 * en el dominio de producción.
 */
export const INDEXNOW_KEY = 'ca3a97e0a502451280e779e2dfc94ad6'
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'
export const INDEXNOW_LIMIT = 10_000

export function indexNowEnabled(): boolean {
  const flag = (process.env.INDEXNOW_ENABLED ?? '').trim()
  if (flag === '0') return false
  if (flag === '1') return true
  return publicOrigin() === 'https://jobs.wefaber.net'
}

export interface IndexNowPayload {
  host: string
  key: string
  keyLocation: string
  urlList: string[]
}

export function indexNowPayload(
  urls: string[],
  origin = publicOrigin(),
): IndexNowPayload {
  const base = origin.replace(/\/+$/, '')
  return {
    host: new URL(base).host,
    key: INDEXNOW_KEY,
    keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
    urlList: [...new Set(urls)].slice(0, INDEXNOW_LIMIT),
  }
}

export function jobUrl(id: string, origin = publicOrigin()): string {
  return `${origin.replace(/\/+$/, '')}/empleo/${encodeURIComponent(id)}`
}

/**
 * Las URLs de ofertas que cambiaron entre dos scrapeos: nuevas, modificadas o
 * retiradas. Compara el JSON entero de cada oferta; el worker normaliza los
 * campos antes de escribirlas, así que una oferta igual da el mismo JSON.
 */
export function changedJobUrls(
  previous: Job[],
  next: Job[],
  origin = publicOrigin(),
): string[] {
  const before = new Map(previous.map((job) => [job.id, job]))
  const after = new Map(next.map((job) => [job.id, job]))
  const changed = new Set<string>()

  for (const job of next) {
    const old = before.get(job.id)
    if (!old || JSON.stringify(old) !== JSON.stringify(job)) {
      changed.add(jobUrl(job.id, origin))
    }
  }
  for (const job of previous) {
    if (!after.has(job.id)) changed.add(jobUrl(job.id, origin))
  }
  return [...changed]
}

/** Manda el aviso. No lanza: si IndexNow falla, la ingesta o la publicación
 * igual terminaron; solo queda en el log. */
export async function submitIndexNow(
  urls: string[],
  fetcher: typeof fetch = fetch,
): Promise<boolean> {
  if (!indexNowEnabled()) return false
  const payload = indexNowPayload(urls)
  if (payload.urlList.length === 0) return false

  try {
    const response = await fetcher(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15_000),
    })
    if (!response.ok) {
      console.warn(
        `[jobit] IndexNow respondió ${response.status} (${payload.urlList.length} URLs)`,
      )
      return false
    }
    return true
  } catch (cause) {
    console.warn(`[jobit] no se pudo avisar a IndexNow: ${String(cause)}`)
    return false
  }
}

/** Dispara el aviso sin bloquear la respuesta HTTP. */
export function notifyIndexNow(urls: string[]): void {
  if (urls.length === 0 || !indexNowEnabled()) return
  void submitIndexNow(urls)
}
