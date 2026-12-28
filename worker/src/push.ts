import { resolve } from 'node:path'
import { type MarketDay, UPLOAD_DAYS, readHistory } from './history.ts'
import {
  type PreparedEmbeddings,
  prepareEmbeddings,
} from './push-embeddings.ts'
import type { Job } from './types.ts'

/**
 * Sube `output/jobs.json` a la API.
 *
 * El scrapeo dejó de poder correr en el servidor: BuscoJobs contesta 403 a la
 * IP del VPS. Corre entonces en una máquina común, y este script es cómo lo que
 * produce llega a producción. La contracara está en `api/src/ingest.ts`.
 *
 * Antes de subir, la PC genera los embeddings que falten con su EmbeddingGemma
 * 2 local (la GPU) y los manda en el campo `embeddings` del mismo JSON; si el
 * embedder local no está, sube solo `jobs.json` y la API los completa en
 * segundo plano.
 *
 * También viaja la serie diaria del mercado, en `market_history`: el worker la
 * anota en esta máquina y la que muestra la web es la del servidor.
 */
const OUTPUT_PATH = resolve(import.meta.dir, '../output/jobs.json')

function die(message: string): never {
  console.error(message)
  process.exit(1)
}

const mb = (bytes: number): string => (bytes / 1_000_000).toFixed(1)

async function send(
  url: string,
  token: string,
  body: Uint8Array,
): Promise<Response> {
  try {
    return await fetch(url, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/octet-stream',
      },
      body,
    })
  } catch (cause) {
    return die(`no se pudo llegar a la API: ${String(cause)}`)
  }
}

function jobsFrom(payload: unknown): Job[] | null {
  if (typeof payload !== 'object' || payload === null) return null
  const jobs = (payload as { jobs?: unknown }).jobs
  return Array.isArray(jobs) ? (jobs as Job[]) : null
}

/** La serie es un extra: si no se puede leer, las ofertas suben igual. */
async function recentHistory(): Promise<MarketDay[]> {
  try {
    return (await readHistory()).slice(-UPLOAD_DAYS)
  } catch (cause) {
    console.warn(`no se pudo leer el histórico de mercado: ${String(cause)}`)
    return []
  }
}

async function push(): Promise<void> {
  const url = (process.env.JOBIT_INGEST_URL ?? '').trim()
  const token = (process.env.JOBIT_INGEST_TOKEN ?? '').trim()

  if (!url || !token) {
    die(
      'faltan JOBIT_INGEST_URL y/o JOBIT_INGEST_TOKEN.\n' +
        'Copiá worker/.env.example a worker/.env y completalos.',
    )
  }

  const file = Bun.file(OUTPUT_PATH)
  if (!(await file.exists())) {
    die(
      `no hay nada para subir: falta ${OUTPUT_PATH}\nCorré antes: bun run scrape`,
    )
  }

  let payload: unknown
  try {
    payload = JSON.parse(await file.text())
  } catch (cause) {
    return die(`jobs.json no es JSON válido: ${String(cause)}`)
  }

  let prepared: PreparedEmbeddings | null = null
  const jobs = jobsFrom(payload)
  if (jobs) {
    try {
      prepared = await prepareEmbeddings(jobs)
    } catch (cause) {
      console.warn(
        `no se pudieron generar los embeddings locales: ${
          cause instanceof Error ? cause.message : String(cause)
        }; se sube solo jobs.json y la API los completa en segundo plano`,
      )
    }
  }

  const history = await recentHistory()
  const upload =
    typeof payload === 'object' && payload !== null && !Array.isArray(payload)
      ? {
          ...(payload as Record<string, unknown>),
          ...(prepared ? { embeddings: prepared.upload } : {}),
          ...(history.length > 0 ? { market_history: history } : {}),
        }
      : payload
  const encoded = new TextEncoder().encode(JSON.stringify(upload))
  const vectorCount = prepared ? Object.keys(prepared.upload.vectors).length : 0
  const body = Bun.gzipSync(encoded)

  console.log(
    `subiendo ${mb(encoded.length)} MB (${mb(body.length)} MB comprimidos)` +
      (vectorCount > 0 ? ` con ${vectorCount} embeddings` : '') +
      (history.length > 0 ? `, ${history.length} días de histórico` : '') +
      ` a ${url}`,
  )

  const response = await send(url, token, body)
  const text = await response.text()
  if (!response.ok) die(`la API contestó ${response.status}: ${text}`)

  if (prepared) {
    try {
      await prepared.confirmUpload()
    } catch (cause) {
      console.warn(
        `no se pudo guardar la caché de embeddings: ${String(cause)}`,
      )
    }
  }

  console.log(`listo: ${text}`)
}

await push()
