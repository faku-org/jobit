import { Elysia, t } from 'elysia'
import { db } from './db.ts'

/**
 * Feedback de quien usa JobIt: un bug, una idea o cualquier otra cosa, con el
 * elemento de la página señalado si lo marcó. Es una acción explícita de la
 * persona, como reportar una empresa: viaja solo lo que acaba de escribir y
 * el selector del elemento, nunca IP ni user agent. Se lee en /admin.
 */
export const FEEDBACK_KINDS = ['bug', 'idea', 'other', 'report'] as const
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]

export const FEEDBACK_STATUSES = ['open', 'resolved'] as const
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number]

export const MAX_FEEDBACK_MESSAGE = 2000
const MAX_CONTACT = 160
const MAX_URL = 500
const MAX_SELECTOR = 300
const MAX_SHORT = 160

export interface FeedbackInput {
  kind: FeedbackKind
  message: string
  contact?: string
  url?: string
  element?: {
    selector?: string
    element?: string
    role?: string
    tag?: string
    text?: string
    rect?: string
  }
}

export interface Feedback {
  id: string
  kind: FeedbackKind
  message: string
  contact: string
  url: string
  selector: string
  element: string
  role: string
  tag: string
  text: string
  rect: string
  status: FeedbackStatus
  created_at: string
}

const clean = (value: string | undefined, max: number): string =>
  (value ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, max)

export function create(input: FeedbackInput, now: Date = new Date()): Feedback {
  const element = input.element ?? {}
  const id = crypto.randomUUID()
  const row: Feedback = {
    id,
    kind: input.kind,
    message: clean(input.message, MAX_FEEDBACK_MESSAGE),
    contact: clean(input.contact, MAX_CONTACT),
    url: clean(input.url, MAX_URL),
    selector: clean(element.selector, MAX_SELECTOR),
    element: clean(element.element, MAX_SHORT),
    role: clean(element.role, 40),
    tag: clean(element.tag, 40),
    text: clean(element.text, 200),
    rect: clean(element.rect, 120),
    status: 'open',
    created_at: now.toISOString(),
  }

  db().run(
    `INSERT INTO feedback (id, kind, message, contact, url, selector, element, role, tag, text, rect, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.id,
      row.kind,
      row.message,
      row.contact,
      row.url,
      row.selector,
      row.element,
      row.role,
      row.tag,
      row.text,
      row.rect,
      row.status,
      row.created_at,
    ],
  )
  return row
}

export function list(): Feedback[] {
  return db()
    .query<Feedback, []>(
      'SELECT * FROM feedback ORDER BY created_at DESC, id DESC',
    )
    .all()
}

export function setStatus(id: string, status: FeedbackStatus): boolean {
  const result = db().run('UPDATE feedback SET status = ? WHERE id = ?', [
    status,
    id,
  ])
  return result.changes > 0
}

export const feedback = new Elysia().post(
  '/api/feedback',
  ({ body, status }) => {
    const message = clean(body.message, MAX_FEEDBACK_MESSAGE)
    if (message === '') {
      return status(422, { error: 'el comentario no puede estar vacío' })
    }
    const created = create({ ...body, message })
    return status(201, { ok: true, id: created.id })
  },
  {
    body: t.Object({
      kind: t.Union(FEEDBACK_KINDS.map((value) => t.Literal(value))),
      message: t.String({ minLength: 1, maxLength: MAX_FEEDBACK_MESSAGE }),
      contact: t.Optional(t.String({ maxLength: MAX_CONTACT })),
      url: t.Optional(t.String({ maxLength: MAX_URL })),
      element: t.Optional(
        t.Object({
          selector: t.Optional(t.String({ maxLength: MAX_SELECTOR })),
          element: t.Optional(t.String({ maxLength: MAX_SHORT })),
          role: t.Optional(t.String({ maxLength: 40 })),
          tag: t.Optional(t.String({ maxLength: 40 })),
          text: t.Optional(t.String({ maxLength: 200 })),
          rect: t.Optional(t.String({ maxLength: 120 })),
        }),
      ),
    }),
  },
)
