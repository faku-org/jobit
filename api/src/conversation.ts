import { sha256 } from './auth.ts'
import { CryptoError, decrypt, encrypt } from './crypto.ts'
import { dayOf, pdb } from './postulaciones-db.ts'
import type { Result } from './types.ts'

/**
 * La conversación de una postulación, entre la empresa y quien se postuló.
 * Cada mensaje se guarda cifrado y se va con la postulación (por vencimiento
 * o por descarte). Conservarla pide acuerdo: una punta propone y la otra
 * acepta. Cualquiera de las dos puede cortarla, y cortar la borra del
 * servidor. Reportar guarda el hash del texto, nunca el texto.
 *
 * Zero Data Policy: ni IP, ni user agent, ni hora; el día y nada más.
 */

export type Side = 'company' | 'applicant'

export const MAX_BODY = 1000
export const MAX_MESSAGES = 200
export const REPORT_REASONS = ['spam', 'abuso', 'estafa', 'otro'] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

const other = (side: Side): Side =>
  side === 'company' ? 'applicant' : 'company'

export interface ChatMessage {
  id: number
  side: Side
  body: string
  sent_on: string
}

export interface Thread {
  messages: ChatMessage[]
  /** Quién propuso conservarla ('' si nadie). */
  proposed_by: '' | Side
  kept: boolean
  /** Quién la cortó con un bloqueo ('' si está abierta). */
  blocked_by: '' | Side
}

interface State {
  proposed_by: string
  kept: number
  blocked_by: string
}

const asSide = (value: string): '' | Side =>
  value === 'company' || value === 'applicant' ? value : ''

const stateOf = (applicationId: string): State | null =>
  pdb()
    .query<State, [string]>(
      'SELECT proposed_by, kept, blocked_by FROM applications WHERE id = ?',
    )
    .get(applicationId)

/** La conversación completa, descifrada. Si un mensaje no abre, falla entera. */
export async function thread(applicationId: string): Promise<Thread | null> {
  const state = stateOf(applicationId)
  if (!state) return null

  const rows = pdb()
    .query<
      { id: number; side: string; body: string; sent_on: string },
      [string]
    >(
      `SELECT id, side, body, sent_on FROM application_messages
        WHERE application_id = ? ORDER BY id`,
    )
    .all(applicationId)

  const messages: ChatMessage[] = []
  for (const row of rows) {
    const opened = await decrypt(row.body, 'postulacion')
    const from = asSide(row.side)
    if (!opened.ok) throw new CryptoError('no se pudo leer un mensaje guardado')
    if (from) {
      messages.push({
        id: row.id,
        side: from,
        body: opened.value,
        sent_on: row.sent_on,
      })
    }
  }

  return {
    messages,
    proposed_by: asSide(state.proposed_by),
    kept: state.kept === 1,
    blocked_by: asSide(state.blocked_by),
  }
}

/** Manda un mensaje. Una conversación bloqueada no recibe más. */
export async function send(
  applicationId: string,
  from: Side,
  text: string,
  today: string = dayOf(),
): Promise<Result<ChatMessage>> {
  const state = stateOf(applicationId)
  if (!state) return { ok: false, error: 'esa postulación no existe' }
  if (state.blocked_by) {
    return { ok: false, error: 'la conversación está bloqueada' }
  }

  const body = text.trim()
  if (body === '') return { ok: false, error: 'el mensaje está vacío' }
  if (body.length > MAX_BODY) {
    return { ok: false, error: `el mensaje pasa de ${MAX_BODY} caracteres` }
  }

  const count = pdb()
    .query<{ n: number }, [string]>(
      'SELECT COUNT(*) AS n FROM application_messages WHERE application_id = ?',
    )
    .get(applicationId)?.n
  if ((count ?? 0) >= MAX_MESSAGES) {
    return { ok: false, error: 'la conversación llegó al límite de mensajes' }
  }

  const sealed = await encrypt(body)
  if (!sealed.ok) return sealed

  const result = pdb().run(
    `INSERT INTO application_messages (application_id, side, body, sent_on)
     VALUES (?, ?, ?, ?)`,
    [applicationId, from, sealed.value, today],
  )
  return {
    ok: true,
    value: {
      id: Number(result.lastInsertRowid),
      side: from,
      body,
      sent_on: today,
    },
  }
}

/** Una punta propone conservar la conversación; todavía no vale hasta que la otra acepte. */
export function propose(applicationId: string, from: Side): Result<null> {
  const state = stateOf(applicationId)
  if (!state) return { ok: false, error: 'esa postulación no existe' }
  if (state.blocked_by) {
    return { ok: false, error: 'la conversación está bloqueada' }
  }
  if (state.kept === 1) return { ok: true, value: null }
  if (asSide(state.proposed_by) === other(from)) {
    return { ok: false, error: 'la otra parte ya lo propuso: aceptá' }
  }

  pdb().run('UPDATE applications SET proposed_by = ? WHERE id = ?', [
    from,
    applicationId,
  ])
  return { ok: true, value: null }
}

/** Acepta lo que propuso la otra punta: desde ahí la conversación se conserva. */
export function accept(applicationId: string, from: Side): Result<null> {
  const state = stateOf(applicationId)
  if (!state) return { ok: false, error: 'esa postulación no existe' }
  if (state.blocked_by) {
    return { ok: false, error: 'la conversación está bloqueada' }
  }
  if (asSide(state.proposed_by) !== other(from)) {
    return { ok: false, error: 'la otra parte no propuso conservarla' }
  }

  pdb().run('UPDATE applications SET kept = 1 WHERE id = ?', [applicationId])
  return { ok: true, value: null }
}

/** Rechaza la propuesta de la otra punta, o retira la propia. */
export function decline(applicationId: string, from: Side): Result<null> {
  const state = stateOf(applicationId)
  if (!state) return { ok: false, error: 'esa postulación no existe' }
  if (state.kept === 1) {
    return { ok: false, error: 'ya se conserva: cortala si no querés seguir' }
  }
  if (!state.proposed_by) return { ok: true, value: null }

  pdb().run("UPDATE applications SET proposed_by = '' WHERE id = ?", [
    applicationId,
  ])
  void from
  return { ok: true, value: null }
}

/**
 * Corta: borra todos los mensajes del servidor y deja de conservar. Cualquiera
 * de las dos puntas puede, sin pedir acuerdo. Con `block`, además nadie puede
 * volver a escribir hasta que quien bloqueó la reabra.
 */
export function cut(
  applicationId: string,
  from: Side,
  block: boolean = false,
): Result<{ deleted: number }> {
  if (!stateOf(applicationId)) {
    return { ok: false, error: 'esa postulación no existe' }
  }

  const deleted = pdb().transaction(() => {
    const removed = pdb().run(
      'DELETE FROM application_messages WHERE application_id = ?',
      [applicationId],
    ).changes
    pdb().run(
      `UPDATE applications SET kept = 0, proposed_by = '', blocked_by = ?
        WHERE id = ?`,
      [block ? from : '', applicationId],
    )
    return removed
  })()
  return { ok: true, value: { deleted } }
}

/** Reabre una conversación bloqueada; solo quien la bloqueó. */
export function unblock(applicationId: string, from: Side): Result<null> {
  const state = stateOf(applicationId)
  if (!state) return { ok: false, error: 'esa postulación no existe' }
  if (asSide(state.blocked_by) !== from) {
    return { ok: false, error: 'no la bloqueaste vos' }
  }

  pdb().run("UPDATE applications SET blocked_by = '' WHERE id = ?", [
    applicationId,
  ])
  return { ok: true, value: null }
}

/**
 * Reporta un mensaje de la otra punta. Moderación recibe el motivo y el hash
 * del texto (para reconocer repetidos o verificar lo que se denuncia), nunca el
 * texto ni quién es quién: el reporte no lleva ids de postulación, oferta ni
 * persona.
 */
export async function report(
  applicationId: string,
  from: Side,
  messageId: number,
  reason: string,
  today: string = dayOf(),
): Promise<Result<null>> {
  if (!REPORT_REASONS.includes(reason as ReportReason)) {
    return { ok: false, error: 'ese motivo no existe' }
  }

  const row = pdb()
    .query<{ side: string; body: string }, [number, string]>(
      `SELECT side, body FROM application_messages
        WHERE id = ? AND application_id = ?`,
    )
    .get(messageId, applicationId)
  if (!row || asSide(row.side) !== other(from)) {
    return { ok: false, error: 'ese mensaje no existe' }
  }

  const opened = await decrypt(row.body, 'postulacion')
  if (!opened.ok) return { ok: false, error: 'ese mensaje no existe' }

  pdb().run(
    `INSERT INTO conversation_reports (id, side, reason, text_hash, created_on)
     VALUES (?, ?, ?, ?, ?)`,
    [crypto.randomUUID(), other(from), reason, sha256(opened.value), today],
  )
  return { ok: true, value: null }
}
