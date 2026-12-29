import { CryptoError, decrypt, encrypt } from './crypto.ts'
import * as offers from './offers.ts'
import {
  type AnswerFilter,
  type Answers,
  forOffer,
  matchesFilter,
  type Question,
  unmetRequirements,
  validateAnswers,
} from './offer-questions.ts'
import { dayOf, pdb } from './postulaciones-db.ts'
import type { Result } from './types.ts'

/**
 * Las postulaciones a ofertas propias. Lo que escribe la persona (respuestas y
 * mensaje) se guarda cifrado con `crypto.ts`: sin la clave del servidor, la
 * base no dice nada. Si no hay clave, no se guarda nada (falla cerrado).
 *
 * Retención: hasta 30 días después del cierre de la oferta, o hasta que la
 * empresa descarta la postulación, lo que pase antes. El borrado es real
 * (`DELETE`), lo hace `purgeExpired` desde un proceso aparte y no deja copia.
 *
 * Zero Data Policy: ni IP, ni user agent, ni hora. Las fechas son el día. Las
 * respuestas no entran a eventos ni a métricas: este módulo no escribe en
 * ninguna de las dos tablas.
 */

export const RETENTION_DAYS = 30
export const MAX_MESSAGE = 1000

/** Lo que la empresa y la persona ven de una postulación, ya descifrado. */
export interface Application {
  id: string
  offer_id: string
  user_id: string
  answers: Answers
  message: string
  created_on: string
  /** Quién propuso conservar la conversación ('' si nadie). */
  proposed_by: '' | 'company' | 'applicant'
  /** Las dos puntas aceptaron conservarla: sobrevive a la purga. */
  kept: boolean
  /** Quién cortó o bloqueó ('' si nadie). */
  blocked_by: '' | 'company' | 'applicant'
}

interface Row {
  id: string
  offer_id: string
  user_id: string
  answers: string
  message: string
  created_on: string
  proposed_by: string
  kept: number
  blocked_by: string
}

const COLUMNS =
  'id, offer_id, user_id, answers, message, created_on, proposed_by, kept, blocked_by'

const side = (value: string): '' | 'company' | 'applicant' =>
  value === 'company' || value === 'applicant' ? value : ''

async function open(row: Row): Promise<Application | null> {
  const answers = await decrypt(row.answers, 'postulacion')
  const message = await decrypt(row.message, 'postulacion')
  if (!answers.ok || !message.ok) {
    throw new CryptoError('no se pudo leer una postulación guardada')
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(answers.value)
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return null
  }

  return {
    id: row.id,
    offer_id: row.offer_id,
    user_id: row.user_id,
    answers: parsed as Answers,
    message: message.value,
    created_on: row.created_on,
    proposed_by: side(row.proposed_by),
    kept: row.kept === 1,
    blocked_by: side(row.blocked_by),
  }
}

/* --- Retención ------------------------------------------------------------ */

const addDays = (day: string, days: number): string => {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return dayOf(date)
}

/**
 * El último día en que se conservan las postulaciones de una oferta, o null si
 * todavía no cerró (mientras está abierta se conservan). El cierre es lo que
 * ocurra antes: la fecha de cierre cargada, o el día en que se archivó.
 */
export function retentionDeadline(offer: {
  status: string
  closes_at: string
  updated_at: string
}): string | null {
  const closes = offer.closes_at ? offer.closes_at.slice(0, 10) : ''
  const archived =
    offer.status === 'archived' ? offer.updated_at.slice(0, 10) : ''

  const closed = [closes, archived].filter(Boolean).sort()[0]
  return closed ? addDays(closed, RETENTION_DAYS) : null
}

/** ¿La oferta ya no recibe postulaciones? */
export const isClosed = (
  offer: { status: string; closes_at: string },
  today: string = dayOf(),
): boolean =>
  offer.status !== 'published' ||
  (offer.closes_at !== '' && offer.closes_at.slice(0, 10) < today)

/**
 * Borra de verdad las postulaciones vencidas y los avisos viejos. Una
 * conversación que las dos puntas aceptaron conservar sobrevive. Devuelve
 * cuántas postulaciones borró.
 */
export function purgeExpired(today: string = dayOf()): number {
  const rows = pdb()
    .query<
      { id: string; status: string; closes_at: string; updated_at: string },
      []
    >(
      `SELECT DISTINCT o.id, o.status, o.closes_at, o.updated_at
         FROM offers o JOIN applications a ON a.offer_id = o.id`,
    )
    .all()

  let deleted = 0
  for (const offer of rows) {
    const deadline = retentionDeadline(offer)
    if (deadline === null || today <= deadline) continue
    deleted += pdb().run(
      'DELETE FROM applications WHERE offer_id = ? AND kept = 0',
      [offer.id],
    ).changes
  }

  pdb().run('DELETE FROM application_notices WHERE created_on < ?', [
    addDays(today, -RETENTION_DAYS),
  ])
  return deleted
}

/* --- Postular ------------------------------------------------------------- */

export interface SubmitInput {
  answers?: unknown
  message?: unknown
}

/**
 * Una persona se postula a una oferta publicada de una empresa aprobada. Una
 * sola postulación por persona y oferta. Las respuestas se validan contra las
 * preguntas de la oferta; si alguna cae en un requisito que descarta, igual se
 * guarda: decidir es de la empresa, que lo ve marcado.
 */
export async function submit(
  offerId: string,
  userId: string,
  input: SubmitInput,
  today: string = dayOf(),
): Promise<Result<{ id: string; unmet: string[] }>> {
  const offer = offers.byId(offerId)
  if (
    !offer ||
    offer.status !== 'published' ||
    offer.company_status !== 'approved'
  ) {
    return { ok: false, error: 'esa oferta no existe' }
  }
  if (isClosed(offer, today)) {
    return { ok: false, error: 'esa oferta ya cerró' }
  }

  const message = typeof input.message === 'string' ? input.message.trim() : ''
  if (message.length > MAX_MESSAGE) {
    return {
      ok: false,
      error: `el mensaje pasa de ${MAX_MESSAGE} caracteres`,
    }
  }

  const questions = forOffer(offerId)
  const answers = validateAnswers(questions, input.answers)
  if (!answers.ok) return answers

  const exists = pdb()
    .query<{ id: string }, [string, string]>(
      'SELECT id FROM applications WHERE offer_id = ? AND user_id = ?',
    )
    .get(offerId, userId)
  if (exists) return { ok: false, error: 'ya te postulaste a esta oferta' }

  const sealedAnswers = await encrypt(JSON.stringify(answers.value))
  const sealedMessage = await encrypt(message)
  if (!sealedAnswers.ok) return sealedAnswers
  if (!sealedMessage.ok) return sealedMessage

  const id = crypto.randomUUID()
  pdb().run(
    `INSERT INTO applications (id, offer_id, user_id, answers, message, created_on)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, offerId, userId, sealedAnswers.value, sealedMessage.value, today],
  )
  return {
    ok: true,
    value: { id, unmet: unmetRequirements(questions, answers.value) },
  }
}

/* --- Lectura -------------------------------------------------------------- */

export async function byId(id: string): Promise<Application | null> {
  const row = pdb()
    .query<Row, [string]>(`SELECT ${COLUMNS} FROM applications WHERE id = ?`)
    .get(id)
  return row ? open(row) : null
}

/** A qué oferta pertenece, sin descifrar nada: alcanza para decidir permisos. */
export function offerOf(applicationId: string): string | null {
  return (
    pdb()
      .query<{ offer_id: string }, [string]>(
        'SELECT offer_id FROM applications WHERE id = ?',
      )
      .get(applicationId)?.offer_id ?? null
  )
}

/** De quién es la postulación, sin descifrar nada. */
export function ownerOf(applicationId: string): string | null {
  return (
    pdb()
      .query<{ user_id: string }, [string]>(
        'SELECT user_id FROM applications WHERE id = ?',
      )
      .get(applicationId)?.user_id ?? null
  )
}

/** Lo que la empresa ve de una postulación a su oferta, ya descifrado. */
export interface OfferApplication {
  id: string
  applicant: { handle: string; display_name: string }
  answers: Answers
  message: string
  created_on: string
  /** Los requisitos (ids de pregunta) que las respuestas no cumplen. */
  unmet: string[]
  kept: boolean
}

/**
 * Las postulaciones de una oferta, de la más nueva a la más vieja, con las
 * respuestas que no cumplen marcadas. `filter` deja solo las que contestaron
 * eso, igual que el panel. Si una no se puede descifrar, falla la lista entera:
 * omitirla haría desaparecer a quien se postuló sin que nadie se entere.
 */
export async function listForOffer(
  offerId: string,
  filter: AnswerFilter = {},
): Promise<OfferApplication[]> {
  const rows = pdb()
    .query<Row & { handle: string; display_name: string }, [string]>(
      `SELECT a.id, a.offer_id, a.user_id, a.answers, a.message, a.created_on,
              a.proposed_by, a.kept, a.blocked_by, u.handle, u.display_name
         FROM applications a JOIN users u ON u.id = a.user_id
        WHERE a.offer_id = ?
        ORDER BY a.rowid DESC`,
    )
    .all(offerId)

  const asked = forOffer(offerId)
  const out: OfferApplication[] = []
  for (const row of rows) {
    const opened = await open(row)
    if (!opened || !matchesFilter(opened.answers, filter)) continue
    out.push({
      id: opened.id,
      applicant: { handle: row.handle, display_name: row.display_name },
      answers: opened.answers,
      message: opened.message,
      created_on: opened.created_on,
      unmet: unmetRequirements(asked, opened.answers),
      kept: opened.kept,
    })
  }
  return out
}

export interface MyApplication {
  id: string
  offer_id: string
  offer_title: string
  company_name: string
  created_on: string
  /** Hasta cuándo se conserva, o null si la oferta sigue abierta. */
  retained_until: string | null
  kept: boolean
}

/** Lo de una persona: sus postulaciones, sin las respuestas. */
export function forUser(userId: string): MyApplication[] {
  const rows = pdb()
    .query<
      {
        id: string
        offer_id: string
        title: string
        company_name: string
        created_on: string
        kept: number
        status: string
        closes_at: string
        updated_at: string
      },
      [string]
    >(
      `SELECT a.id, a.offer_id, a.created_on, a.kept, o.title, o.status,
              o.closes_at, o.updated_at, c.name AS company_name
         FROM applications a
         JOIN offers o ON o.id = a.offer_id
         JOIN companies c ON c.id = o.company_id
        WHERE a.user_id = ?
        ORDER BY a.rowid DESC`,
    )
    .all(userId)

  return rows.map((row) => ({
    id: row.id,
    offer_id: row.offer_id,
    offer_title: row.title,
    company_name: row.company_name,
    created_on: row.created_on,
    retained_until: row.kept === 1 ? null : retentionDeadline(row),
    kept: row.kept === 1,
  }))
}

export interface MyApplicationDetail extends MyApplication {
  questions: Question[]
  answers: Answers
  message: string
}

/**
 * Una postulación propia, con lo que la persona escribió: es para que pueda
 * llevársela (exportar) antes de que se borre. Solo la ve su dueño; para
 * cualquier otro id responde como si no existiera.
 */
export async function forUserDetail(
  userId: string,
  applicationId: string,
): Promise<MyApplicationDetail | null> {
  const found = await byId(applicationId)
  if (!found || found.user_id !== userId) return null
  const offer = offers.byId(found.offer_id)
  if (!offer) return null
  return {
    id: found.id,
    offer_id: found.offer_id,
    offer_title: offer.title,
    company_name: offer.company_name,
    created_on: found.created_on,
    retained_until: found.kept ? null : retentionDeadline(offer),
    kept: found.kept,
    questions: forOffer(found.offer_id),
    answers: found.answers,
    message: found.message,
  }
}

/* --- Descartar y retirar -------------------------------------------------- */

/**
 * La empresa descarta: borra la postulación de verdad (con sus mensajes) y deja
 * un aviso para quien se postuló. El aviso no lleva texto: solo qué oferta y
 * qué pasó, para que la persona lo vea la próxima vez que entre.
 */
export function discard(
  applicationId: string,
  today: string = dayOf(),
): boolean {
  const row = pdb()
    .query<{ user_id: string; offer_id: string }, [string]>(
      'SELECT user_id, offer_id FROM applications WHERE id = ?',
    )
    .get(applicationId)
  if (!row) return false

  pdb().transaction(() => {
    pdb().run('DELETE FROM applications WHERE id = ?', [applicationId])
    pdb().run(
      `INSERT INTO application_notices (id, user_id, offer_id, kind, created_on)
       VALUES (?, ?, ?, 'discarded', ?)`,
      [crypto.randomUUID(), row.user_id, row.offer_id, today],
    )
  })()
  return true
}

/**
 * Descarta varias de una oferta. Solo cuentan los ids que son de esa oferta: un
 * id ajeno se ignora, así que pasarle a esto ids de otra empresa no hace nada.
 */
export function discardMany(
  offerId: string,
  ids: string[],
  today: string = dayOf(),
): number {
  let discarded = 0
  for (const id of new Set(ids)) {
    if (offerOf(id) !== offerId) continue
    if (discard(id, today)) discarded += 1
  }
  return discarded
}

/** La persona retira su postulación: se borra, sin aviso a nadie. */
export function withdraw(applicationId: string, userId: string): boolean {
  return (
    pdb().run('DELETE FROM applications WHERE id = ? AND user_id = ?', [
      applicationId,
      userId,
    ]).changes > 0
  )
}

export interface Notice {
  id: string
  offer_id: string
  offer_title: string
  kind: string
  created_on: string
}

/** Los avisos de una persona (hoy: "la empresa descartó tu postulación"). */
export function noticesFor(userId: string): Notice[] {
  return pdb()
    .query<Notice, [string]>(
      `SELECT n.id, n.offer_id, o.title AS offer_title, n.kind, n.created_on
         FROM application_notices n JOIN offers o ON o.id = n.offer_id
        WHERE n.user_id = ?
        ORDER BY n.rowid DESC`,
    )
    .all(userId)
}

export function dismissNotice(noticeId: string, userId: string): boolean {
  return (
    pdb().run('DELETE FROM application_notices WHERE id = ? AND user_id = ?', [
      noticeId,
      userId,
    ]).changes > 0
  )
}
