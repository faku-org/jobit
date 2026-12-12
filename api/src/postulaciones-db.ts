import type { Database } from 'bun:sqlite'
import { db } from './db.ts'

/**
 * Las tablas de las postulaciones. Viven acá y no en `db.ts` para no pisar a
 * las otras sesiones que tocan ese archivo; se crean la primera vez que se
 * usan (idempotente) sobre la misma conexión.
 *
 * Zero Data Policy: ninguna columna lleva hora, IP ni user agent. Las fechas
 * son el día (`YYYY-MM-DD`) y el orden de los mensajes lo da el rowid.
 * Lo que dice cada persona (respuestas y mensajes) se guarda cifrado con
 * `crypto.ts`; el servidor nunca lo deja en claro en disco.
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS offer_questions (
  offer_id   TEXT PRIMARY KEY REFERENCES offers(id) ON DELETE CASCADE,
  questions  TEXT NOT NULL,
  updated_on TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS applications (
  id          TEXT PRIMARY KEY,
  offer_id    TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  answers     TEXT NOT NULL,
  message     TEXT NOT NULL,
  created_on  TEXT NOT NULL,
  proposed_by TEXT NOT NULL DEFAULT '',
  kept        INTEGER NOT NULL DEFAULT 0,
  blocked_by  TEXT NOT NULL DEFAULT '',
  UNIQUE (offer_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_applications_offer ON applications (offer_id);
CREATE INDEX IF NOT EXISTS idx_applications_user ON applications (user_id);

CREATE TABLE IF NOT EXISTS application_messages (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  side           TEXT NOT NULL,
  body           TEXT NOT NULL,
  sent_on        TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_application_messages_app
  ON application_messages (application_id);

CREATE TABLE IF NOT EXISTS application_notices (
  id         TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_id   TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL,
  created_on TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_application_notices_user
  ON application_notices (user_id);

CREATE TABLE IF NOT EXISTS conversation_reports (
  id         TEXT PRIMARY KEY,
  side       TEXT NOT NULL,
  reason     TEXT NOT NULL,
  text_hash  TEXT NOT NULL,
  created_on TEXT NOT NULL
);
`

const ready = new WeakSet<Database>()

/** La conexión de siempre, con las tablas de las postulaciones ya creadas. */
export function pdb(): Database {
  const database = db()
  if (!ready.has(database)) {
    database.exec(SCHEMA)
    ready.add(database)
  }
  return database
}

/** El día, sin hora: es lo único que se guarda de cuándo pasó algo. */
export const dayOf = (now: Date = new Date()): string =>
  now.toISOString().slice(0, 10)
