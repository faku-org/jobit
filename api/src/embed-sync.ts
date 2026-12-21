import { type BackfillResult, backfill } from './embed-backfill.ts'
import { embedderModel } from './embeddings.ts'
import { loadFeed } from './feed.ts'

/**
 * Mantiene los vectores del tablero al día sin hacer esperar a nadie: el
 * backfill de un scrapeo nuevo puede tardar minutos (el embedder del VPS va en
 * CPU), así que corre en segundo plano y una sola vez por vez. Si llega otro
 * aviso mientras está en curso, al terminar vuelve a mirar el tablero para no
 * perder las ofertas que entraron en el medio. Cada tanda se guarda en su
 * transacción, así que un reinicio retoma donde quedó.
 */

let active: Promise<BackfillResult | null> | null = null
let dirty = false

const log = (message: string): void =>
  console.log(`[jobit] embeddings: ${message}`)

/** El backfill habla por cada tanda; en los chequeos al día no queremos
 * repetir "nada para embeber" cada vez que no hay trabajo, y las fallas de
 * tanda se resumen en el cierre. */
function progressLog(message: string): void {
  if (message.startsWith('nada para embeber') || message.includes('falló'))
    return
  log(message)
}

async function syncOnce(model: string): Promise<BackfillResult | null> {
  const file = await loadFeed()
  if (!file.ok) {
    log(`no se pudo leer el tablero: ${file.error}`)
    return null
  }

  const result = await backfill(file.value.jobs, { model, log: progressLog })
  if (result.embedded > 0 || result.failed > 0) {
    log(
      `listo con ${model}: ${result.embedded} nuevas, ${result.skipped} ya estaban, ` +
        `${result.failed} fallaron${result.dim ? `, dim ${result.dim}` : ''}`,
    )
  }
  return result
}

export function scheduleEmbeddingSync(): Promise<BackfillResult | null> {
  if (active) {
    dirty = true
    return active
  }

  active = (async () => {
    let last: BackfillResult | null = null
    try {
      do {
        dirty = false
        last = await syncOnce(embedderModel())
      } while (dirty)
    } catch (cause) {
      log(
        `no se pudo actualizar: ${cause instanceof Error ? cause.message : String(cause)}`,
      )
    } finally {
      active = null
      dirty = false
    }
    return last
  })()

  return active
}

/** Para tests y scripts: espera a que no quede ninguna corrida en curso. */
export async function waitForEmbeddingSync(): Promise<void> {
  while (active) await active
}
