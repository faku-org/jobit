import { purgeExpired } from './applications.ts'
import { closeDb } from './db.ts'

/**
 * Borra las postulaciones vencidas: las de ofertas cerradas hace más de 30 días
 * (salvo las conversaciones que las dos puntas acordaron conservar) y los avisos
 * viejos. Es un proceso aparte, como `embed-backfill.ts`: lo dispara un timer de
 * systemd una vez por día (`deploy/jobit-purge.timer`) con
 * `bun run --cwd api purge`. Idempotente: correrlo dos veces no borra más.
 */
if (import.meta.main) {
  const deleted = purgeExpired()
  console.log(`[jobit] postulaciones vencidas borradas: ${deleted}`)
  closeDb()
}
