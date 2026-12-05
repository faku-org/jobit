import { Unauthorized } from './api.ts'

/**
 * Cliente de las herramientas de IA de la empresa (/api/empresas/ai). Vive
 * aparte de api.ts: es un bloque propio y no depende de que ese archivo cambie.
 */
export interface AiTool {
  available: boolean
  provider: string | null
  model: string | null
  /** La empresa usa su propia clave y no la de JobIt. */
  byok: boolean
}

export interface AiStatus {
  plan: { active: boolean; until: string }
  text: AiTool
  voice: AiTool
  keys: { text: boolean; voice: boolean }
  limits: Record<string, number>
}

export interface DraftFields {
  title: string
  category?: string
  department?: string
  city?: string
  level?: string
  remote?: string
  job_type?: string
  no_experience?: boolean
  notes?: string
}

export interface Draft {
  text: string
  model: string
  provider: string
  truncated: boolean
  cached: boolean
}

export interface SuggestionSource {
  id: string
  title: string
  company: string | null
}

export interface Suggestion extends Draft {
  sources: SuggestionSource[]
  mode: 'semantic' | 'lexical'
  empty: boolean
}

async function send<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/empresas/ai${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })

  if (response.status === 401) throw new Unauthorized('sesión vencida')

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(body?.error ?? `La API respondió ${response.status}`)
  }

  return (await response.json()) as T
}

export const getAiStatus = (): Promise<AiStatus> => send('/status')

export const draftDescription = (fields: DraftFields): Promise<Draft> =>
  send('/description', { method: 'POST', body: JSON.stringify(fields) })

export const suggestRequirements = (
  fields: DraftFields & { description?: string; exclude_id?: string },
): Promise<Suggestion> =>
  send('/requirements', { method: 'POST', body: JSON.stringify(fields) })

export const saveAiKey = (
  kind: 'text' | 'voice',
  key: string,
): Promise<{ status: string }> =>
  send(`/key/${kind}`, { method: 'PUT', body: JSON.stringify({ key }) })

export const removeAiKey = (
  kind: 'text' | 'voice',
): Promise<{ status: string }> => send(`/key/${kind}`, { method: 'DELETE' })
