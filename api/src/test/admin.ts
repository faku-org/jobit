import { createSession } from '../auth.ts'
import { db } from '../db.ts'

/**
 * Un admin ya creado y con sesión abierta, para los tests que no son del
 * ingreso sino de lo que el panel hace una vez adentro. Inserta la cuenta
 * directo: la contraseña y el secreto del segundo paso no son reales, así que
 * esta cuenta no sirve para iniciar sesión por la API, solo para la cookie.
 */
export interface SeededAdmin {
  id: string
  username: string
  /** Lista para mandar de vuelta: `jobit_admin=<token>`. */
  cookie: string
}

export function seedAdmin(username?: string): SeededAdmin {
  const id = crypto.randomUUID()
  const name = username ?? `admin-${id.slice(0, 8)}`

  db().run(
    `INSERT INTO admins (id, username, password_hash, totp_secret_enc, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, name, 'no-es-un-hash', 'no-es-un-secreto', new Date().toISOString()],
  )
  const session = createSession(id)
  return { id, username: name, cookie: `jobit_admin=${session.token}` }
}
