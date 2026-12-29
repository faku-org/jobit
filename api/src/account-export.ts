import * as applications from './applications.ts'
import { CryptoError } from './crypto.ts'
import { thread } from './conversation.ts'
import { db } from './db.ts'
import { screenshotFor } from './feedback.ts'
import * as services from './services.ts'
import * as sync from './sync.ts'
import * as users from './users.ts'

/**
 * Todo lo que el servidor guarda de una cuenta, en un solo JSON (Ley 18.331,
 * derecho de acceso). Sale en claro lo que en la base está cifrado, y no sale
 * nada que sirva para entrar: ni hashes, ni el secreto del segundo paso, ni
 * los códigos de respaldo.
 *
 * Una tabla nueva con `user_id` se suma acá: `account-export.test.ts` recorre el
 * esquema y falla si alguna queda sin decidir.
 */
const rows = <T>(sql: string, userId: string): T[] =>
  db().query<T, [string]>(sql).all(userId)

async function savedSync(userId: string): Promise<unknown> {
  const found = await sync.pull(userId)
  if (!found.ok) throw new CryptoError(found.error)
  if (!found.value) return null
  try {
    return {
      updated_at: found.value.updatedAt,
      payload: JSON.parse(found.value.payload) as unknown,
    }
  } catch {
    return null
  }
}

async function applicationsOf(userId: string): Promise<unknown[]> {
  const found = []
  for (const { id } of applications.forUser(userId)) {
    const detail = await applications.forUserDetail(userId, id)
    if (detail) found.push({ ...detail, conversation: await thread(id) })
  }
  return found
}

interface FeedbackExport {
  id: string
  context: string
  screenshot: string
}

/** Lo que mandó la persona. Las notas internas del equipo no van. */
function feedbackOf(userId: string): unknown[] {
  return rows<FeedbackExport>(
    `SELECT id, kind, message, contact, url, selector, element, role, tag, text,
            rect, status, created_at, context, screenshot
       FROM feedback WHERE user_id = ? ORDER BY created_at`,
    userId,
  ).map((row) => {
    const image = row.screenshot ? screenshotFor(row.id) : null
    return {
      ...row,
      context: row.context ? (JSON.parse(row.context) as unknown) : null,
      screenshot: image
        ? `data:image/webp;base64,${Buffer.from(image).toString('base64')}`
        : null,
    }
  })
}

export async function exportUser(
  user: users.User,
  token: string | undefined,
  now: Date = new Date(),
): Promise<Record<string, unknown>> {
  return {
    format: 'jobit-cuenta/1',
    exported_on: now.toISOString().slice(0, 10),
    account: {
      ...users.publicUser(user),
      status: user.status,
      updated_at: user.updated_at,
      email: await users.emailOf(user),
      email_verified_at: user.email_verified_at,
      email_waiting_confirmation: await users.pendingEmailOf(user),
      terms_version: user.terms_version,
      terms_accepted_on: user.terms_accepted_on,
    },
    devices: users.listDevices(user.id, token, now),
    sync: await savedSync(user.id),
    services: services.list({ user_id: user.id }),
    service_moderation: rows(
      `SELECT m.service_id, m.score, m.reasons, m.decision, m.decided_at
         FROM moderation_reviews m JOIN services s ON s.id = m.service_id
        WHERE s.user_id = ?`,
      user.id,
    ),
    service_metrics: rows(
      `SELECT d.* FROM service_daily d JOIN services s ON s.id = d.service_id
        WHERE s.user_id = ? ORDER BY d.day`,
      user.id,
    ),
    payment_orders: rows(
      `SELECT o.* FROM payment_orders o JOIN services s ON s.id = o.service_id
        WHERE s.user_id = ? ORDER BY o.day`,
      user.id,
    ),
    reviews_written: rows(
      `SELECT r.id, r.service_id, s.title AS service_title, r.rating, r.comment,
              r.status, r.edited, r.created_at
         FROM service_reviews r JOIN services s ON s.id = r.service_id
        WHERE r.author_user_id = ? ORDER BY r.created_at`,
      user.id,
    ),
    review_replies_written: rows(
      `SELECT r.id AS review_id, r.service_id, r.reply
         FROM service_reviews r JOIN services s ON s.id = r.service_id
        WHERE s.user_id = ? AND r.reply != ''`,
      user.id,
    ),
    applications: await applicationsOf(user.id),
    application_notices: applications.noticesFor(user.id),
    companies: rows(
      `SELECT c.name, m.created_at
         FROM company_members m JOIN companies c ON c.id = m.company_id
        WHERE m.user_id = ?`,
      user.id,
    ),
    plan: rows(
      'SELECT plan_until, updated_at FROM user_plans WHERE user_id = ?',
      user.id,
    ),
    treg_usage: rows(
      'SELECT day, count FROM treg_usage WHERE user_id = ? ORDER BY day',
      user.id,
    ),
    feedback: feedbackOf(user.id),
  }
}
