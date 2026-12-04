import type { Database } from 'bun:sqlite'
import { db } from '../db.ts'

/**
 * Las tablas de las herramientas de IA. Viven acá y no en el SCHEMA de db.ts:
 * se crean la primera vez que algo de `ai/` toca la base (`CREATE TABLE IF NOT
 * EXISTS`, así que repetirlo no cuesta nada), y la conexión que ya existía no
 * necesita ningún cambio.
 *
 * - `company_ai`: el plan de la empresa (hasta qué día, inclusive) y, si trajo
 *   la suya, sus claves propias cifradas (BYOK). Nunca se guardan en claro.
 * - `offer_video`: el video de presentación de un puesto. Guarda el guion y si
 *   hay audio y si está publicado; el audio en sí es un archivo en disco. No
 *   guarda nada de quien lo ve.
 */
const SQL = `
CREATE TABLE IF NOT EXISTS company_ai (
  company_id     TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  plan_until     TEXT NOT NULL DEFAULT '',
  byok_text_enc  TEXT NOT NULL DEFAULT '',
  byok_voice_enc TEXT NOT NULL DEFAULT '',
  updated_at     TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS offer_video (
  offer_id     TEXT PRIMARY KEY REFERENCES offers(id) ON DELETE CASCADE,
  company_id   TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  script       TEXT NOT NULL DEFAULT '',
  has_audio    INTEGER NOT NULL DEFAULT 0,
  published    INTEGER NOT NULL DEFAULT 0,
  text_model   TEXT NOT NULL DEFAULT '',
  voice_model  TEXT NOT NULL DEFAULT '',
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL,
  published_at TEXT NOT NULL DEFAULT ''
);
`

/** La conexión para la que ya se corrió el SQL: los tests abren una base nueva
 * por archivo y cada una necesita sus tablas. */
let prepared: Database | null = null

export function aiDb(): Database {
  const database = db()
  if (prepared !== database) {
    database.run(SQL)
    prepared = database
  }
  return database
}
