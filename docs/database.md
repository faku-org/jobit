# Base de datos

SQLite con `bun:sqlite`. El archivo va en `data/jobit.db` (`DB_FILE` para
moverlo). WAL activado para que una lectura no bloquee una escritura, y claves
foráneas en cascada.

## Tablas

| Tabla                                               | Qué guarda                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `companies`                                         | Empresas: nombre, slug, contacto, perfil (logo, banner, bajada, tamaño, color de marca y destacados en JSON), privacidad y estado del dominio.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `company_accounts`                                  | La contraseña (argon2id), el secreto TOTP (el activo y el pendiente de un cambio), y si la cuenta está desactivada.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `company_sessions`                                  | Sesiones de empresa (solo el sha256 del token).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `company_emails`                                    | Correos de facturación, contacto, soporte y recuperación, con su token de verificación.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `company_members`                                   | Usuarios de JobIt designados como parte de una empresa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `company_recovery_codes`                            | Códigos de respaldo del 2FA de empresa (hasheados).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `company_resets`                                    | El enlace de recuperación por correo (token hasheado).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `company_password_codes`                            | El código de correo del cambio de contraseña.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `offers`                                            | Ofertas propias de las empresas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `offer_daily`                                       | Vistas, clics al aviso y postulaciones confirmadas por oferta y por día.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `company_alert_settings`                            | Si la empresa quiere las alertas por correo (sin fila, sí).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `alert_sent`                                        | Qué alerta salió, de qué oferta y qué día: vuelve idempotente al disparador.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `users`                                             | Cuentas de usuario (quien publica servicios).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `user_sessions`, `user_recovery_codes`, `user_sync` | Sesiones, códigos y sync de esas cuentas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `device_pairings`, `device_sync`                    | Sync de dispositivos sin cuenta: el emparejamiento (vence en 5 minutos y se borra al usarse) y el blob cifrado por `sha256(token)`. Sin ninguna columna que los una a una cuenta.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `admins`                                            | Cuentas del panel: `username` único, hash argon2id, `totp_secret_enc` (cifrado, no admite nulo), `invited_by` y `revoked_at`. Una cuenta revocada queda en la tabla.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `admin_invites`                                     | Invitaciones: solo el `sha256` del token, `created_by`, `expires_at` (48 h) y `used_at`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `admin_sessions`                                    | Sesiones del panel de administración. `admin_id` llegó después y se agrega en `migrate()`: las sesiones sin él (las de antes de las cuentas) se borran al migrar.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `company_ai`                                        | Plan de IA de la empresa (hasta qué día) y sus claves propias cifradas (BYOK).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `offer_video`                                       | Guion del video de un puesto, si hay audio y si está publicado. El audio es un archivo en disco.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `api_keys`                                          | Claves de API pública: etiqueta, plan (`free`/`paid`) y solo el `sha256` de la clave, nunca la clave. El uso no se guarda (contadores en memoria). Ver [`api.md`](api.md).                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `feedback`                                          | Feedback de quien usa la app: tipo, comentario, contacto y página opcionales, elemento marcado (selector, etiqueta, rol, texto y rectángulo) y estado (`open`, `in_progress`, `resolved` o `dismissed`). Puede atarse a la cuenta si venía con sesión (`user_id`, `SET NULL` al borrar la cuenta), guardar un contexto reciente acotado en `context` (JSON: título, viewport, scroll y últimas acciones) y el nombre de la captura ya recodificada a WebP en disco (`screenshot`, en `data/feedback`, configurable con `FEEDBACK_DIR`). Sin IP ni user agent. Las columnas llegaron por `migrate()`. |
| `feedback_comments`                                 | Comentarios del panel sobre un feedback: autor (nombre de usuario admin al momento de comentar), texto y fecha. Al borrar el feedback se borran con él (`ON DELETE CASCADE`).                                                                                                                                                                                                                                                                                                                                                                                                                        |

El JSON del scraper **no** está acá: se reescribe entero en cada corrida y no
tiene transacciones, así que vive aparte.

## Migraciones

El esquema se crea con `CREATE TABLE IF NOT EXISTS` en `api/src/db.ts`. Para
columnas **agregadas después** de que una tabla existe, hay un `migrate()` que
mira `PRAGMA table_info` y hace `ALTER TABLE ADD COLUMN` una sola vez, sin
perder filas. Agregar un campo es:

1. Sumarlo al `CREATE TABLE` (para bases nuevas).
2. Sumarlo a `migrate()` (para bases que ya existen).

Los tests usan `:memory:` y no tocan el archivo real.

## Inspeccionar

```bash
sqlite3 data/jobit.db ".tables"
sqlite3 data/jobit.db "SELECT name, status FROM companies;"
sqlite3 data/jobit.db "PRAGMA table_info(companies);"
```

## Respaldo

El archivo y sus `-wal`/`-shm`. Con la API corriendo, lo correcto es el comando
de SQLite y no copiar el archivo a mano:

```bash
sqlite3 data/jobit.db ".backup 'respaldo.db'"
```

Guardá también `data/secret.key`, junto con la base: sin esa clave no se
pueden descifrar los secretos TOTP ni los emails (ni las claves BYOK, las
postulaciones o el sync, que van cifrados con la misma clave).

La clave mide 32 bytes, en base64, base64url o hex de 64 caracteres. Al
arrancar, la API la genera sola en `JOBIT_SECRET_KEY_FILE` (por defecto,
`secret.key` junto a la base) solo si falta **y** ninguna columna cifrada
tiene datos todavía; la escritura es atómica (temporal + link, modo 600) y
una clave existente nunca se sobrescribe. Si ya hay datos cifrados y la
clave falta, es inválida o no descifra una muestra de cada columna poblada
(`admins.totp_secret_enc`, `users.email_enc`/`totp_secret_enc`/
`email_pending_enc`, `user_sync.payload_enc`,
`company_accounts.totp_secret_enc`/`totp_pending_enc`,
`company_ai.byok_*_enc`, `applications.answers`/`message`,
`application_messages.body`), la API se niega a arrancar y apunta a este
respaldo. Para verificar la clave contra la base sin arrancar (y sin generar
nada):

```bash
bun run --cwd api key:check
```

## Empezar de cero (desarrollo)

```bash
rm -f data/jobit.db data/jobit.db-wal data/jobit.db-shm
```

Se vuelve a crear sola en el próximo arranque.
