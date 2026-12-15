import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Elysia, t } from 'elysia'
import { db } from './db.ts'
import { optimizeImage } from './image.ts'
import { type CookieJar, sessionToken } from './session.ts'
import * as users from './users.ts'

/**
 * Feedback de quien usa JobIt: un bug, una idea o cualquier otra cosa, con el
 * elemento de la página señalado si lo marcó. Es una acción explícita de la
 * persona, como reportar una empresa: viaja solo lo que acaba de escribir y
 * el selector del elemento, nunca IP ni user agent. Se lee en /admin.
 *
 * Si la persona viene con sesión, la fila queda atada a su cuenta (solo desde
 * la cookie, nunca desde el body) y el panel puede mostrarle el perfil y la
 * actividad que ya vive en las tablas de cuentas. Ahora también puede traer
 * un contexto reciente acotado (título, viewport, scroll y últimas acciones)
 * y una captura opcional, que se recodifica a WebP antes de guardarla.
 */
export const FEEDBACK_KINDS = ['bug', 'idea', 'other', 'report'] as const
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number]

export const FEEDBACK_STATUSES = [
  'open',
  'in_progress',
  'resolved',
  'dismissed',
] as const
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number]

export const MAX_FEEDBACK_MESSAGE = 2000
const MAX_CONTACT = 160
const MAX_URL = 500
const MAX_SELECTOR = 300
const MAX_SHORT = 160
const MAX_CONTEXT_CHARS = 6000
const MAX_ACTIONS = 16
const MAX_COMMENT = 2000
const MAX_SCREENSHOT_DATA_URL = 2_500_000
const MAX_SCREENSHOT_BYTES = 4_000_000

export interface FeedbackContextAction {
  at: string
  kind: string
  label: string
  path?: string
}

export interface FeedbackContext {
  title?: string
  viewport?: { width: number; height: number }
  scroll?: { x: number; y: number }
  actions?: FeedbackContextAction[]
}

export interface FeedbackComment {
  id: string
  feedback_id: string
  author: string
  body: string
  created_at: string
}

export interface FeedbackUserActivity {
  last_seen: string | null
  devices: Array<{
    label: string
    browser: string
    os: string
    country: string
    created_at: string
    last_seen: string
  }>
  services: { total: number; published: number }
  reviews: number
  applications: number
  feedback: number
  synced_at: string | null
}

export interface FeedbackUser {
  id: string
  handle: string
  display_name: string
  status: string
  created_at: string
  email_verified: boolean
  has_email: boolean
  totp_enabled: boolean
  activity: FeedbackUserActivity
}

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
  context?: FeedbackContext
  screenshot?: string
  /** Solo lo fija la ruta desde la sesión; nunca viene del body. */
  userId?: string | null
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
  user_id: string | null
  context: FeedbackContext
  screenshot_url: string | null
  comments: FeedbackComment[]
  user: FeedbackUser | null
}

interface FeedbackRow {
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
  user_id: string | null
  context: string
  screenshot: string
}

const clean = (value: string | undefined, max: number): string =>
  (value ?? '')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, max)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const cleanString = (value: unknown, max: number): string =>
  typeof value === 'string' ? clean(value, max) : ''

const cleanNumber = (value: unknown, max: number): number | null => {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return Math.min(Math.max(Math.round(value), 0), max)
}

/**
 * El contexto es lo que el navegador cuenta de la visita reciente: se acepta
 * solo una forma chica y primitiva (título, viewport, scroll y hasta 16
 * acciones), con todo recortado y el JSON final por debajo de 6000 caracteres.
 * Cualquier otra cosa se descarta en silencio: el feedback no se pierde por
 * un contexto raro.
 */
export function sanitizeContext(input: unknown): FeedbackContext {
  if (!isRecord(input)) return {}

  const out: FeedbackContext = {}

  const title = cleanString(input.title, 200)
  if (title) out.title = title

  if (isRecord(input.viewport)) {
    const width = cleanNumber(input.viewport.width, 10_000)
    const height = cleanNumber(input.viewport.height, 10_000)
    if (width !== null && height !== null) out.viewport = { width, height }
  }

  if (isRecord(input.scroll)) {
    const x = cleanNumber(input.scroll.x, 1_000_000)
    const y = cleanNumber(input.scroll.y, 1_000_000)
    if (x !== null && y !== null) out.scroll = { x, y }
  }

  if (Array.isArray(input.actions)) {
    const actions: FeedbackContextAction[] = []
    for (const entry of input.actions) {
      if (actions.length >= MAX_ACTIONS) break
      if (!isRecord(entry)) continue
      const label = cleanString(entry.label, 120)
      if (!label) continue
      const action: FeedbackContextAction = {
        at: cleanString(entry.at, 40),
        kind: cleanString(entry.kind, 40),
        label,
      }
      const path = cleanString(entry.path, 300)
      if (path) action.path = path
      actions.push(action)
    }
    if (actions.length > 0) out.actions = actions
  }

  while (JSON.stringify(out).length > MAX_CONTEXT_CHARS) {
    if (!out.actions || out.actions.length === 0) return {}
    out.actions.pop()
    if (out.actions.length === 0) delete out.actions
  }

  return out
}

const parseContext = (raw: string): FeedbackContext => {
  if (!raw) return {}
  try {
    return sanitizeContext(JSON.parse(raw))
  } catch {
    return {}
  }
}

const contextToStore = (context: FeedbackContext): string =>
  Object.keys(context).length > 0 ? JSON.stringify(context) : ''

const tableExists = (name: string): boolean =>
  db()
    .query<{ name: string }, [string]>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",
    )
    .get(name) !== null

const countWhere = (sql: string, param: string): number =>
  db().query<{ n: number }, [string]>(sql).get(param)?.n ?? 0

interface FeedbackUserRow {
  id: string
  handle: string
  display_name: string
  status: string
  created_at: string
  email_enc: string | null
  email_verified_at: string
  totp_enabled: number
}

/**
 * El perfil visible para el panel y la actividad que ya está en las tablas de
 * cuentas. Nunca el correo (solo si hay y si está verificado), ni la clave,
 * ni el payload de sync: de eso, a lo sumo, cuándo se sincronizó por última vez.
 */
function feedbackUser(userId: string): FeedbackUser | null {
  const row = db()
    .query<FeedbackUserRow, [string]>(
      `SELECT id, handle, display_name, status, created_at, email_enc,
              email_verified_at, totp_enabled
         FROM users WHERE id = ?`,
    )
    .get(userId)
  if (!row) return null

  const devices = db()
    .query<FeedbackUserActivity['devices'][number], [string]>(
      `SELECT label, browser, os, country, created_at, last_seen
         FROM user_sessions WHERE user_id = ?
        ORDER BY last_seen DESC, created_at DESC LIMIT 5`,
    )
    .all(userId)

  const synced = db()
    .query<{ updated_at: string }, [string]>(
      'SELECT updated_at FROM user_sync WHERE user_id = ?',
    )
    .get(userId)

  return {
    id: row.id,
    handle: row.handle,
    display_name: row.display_name,
    status: row.status,
    created_at: row.created_at,
    email_verified: row.email_enc !== null && row.email_verified_at !== '',
    has_email: row.email_enc !== null,
    totp_enabled: row.totp_enabled === 1,
    activity: {
      last_seen: devices[0]?.last_seen ?? null,
      devices,
      services: {
        total: countWhere(
          'SELECT COUNT(*) AS n FROM services WHERE user_id = ?',
          userId,
        ),
        published: countWhere(
          "SELECT COUNT(*) AS n FROM services WHERE user_id = ? AND status = 'published'",
          userId,
        ),
      },
      reviews: countWhere(
        'SELECT COUNT(*) AS n FROM service_reviews WHERE author_user_id = ?',
        userId,
      ),
      applications: tableExists('applications')
        ? countWhere(
            'SELECT COUNT(*) AS n FROM applications WHERE user_id = ?',
            userId,
          )
        : 0,
      feedback: countWhere(
        'SELECT COUNT(*) AS n FROM feedback WHERE user_id = ?',
        userId,
      ),
      synced_at: synced?.updated_at ?? null,
    },
  }
}

const commentsFor = (feedbackId: string): FeedbackComment[] =>
  db()
    .query<FeedbackComment, [string]>(
      `SELECT id, feedback_id, author, body, created_at
         FROM feedback_comments WHERE feedback_id = ?
        ORDER BY created_at ASC, id ASC`,
    )
    .all(feedbackId)

function enrich(
  row: FeedbackRow,
  comments: FeedbackComment[],
  userCache: Map<string, FeedbackUser | null>,
): Feedback {
  let user: FeedbackUser | null = null
  if (row.user_id) {
    if (!userCache.has(row.user_id)) {
      userCache.set(row.user_id, feedbackUser(row.user_id))
    }
    user = userCache.get(row.user_id) ?? null
  }
  return {
    id: row.id,
    kind: row.kind,
    message: row.message,
    contact: row.contact,
    url: row.url,
    selector: row.selector,
    element: row.element,
    role: row.role,
    tag: row.tag,
    text: row.text,
    rect: row.rect,
    status: row.status,
    created_at: row.created_at,
    user_id: row.user_id ?? null,
    context: parseContext(row.context ?? ''),
    screenshot_url: row.screenshot
      ? `/api/admin/feedback/${row.id}/screenshot`
      : null,
    comments,
    user,
  }
}

const rowById = (id: string): FeedbackRow | null =>
  db()
    .query<FeedbackRow, [string]>('SELECT * FROM feedback WHERE id = ?')
    .get(id) ?? null

export function findById(id: string): Feedback | null {
  const row = rowById(id)
  if (!row) return null
  return enrich(row, commentsFor(id), new Map())
}

export function create(input: FeedbackInput, now: Date = new Date()): Feedback {
  const element = input.element ?? {}
  const id = crypto.randomUUID()
  const context = sanitizeContext(input.context)
  const userId = input.userId ?? null
  const row: FeedbackRow = {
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
    user_id: userId,
    context: contextToStore(context),
    screenshot: '',
  }

  db().run(
    `INSERT INTO feedback (id, kind, message, contact, url, selector, element, role, tag, text, rect, status, created_at, user_id, context, screenshot)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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
      row.user_id,
      row.context,
      row.screenshot,
    ],
  )
  return enrich(row, [], new Map())
}

/**
 * Un reporte abierto idéntico (mismo comentario y misma página) ya existe: se
 * devuelve ese en vez de sumar otra fila. Si estaba resuelto, se deja reportar
 * de nuevo. El dedupe va acotado por cuenta: un reporte con sesión no se funde
 * con el anónimo abierto ni con el de otra persona, porque el panel los agrupa
 * pero la fila guarda de quién vino cada uno.
 */
export function openDuplicate(
  message: string,
  url: string,
  userId: string | null = null,
): Feedback | null {
  const row =
    db()
      .query<FeedbackRow, [string, string, string | null]>(
        `SELECT * FROM feedback
          WHERE status IN ('open', 'in_progress')
            AND message = ? AND url = ? AND user_id IS ?
          ORDER BY created_at ASC, id ASC LIMIT 1`,
      )
      .get(message, url, userId) ?? null
  if (!row) return null
  return enrich(row, commentsFor(row.id), new Map())
}

export function list(): Feedback[] {
  const rows = db()
    .query<FeedbackRow, []>(
      'SELECT * FROM feedback ORDER BY created_at DESC, id DESC',
    )
    .all()

  const comments = db()
    .query<FeedbackComment, []>(
      `SELECT id, feedback_id, author, body, created_at
         FROM feedback_comments
        ORDER BY feedback_id ASC, created_at ASC, id ASC`,
    )
    .all()
  const byFeedback = new Map<string, FeedbackComment[]>()
  for (const comment of comments) {
    const bucket = byFeedback.get(comment.feedback_id) ?? []
    bucket.push(comment)
    byFeedback.set(comment.feedback_id, bucket)
  }

  const userCache = new Map<string, FeedbackUser | null>()
  return rows.map((row) => enrich(row, byFeedback.get(row.id) ?? [], userCache))
}

export function setStatus(id: string, status: FeedbackStatus): boolean {
  const result = db().run('UPDATE feedback SET status = ? WHERE id = ?', [
    status,
    id,
  ])
  return result.changes > 0
}

export function setScreenshot(id: string, filename: string): boolean {
  const result = db().run('UPDATE feedback SET screenshot = ? WHERE id = ?', [
    filename,
    id,
  ])
  return result.changes > 0
}

/** Un comentario del panel sobre un feedback. Null si el feedback no existe o el texto no vale. */
export function addComment(
  feedbackId: string,
  author: string,
  body: string,
  now: Date = new Date(),
): FeedbackComment | null {
  const text = clean(body, MAX_COMMENT)
  if (!text) return null
  if (!rowById(feedbackId)) return null

  const comment: FeedbackComment = {
    id: crypto.randomUUID(),
    feedback_id: feedbackId,
    author: clean(author, 80) || 'admin',
    body: text,
    created_at: now.toISOString(),
  }
  db().run(
    `INSERT INTO feedback_comments (id, feedback_id, author, body, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [
      comment.id,
      comment.feedback_id,
      comment.author,
      comment.body,
      comment.created_at,
    ],
  )
  return comment
}

/* --- Captura -------------------------------------------------------------- */

export function feedbackDir(): string {
  const configured = process.env.FEEDBACK_DIR
  return configured
    ? resolve(configured)
    : resolve(import.meta.dir, '../../data/feedback')
}

function ensureFeedbackDir(dir: string): void {
  if (existsSync(dir)) return
  try {
    mkdirSync(dir, { recursive: true })
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code === 'EEXIST' && existsSync(dir)) {
      return
    }
    throw cause
  }
}

const SCREENSHOT_RE =
  /^data:image\/(?:jpeg|png|webp);base64,([A-Za-z0-9+/=\r\n]+)$/i

/**
 * La captura llega como data URL, se recodifica a WebP (nunca se guardan los
 * bytes que manda el cliente) y queda en disco con el nombre del feedback.
 * Devuelve el nombre guardado o null si no vale; quien llama decide si eso es
 * un aviso o un error, porque el feedback en sí ya se guardó.
 */
export async function saveScreenshot(
  feedbackId: string,
  dataUrl: string,
): Promise<string | null> {
  if (dataUrl.length > MAX_SCREENSHOT_DATA_URL) return null
  const match = SCREENSHOT_RE.exec(dataUrl)
  if (!match?.[1]) return null

  const bytes = Buffer.from(match[1], 'base64')
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_SCREENSHOT_BYTES)
    return null

  const optimized = await optimizeImage(bytes, {
    maxWidth: 1280,
    maxHeight: 1600,
    quality: 60,
    maxBytes: MAX_SCREENSHOT_BYTES,
    timeoutMs: 10_000,
  })
  if (!optimized.ok) return null

  const hash = createHash('sha256')
    .update(optimized.bytes)
    .digest('hex')
    .slice(0, 12)
  const name = `${feedbackId}-${hash}.webp`
  const dir = feedbackDir()
  ensureFeedbackDir(dir)
  writeFileSync(join(dir, name), optimized.bytes)
  return name
}

/** Los bytes WebP ya recodificados de la captura, si el feedback tiene una y el archivo está. */
export function screenshotFor(feedbackId: string): Uint8Array | null {
  const row = rowById(feedbackId)
  if (!row?.screenshot) return null
  const name = row.screenshot.split(/[\\/]/).pop() ?? ''
  if (!name || name === '.' || name === '..') return null
  const path = join(feedbackDir(), name)
  if (!existsSync(path)) return null
  return readFileSync(path)
}

export const feedback = new Elysia().post(
  '/api/feedback',
  async ({ body, cookie, status }) => {
    const message = clean(body.message, MAX_FEEDBACK_MESSAGE)
    if (message === '') {
      return status(422, { error: 'el comentario no puede estar vacío' })
    }
    const url = clean(body.url, MAX_URL)
    const user = users.sessionUser(sessionToken(cookie as CookieJar))
    const userId = user?.id ?? null
    const duplicate = openDuplicate(message, url, userId)
    if (duplicate) {
      return status(200, { ok: true, id: duplicate.id, duplicate: true })
    }
    const created = create({
      kind: body.kind,
      message,
      url,
      contact: body.contact,
      element: body.element,
      context: sanitizeContext(body.context),
      userId,
    })

    if (body.screenshot) {
      try {
        const filename = await saveScreenshot(created.id, body.screenshot)
        if (filename) {
          setScreenshot(created.id, filename)
        } else {
          console.warn('[feedback] captura descartada: no es una imagen válida')
        }
      } catch (cause) {
        console.warn('[feedback] captura descartada:', cause)
      }
    }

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
      context: t.Optional(t.Any()),
      screenshot: t.Optional(t.String({ maxLength: MAX_SCREENSHOT_DATA_URL })),
    }),
  },
)
