import { Database } from 'bun:sqlite'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { migrateMetrics } from './db-metrics.ts'

/**
 * Everything the board itself is stays in the scraper's JSON: it is rebuilt
 * whole on every run and nothing in the app writes to it. This file is for
 * what the app owns instead, starting with the companies somebody has to
 * approve before they can publish.
 */
export const IN_MEMORY = ':memory:'

/** `:memory:` no es una ruta y resolverlo la rompe, sobre todo en Windows,
 * donde los dos puntos no van en un nombre de archivo. */
export const dbFilePath = (): string => {
  const configured = process.env.DB_FILE
  if (!configured) return resolve(import.meta.dir, '../../data/jobit.db')
  return configured === IN_MEMORY ? IN_MEMORY : resolve(configured)
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS companies (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  email       TEXT NOT NULL DEFAULT '',
  website     TEXT NOT NULL DEFAULT '',
  phone       TEXT NOT NULL DEFAULT '',
  phone_country TEXT NOT NULL DEFAULT '',
  logo        TEXT NOT NULL DEFAULT '',
  banner      TEXT NOT NULL DEFAULT '',
  tagline     TEXT NOT NULL DEFAULT '',
  size        TEXT NOT NULL DEFAULT '',
  brand_color TEXT NOT NULL DEFAULT '',
  highlights  TEXT NOT NULL DEFAULT '[]',
  socials     TEXT NOT NULL DEFAULT '{}',
  privacy     TEXT NOT NULL DEFAULT '{}',
  website_token      TEXT NOT NULL DEFAULT '',
  website_verified   INTEGER NOT NULL DEFAULT 0,
  website_checked_at TEXT NOT NULL DEFAULT '',
  status      TEXT NOT NULL DEFAULT 'pending',
  notes       TEXT NOT NULL DEFAULT '',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS companies_status ON companies (status, name);

/* Las ofertas que se publican acá, no las que scrapea el worker. Borrar la
   empresa se lleva las suyas: no tienen sentido sin ella. */
CREATE TABLE IF NOT EXISTS offers (
  id                   TEXT PRIMARY KEY,
  company_id           TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  title                TEXT NOT NULL,
  description          TEXT NOT NULL DEFAULT '',
  requirements         TEXT NOT NULL DEFAULT '',
  category             TEXT NOT NULL DEFAULT 'otros',
  department           TEXT NOT NULL DEFAULT '',
  city                 TEXT NOT NULL DEFAULT '',
  level                TEXT NOT NULL DEFAULT '',
  remote               TEXT NOT NULL DEFAULT '',
  job_type             TEXT NOT NULL DEFAULT '',
  salary_min           INTEGER,
  salary_max           INTEGER,
  no_experience        INTEGER NOT NULL DEFAULT 0,
  experience_years_min INTEGER,
  closes_at            TEXT NOT NULL DEFAULT '',
  apply_url            TEXT NOT NULL DEFAULT '',
  status               TEXT NOT NULL DEFAULT 'draft',
  created_at           TEXT NOT NULL,
  updated_at           TEXT NOT NULL,
  published_at         TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS offers_feed ON offers (status, published_at DESC);
CREATE INDEX IF NOT EXISTS offers_company ON offers (company_id);

/* Las cuentas del panel de administración. El segundo paso es obligatorio, así
   que el secreto TOTP no admite nulo (y va cifrado). Una cuenta revocada queda
   en la tabla para que se vea quién invitó a quién; no inicia sesión. */
CREATE TABLE IF NOT EXISTS admins (
  id              TEXT PRIMARY KEY,
  username        TEXT NOT NULL UNIQUE,
  password_hash   TEXT NOT NULL,
  totp_secret_enc TEXT NOT NULL,
  created_at      TEXT NOT NULL,
  invited_by      TEXT,
  revoked_at      TEXT
);

/* Las invitaciones: solo el sha256 del token, 48 horas, un solo uso. */
CREATE TABLE IF NOT EXISTS admin_invites (
  token_hash  TEXT PRIMARY KEY,
  created_by  TEXT NOT NULL REFERENCES admins(id),
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  used_at     TEXT
);

/* El token nunca se guarda: solo su sha256, así que una copia de la base no
   alcanza para hacerse pasar por una sesión abierta. admin_id llegó después
   (ver migrate): una sesión sin él no pertenece a nadie y no vale. */
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash  TEXT PRIMARY KEY,
  admin_id    TEXT REFERENCES admins(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  last_seen   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS admin_sessions_expiry ON admin_sessions (expires_at);

/* Quien publica un servicio. Nada de esto se cruza con el admin: son dos
   sesiones distintas y ninguna sirve para la otra. El email es opcional y va
   cifrado porque solo existe para recuperar la cuenta; el secreto TOTP, por la
   misma razón, tampoco se guarda en claro. */
CREATE TABLE IF NOT EXISTS users (
  id              TEXT PRIMARY KEY,
  handle          TEXT NOT NULL UNIQUE,
  display_name    TEXT NOT NULL,
  password_hash   TEXT NOT NULL,
  email_enc       TEXT,
  totp_secret_enc TEXT,
  totp_enabled    INTEGER NOT NULL DEFAULT 0,
  status          TEXT NOT NULL DEFAULT 'active',
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL,
  /* El correo no cuenta hasta que se confirma: el nuevo espera cifrado en
     email_pending_enc con un código de seis cifras (solo su sha256), 15 minutos
     y cinco intentos. email_enc es siempre el último confirmado. */
  email_verified_at  TEXT NOT NULL DEFAULT '',
  email_pending_enc  TEXT,
  email_code_hash    TEXT NOT NULL DEFAULT '',
  email_code_expires TEXT NOT NULL DEFAULT '',
  email_code_tries   INTEGER NOT NULL DEFAULT 0,
  /* Qué versión de los Términos y la Política aceptó al crear la cuenta y qué
     día (ver legal.ts). Vacío en las cuentas anteriores. */
  terms_version      TEXT NOT NULL DEFAULT '',
  terms_accepted_on  TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS users_handle ON users (handle);

/* Igual que admin_sessions: solo el sha256 del token, nunca el token. */
CREATE TABLE IF NOT EXISTS user_sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  last_seen   TEXT NOT NULL,
  /* La lista de dispositivos: navegador y sistema ya resumidos (nunca el user
     agent), el país del edge (nunca la IP) y el nombre que puso la persona.
     Viven lo que vive la sesión: se van al cerrarla o al vencer. */
  browser     TEXT NOT NULL DEFAULT '',
  os          TEXT NOT NULL DEFAULT '',
  country     TEXT NOT NULL DEFAULT '',
  label       TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS user_sessions_expiry ON user_sessions (expires_at);
CREATE INDEX IF NOT EXISTS user_sessions_user ON user_sessions (user_id);

/* Los códigos de respaldo se guardan hasheados y se muestran una sola vez. */
CREATE TABLE IF NOT EXISTS user_recovery_codes (
  user_id   TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  used_at   TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (user_id, code_hash)
);

/* Lo que alguien eligió llevar de un navegador a otro. Es un JSON opaco para el
   servidor y va cifrado en reposo, igual que el email: sin clave configurada el
   sync queda apagado. Se borra solo cuando se borra la cuenta. */
CREATE TABLE IF NOT EXISTS user_sync (
  user_id     TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  payload_enc TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

/* Sincronizar dispositivos sin cuenta (docs/sync-dispositivos.md). Nada de esto
   toca users ni user_sync, y nada es legible: blob y wrapped llegan cifrados
   del navegador con claves que el servidor no tiene. Solo se guarda el sha256
   de lo que autoriza. day es AAAA-MM-DD, nunca la hora. */
CREATE TABLE IF NOT EXISTS device_pairings (
  lookup_hash TEXT PRIMARY KEY,
  wrapped     TEXT NOT NULL,
  expires_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS device_sync (
  token_hash TEXT PRIMARY KEY,
  blob       TEXT NOT NULL,
  version    INTEGER NOT NULL DEFAULT 1,
  day        TEXT NOT NULL
);

/* Lo que alguien ofrece hacer, que no es una oferta de empleo y no entra en
   /api/jobs. Borrar la cuenta se lleva sus servicios: no tienen sentido sin
   quien los presta.

   rating_avg y rating_count los escribe la calificación y acá solo se leen.
   Nada llega a 'published' sin pasar por moderación. */
CREATE TABLE IF NOT EXISTS services (
  id                TEXT PRIMARY KEY,
  user_id           TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title             TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  summary           TEXT NOT NULL DEFAULT '',
  description       TEXT NOT NULL DEFAULT '',
  category          TEXT NOT NULL DEFAULT 'otros',
  department        TEXT NOT NULL DEFAULT '',
  city              TEXT NOT NULL DEFAULT '',
  remote            TEXT NOT NULL DEFAULT '',
  fixed_price       INTEGER NOT NULL DEFAULT 0,
  work_style        TEXT NOT NULL DEFAULT '',
  experience_years  INTEGER,
  availability_note TEXT NOT NULL DEFAULT '',
  response_time     TEXT NOT NULL DEFAULT '',
  status            TEXT NOT NULL DEFAULT 'draft',
  rating_avg        REAL NOT NULL DEFAULT 0,
  rating_count      INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL,
  published_at      TEXT NOT NULL DEFAULT ''
  /* boost_until y boost_kind no están acá: las agrega ADDITIVE_COLUMNS, que
     también cubre las bases que ya existen. */
);

CREATE INDEX IF NOT EXISTS services_feed ON services (status, published_at DESC);
CREATE INDEX IF NOT EXISTS services_user ON services (user_id);
CREATE INDEX IF NOT EXISTS services_category ON services (status, category);

/* El orden es la prioridad que le da quien publica, no un detalle de cómo se
   dibuja. */
CREATE TABLE IF NOT EXISTS service_skills (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  skill      TEXT NOT NULL,
  position   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (service_id, skill)
);

/* Los extras no son otra tabla: son filas con kind = 'extra'. Se muestran
   distinto y son lo mismo. El monto se guarda como se publicó y no se
   convierte nunca. */
CREATE TABLE IF NOT EXISTS service_prices (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL DEFAULT 'base',
  label      TEXT NOT NULL DEFAULT '',
  amount     INTEGER NOT NULL DEFAULT 0,
  currency   TEXT NOT NULL DEFAULT 'UYU',
  unit       TEXT NOT NULL DEFAULT '',
  notes      TEXT NOT NULL DEFAULT '',
  position   INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS service_prices_service ON service_prices (service_id);

/* "from" y "to" son palabras reservadas en SQL, así que las columnas llevan
   el sufijo. Las horas son HH:MM y el día es 0 (domingo) a 6. */
CREATE TABLE IF NOT EXISTS service_hours (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  weekday    INTEGER NOT NULL,
  from_time  TEXT NOT NULL,
  to_time    TEXT NOT NULL,
  PRIMARY KEY (service_id, weekday, from_time)
);

/* Lo que dijo el filtro la última vez que el servicio pidió publicarse. El
   puntaje ordena la cola y los motivos la explican; decidir sigue siendo de
   una persona, salvo lo inequívoco. */
CREATE TABLE IF NOT EXISTS moderation_reviews (
  service_id TEXT PRIMARY KEY REFERENCES services(id) ON DELETE CASCADE,
  score      INTEGER NOT NULL DEFAULT 0,
  reasons    TEXT NOT NULL DEFAULT '[]',
  decision   TEXT NOT NULL DEFAULT 'queue',
  decided_by TEXT NOT NULL DEFAULT '',
  decided_at TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS moderation_reviews_score ON moderation_reviews (score DESC);

/* Para reconocer que el mismo contenido volvió hace falta acordarse de lo
   rechazado. Se guarda el hash del texto y su firma MinHash, que no se puede
   volver texto: alcanza para el dedupe y no deja el contenido de nadie
   guardado en una tabla de descartes. */
CREATE TABLE IF NOT EXISTS moderation_prints (
  text_hash  TEXT PRIMARY KEY,
  service_id TEXT NOT NULL DEFAULT '',
  kind       TEXT NOT NULL,
  signature  TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS moderation_prints_kind ON moderation_prints (kind);

/* La denuncia desde la ficha pública, que alimenta la misma cola. Sin quién
   denunció: un motivo de una lista corta y el día. */
CREATE TABLE IF NOT EXISTS service_reports (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  reason     TEXT NOT NULL,
  created_at TEXT NOT NULL,
  handled    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS service_reports_service ON service_reports (service_id, handled);

/* La calificación: un voto por persona y por servicio, y nadie se califica a
   sí mismo (lo revisa el modelo, que es quien sabe de quién es el servicio).

   Borrar la cuenta no borra la reseña, le saca el autor: la nota es de un
   tercero y sigue valiendo. Por eso el autor es SET NULL y no CASCADE, y por
   eso el UNIQUE tolera varias filas sin autor, que en SQLite son distintas
   entre sí.

   created_at es el día, como todo el resto: la hora exacta de una acción es
   un dato que correlaciona personas.

   La respuesta de quien publica es una sola: esto no es un hilo. Y edited
   marca la única corrección que se permite. */
CREATE TABLE IF NOT EXISTS service_reviews (
  id             TEXT PRIMARY KEY,
  service_id     TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  author_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  rating         INTEGER NOT NULL,
  comment        TEXT NOT NULL DEFAULT '',
  reply          TEXT NOT NULL DEFAULT '',
  status         TEXT NOT NULL DEFAULT 'visible',
  edited         INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL,
  UNIQUE (service_id, author_user_id)
);

CREATE INDEX IF NOT EXISTS service_reviews_service ON service_reviews (service_id, status);

/* Denunciar una reseña va a la misma cola que denunciar el servicio, pero en
   su propia tabla: el servicio se sigue viendo y lo que hay que mirar es una
   fila de adentro. Tampoco guarda quién denunció. */
CREATE TABLE IF NOT EXISTS review_reports (
  review_id  TEXT NOT NULL REFERENCES service_reviews(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  reason     TEXT NOT NULL,
  created_at TEXT NOT NULL,
  handled    INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS review_reports_service ON review_reports (service_id, handled);
/* La cuenta de una empresa. Va en su propia tabla y no como columnas de
   companies para no tener que migrar la que ya existe en producción: la
   empresa la crea el admin o se autoregistra, y esto es solo lo que la deja
   entrar. Sin fila acá, la empresa existe pero nadie puede loguearse.

   El segundo paso (TOTP) es obligatorio para las empresas, así que el secreto
   va cifrado igual que el de las cuentas de usuario. */
CREATE TABLE IF NOT EXISTS company_accounts (
  company_id    TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  totp_secret_enc TEXT,
  /** El secreto de un cambio de 2FA, mientras espera el código que lo confirma:
   * así el segundo paso viejo sigue activo hasta que el nuevo anda. */
  totp_pending_enc TEXT,
  totp_enabled  INTEGER NOT NULL DEFAULT 0,
  /** Vacío es activa. Con fecha, la cuenta está desactivada y se vuelve por el
   * correo de recuperación. */
  deactivated_at TEXT NOT NULL DEFAULT '',
  /** Igual que en users: qué versión de los textos aceptó y qué día. */
  terms_version TEXT NOT NULL DEFAULT '',
  terms_accepted_on TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);

/* El enlace de recuperación por correo. Uno solo por empresa y de un rato: el
   token se guarda hasheado, igual que todos los demás. */
CREATE TABLE IF NOT EXISTS company_resets (
  company_id TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

/* El código de seis dígitos que confirma un cambio de contraseña, además del
   segundo paso. Va hasheado y vence rápido. */
CREATE TABLE IF NOT EXISTS company_password_codes (
  company_id TEXT PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  code_hash  TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

/* Los correos de la empresa —facturación, contacto y soporte—, cada uno con su
   verificación. kind es uno de los tipos y la fila se pisa al cambiarlo: una
   empresa tiene uno de cada. El token se guarda hasheado y se manda una sola
   vez por correo. */
CREATE TABLE IF NOT EXISTS company_emails (
  company_id    TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  kind          TEXT NOT NULL,
  email         TEXT NOT NULL DEFAULT '',
  verified      INTEGER NOT NULL DEFAULT 0,
  token_hash    TEXT NOT NULL DEFAULT '',
  token_expires TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (company_id, kind)
);

/* Quiénes de JobIt forman parte de la empresa. Es solo la designación: la
   persona no entra al panel ni publica por estar acá. */
CREATE TABLE IF NOT EXISTS company_members (
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  PRIMARY KEY (company_id, user_id)
);

CREATE INDEX IF NOT EXISTS company_members_user ON company_members (user_id);

/* El respaldo del segundo paso de la empresa, igual que el de las cuentas de
   usuario: hasheado y de un solo uso. */
CREATE TABLE IF NOT EXISTS company_recovery_codes (
  company_id TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  code_hash  TEXT NOT NULL,
  used_at    TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (company_id, code_hash)
);

/* Misma regla que el resto: solo el sha256 del token, nunca el token. */
CREATE TABLE IF NOT EXISTS company_sessions (
  token_hash  TEXT PRIMARY KEY,
  company_id  TEXT NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_at  TEXT NOT NULL,
  expires_at  TEXT NOT NULL,
  last_seen   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS company_sessions_expiry ON company_sessions (expires_at);
CREATE INDEX IF NOT EXISTS company_sessions_company ON company_sessions (company_id);

/* Lo que ve quien publica: contadores agregados por oferta y por día, nunca
   una fila por visita. Es la única forma de mostrar métricas sin empezar a
   saber quién miró: el contador dice cuántas veces, no de quién. */
CREATE TABLE IF NOT EXISTS offer_daily (
  offer_id  TEXT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  day       TEXT NOT NULL,
  views     INTEGER NOT NULL DEFAULT 0,
  applies   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (offer_id, day)
);

CREATE INDEX IF NOT EXISTS offer_daily_offer ON offer_daily (offer_id);

/* Lo mismo para servicios: "este servicio se vio N veces el 12 de marzo y lo
   contactaron M". Sin user_id, sin sesión y sin hora: el dueño ve cuántas
   veces, el sistema no sabe de quién. */
CREATE TABLE IF NOT EXISTS service_daily (
  service_id TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  day        TEXT NOT NULL,
  views      INTEGER NOT NULL DEFAULT 0,
  contacts   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (service_id, day)
);

CREATE INDEX IF NOT EXISTS service_daily_service ON service_daily (service_id);

/* Los vectores para la búsqueda semántica. Viven acá y no en el JSON del
   scraper porque son caros de calcular: el worker reescribe su archivo entero
   en cada corrida y se llevaría puesto el trabajo de embeber. Un vector por
   oferta del modelo vigente, sin clave foránea a offers: el tablero mezcla las
   ofertas propias con las scrapeadas, y estas últimas no están en esa tabla. */
CREATE TABLE IF NOT EXISTS offer_embeddings (
  offer_id   TEXT PRIMARY KEY,
  model      TEXT NOT NULL,
  dim        INTEGER NOT NULL,
  vec        BLOB NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS offer_embeddings_model ON offer_embeddings (model);

/* Las herramientas de IA (api/src/ai). company_ai guarda hasta qué día vale
   el plan de la empresa y, si trajo las suyas, sus claves cifradas (BYOK):
   nunca en claro. offer_video guarda el guion del video de un puesto, si hay
   audio y si está publicado; el audio es un archivo en disco y no guarda nada
   de quien lo ve. */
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
/* Claves de API pública (#9, ver api-keys.ts). La clave en claro se muestra una
   sola vez al crearla: acá queda solo su sha256, nunca la clave. El uso no se
   guarda: los contadores por clave viven en memoria (limit.ts), sin registro
   por persona. revoked_at vacío es activa, como deactivated_at en
   company_accounts. Tabla nueva: alcanza con CREATE TABLE IF NOT EXISTS; sin
   columnas aditivas porque no existe antes. */
CREATE TABLE IF NOT EXISTS api_keys (
  id         TEXT PRIMARY KEY,
  key_hash   TEXT NOT NULL UNIQUE,
  label      TEXT NOT NULL DEFAULT '',
  plan       TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL,
  revoked_at TEXT NOT NULL DEFAULT ''
);


/* Órdenes de pago (#33). Solo qué se compró, por cuánto y en qué jurisdicción:
   quién pagó lo sabe la pasarela (Zero Data, ver payments.ts). external_id es
   el id del proveedor y va con provider, nunca solo. Tabla nueva: alcanza con
   CREATE TABLE IF NOT EXISTS; sin columnas aditivas porque no existe antes. */
CREATE TABLE IF NOT EXISTS payment_orders (
  id               TEXT PRIMARY KEY,
  provider         TEXT NOT NULL,
  external_id      TEXT,
  service_id       TEXT NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  item_kind        TEXT NOT NULL,
  days             INTEGER NOT NULL,
  amount_value     INTEGER NOT NULL,
  currency         TEXT NOT NULL,
  rate_pair        TEXT,
  rate_value       REAL,
  rate_day         TEXT,
  provider_country TEXT NOT NULL,
  customer_country TEXT NOT NULL,
  regime           TEXT NOT NULL,
  tax_rate         REAL NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending',
  day              TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS payment_orders_external ON payment_orders (provider, external_id);
CREATE INDEX IF NOT EXISTS payment_orders_service ON payment_orders (service_id);

/* Órdenes del destacado de una oferta de empleo (#399). Aparte porque
   payment_orders exige un servicio. Sin claves foráneas a propósito: borrar la
   oferta no puede borrar el registro de lo que se cobró. */
CREATE TABLE IF NOT EXISTS offer_orders (
  id               TEXT PRIMARY KEY,
  provider         TEXT NOT NULL,
  external_id      TEXT,
  offer_id         TEXT NOT NULL,
  company_id       TEXT NOT NULL,
  item_kind        TEXT NOT NULL,
  days             INTEGER NOT NULL,
  amount_value     INTEGER NOT NULL,
  currency         TEXT NOT NULL,
  rate_pair        TEXT,
  rate_value       REAL,
  rate_day         TEXT,
  provider_country TEXT NOT NULL,
  customer_country TEXT NOT NULL,
  regime           TEXT NOT NULL,
  tax_rate         REAL NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending',
  day              TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS offer_orders_external ON offer_orders (provider, external_id);

/* Feedback de quien usa la app: bugs, ideas u otras cosas, opcionalmente con
   el elemento de la página señalado. Lo escribe la persona a propósito (no
   es una categoría de privacidad) y no guarda IP ni user agent. Tabla nueva:
   alcanza con CREATE TABLE IF NOT EXISTS. */
CREATE TABLE IF NOT EXISTS feedback (
  id         TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  message    TEXT NOT NULL,
  contact    TEXT NOT NULL DEFAULT '',
  url        TEXT NOT NULL DEFAULT '',
  selector   TEXT NOT NULL DEFAULT '',
  element    TEXT NOT NULL DEFAULT '',
  role       TEXT NOT NULL DEFAULT '',
  tag        TEXT NOT NULL DEFAULT '',
  text       TEXT NOT NULL DEFAULT '',
  rect       TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  user_id    TEXT REFERENCES users(id) ON DELETE SET NULL,
  context    TEXT NOT NULL DEFAULT '',
  screenshot TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS feedback_status ON feedback (status, created_at DESC);

CREATE TABLE IF NOT EXISTS feedback_comments (
  id          TEXT PRIMARY KEY,
  feedback_id TEXT NOT NULL REFERENCES feedback(id) ON DELETE CASCADE,
  author      TEXT NOT NULL,
  body        TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS feedback_comments_feedback
  ON feedback_comments (feedback_id, created_at);

/* Clave de Treg por defecto (#265). user_plans guarda hasta qué día vale el
   plan premium de una cuenta de usuario (misma idea que company_ai.plan_until,
   pero atada a la identidad de usuario, no a la del panel ni a la empresa).
   treg_usage cuenta cuántas búsquedas con la clave compartida hizo una cuenta
   en el día (YYYY-MM-DD): nunca guarda la hora ni el texto de la consulta.
   Tablas nuevas: alcanza con CREATE TABLE IF NOT EXISTS. */
CREATE TABLE IF NOT EXISTS user_plans (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  plan_until TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS treg_usage (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     TEXT NOT NULL,
  count   INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

CREATE INDEX IF NOT EXISTS treg_usage_day ON treg_usage (day);

/* Supuestos de la economía unitaria del admin (#374): una sola fila JSON. */
CREATE TABLE IF NOT EXISTS economics_assumptions (
  id   INTEGER PRIMARY KEY CHECK (id = 1),
  data TEXT NOT NULL
);
`

/**
 * `CREATE TABLE IF NOT EXISTS` no agrega columnas a una tabla que ya existe, y
 * `services` ya está en producción. Esta lista es el único mecanismo de
 * migración: solo suma columnas con valor por defecto, nunca cambia ni borra.
 */
const ADDITIVE_COLUMNS: readonly {
  table: string
  column: string
  definition: string
}[] = [
  /* Visibilidad destacada (#33): hasta qué día (inclusive) y de qué clase.
     Vacío es "no destacado". */
  {
    table: 'services',
    column: 'boost_until',
    definition: "TEXT NOT NULL DEFAULT ''",
  },
  {
    table: 'services',
    column: 'boost_kind',
    definition: "TEXT NOT NULL DEFAULT ''",
  },
  /* Lo mismo para las ofertas de empleo (#399). */
  {
    table: 'offers',
    column: 'boost_until',
    definition: "TEXT NOT NULL DEFAULT ''",
  },
  {
    table: 'offers',
    column: 'boost_kind',
    definition: "TEXT NOT NULL DEFAULT ''",
  },
]

function addMissingColumns(database: Database): void {
  for (const { table, column, definition } of ADDITIVE_COLUMNS) {
    const present = database
      .query<{ name: string }, []>(`PRAGMA table_info(${table})`)
      .all()
      .some((existing) => existing.name === column)
    if (!present)
      database.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`)
  }
}

let handle: Database | null = null

/**
 * SQLite no agrega columnas con `CREATE TABLE IF NOT EXISTS` sobre una tabla
 * que ya existe. Las que se suman después de que la tabla está en producción
 * van por acá: se agregan una sola vez y sin perder las filas.
 */
function migrate(database: Database): void {
  const columns = (table: string): Set<string> =>
    new Set(
      database
        .query<{ name: string }, []>(`PRAGMA table_info(${table})`)
        .all()
        .map((row) => row.name),
    )

  const add = (table: string, name: string, definition: string): void => {
    if (columns(table).has(name)) return
    database.run(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`)
  }

  const profileColumns: [string, string][] = [
    ['phone', "TEXT NOT NULL DEFAULT ''"],
    ['phone_country', "TEXT NOT NULL DEFAULT ''"],
    ['logo', "TEXT NOT NULL DEFAULT ''"],
    ['banner', "TEXT NOT NULL DEFAULT ''"],
    ['tagline', "TEXT NOT NULL DEFAULT ''"],
    ['size', "TEXT NOT NULL DEFAULT ''"],
    ['brand_color', "TEXT NOT NULL DEFAULT ''"],
    ['highlights', "TEXT NOT NULL DEFAULT '[]'"],
    ['socials', "TEXT NOT NULL DEFAULT '{}'"],
    ['privacy', "TEXT NOT NULL DEFAULT '{}'"],
    ['website_token', "TEXT NOT NULL DEFAULT ''"],
    ['website_verified', 'INTEGER NOT NULL DEFAULT 0'],
    ['website_checked_at', "TEXT NOT NULL DEFAULT ''"],
  ]
  for (const [name, definition] of profileColumns)
    add('companies', name, definition)

  /* Las sesiones y el correo de las cuentas de usuario crecieron después. */
  add('user_sessions', 'browser', "TEXT NOT NULL DEFAULT ''")
  add('user_sessions', 'os', "TEXT NOT NULL DEFAULT ''")
  add('user_sessions', 'country', "TEXT NOT NULL DEFAULT ''")
  add('user_sessions', 'label', "TEXT NOT NULL DEFAULT ''")
  add('users', 'email_verified_at', "TEXT NOT NULL DEFAULT ''")
  add('users', 'email_pending_enc', 'TEXT')
  add('users', 'email_code_hash', "TEXT NOT NULL DEFAULT ''")
  add('users', 'email_code_expires', "TEXT NOT NULL DEFAULT ''")
  add('users', 'email_code_tries', 'INTEGER NOT NULL DEFAULT 0')
  add('users', 'terms_version', "TEXT NOT NULL DEFAULT ''")
  add('users', 'terms_accepted_on', "TEXT NOT NULL DEFAULT ''")

  /* El feedback puede venir de una cuenta iniciada y traer contexto y captura. */
  add('feedback', 'user_id', 'TEXT REFERENCES users(id) ON DELETE SET NULL')
  add('feedback', 'context', "TEXT NOT NULL DEFAULT ''")
  add('feedback', 'screenshot', "TEXT NOT NULL DEFAULT ''")
  /* El índice va acá y no en el SCHEMA: en una base vieja la columna todavía
     no existe cuando corre el SCHEMA, y crearlo ahí haría fallar el arranque. */
  database.run('CREATE INDEX IF NOT EXISTS feedback_user ON feedback (user_id)')

  add('company_accounts', 'totp_secret_enc', 'TEXT')
  add('company_accounts', 'totp_enabled', 'INTEGER NOT NULL DEFAULT 0')
  add('company_accounts', 'totp_pending_enc', 'TEXT')
  add('company_accounts', 'deactivated_at', "TEXT NOT NULL DEFAULT ''")
  add('company_accounts', 'terms_version', "TEXT NOT NULL DEFAULT ''")
  add('company_accounts', 'terms_accepted_on', "TEXT NOT NULL DEFAULT ''")

  /* El panel pasó de una clave única en el entorno a cuentas. Las sesiones
     abiertas antes no tienen dueño: se descartan, no se adoptan. */
  add(
    'admin_sessions',
    'admin_id',
    'TEXT REFERENCES admins(id) ON DELETE CASCADE',
  )
  database.run('DELETE FROM admin_sessions WHERE admin_id IS NULL')
}

/** Crea la carpeta solo si falta; si otro proceso la creó en el medio
 * (EEXIST) y ya existe, no es un error. En Windows/Bun el `mkdir` recursivo
 * sobre una carpeta existente puede tirar EEXIST. */
function ensureDir(dir: string): void {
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

export function db(): Database {
  if (handle) return handle

  const path = dbFilePath()
  if (path !== IN_MEMORY) ensureDir(dirname(resolve(path)))

  const database = new Database(path, { create: true })
  /** WAL keeps a read from blocking the write that the admin panel is doing. */
  database.run('PRAGMA journal_mode = WAL')
  database.run('PRAGMA foreign_keys = ON')
  database.run('PRAGMA busy_timeout = 5000')
  database.run(SCHEMA)
  addMissingColumns(database)
  migrate(database)
  migrateMetrics(database)

  handle = database
  return database
}

/** The tests drive a fresh database per file; nothing else needs this. */
export function closeDb(): void {
  handle?.close()
  handle = null
}
