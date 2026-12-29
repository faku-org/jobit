import { resolveTxt } from 'node:dns/promises'
import { readImage, readPage } from './link-reader.ts'
import { take } from './limit.ts'
import { RECORD_PREFIX } from './website.ts'

/**
 * El contenedor `jobit-lector` (docs/contenedores.md, etapa 2): visita los
 * sitios que las personas enlazan, sin datos ni secretos a la vista. Las
 * defensas contra SSRF son las de `link-reader.ts` y `ssrf.ts`, sin cambios.
 * No registra ninguna URL.
 */

/** Tope de todo el lector: a quien tome la API le limita lo que saca por acá. */
export const LECTOR_LIMIT = { windowMs: 60_000, max: 120 }

const MAX_INPUT = 2048

type Txt = (name: string) => Promise<string[][]>

export async function handle(
  request: Request,
  txt: Txt = resolveTxt,
): Promise<Response> {
  const path = new URL(request.url).pathname
  if (path === '/health') return new Response('ok')
  if (request.method !== 'POST') return new Response(null, { status: 404 })
  if (!take('lector', LECTOR_LIMIT).ok) {
    return new Response(null, { status: 429 })
  }

  const body = (await request.json().catch(() => null)) as {
    url?: unknown
    name?: unknown
  } | null
  const input = path === '/txt' ? body?.name : body?.url
  if (typeof input !== 'string' || !input || input.length > MAX_INPUT) {
    return new Response(null, { status: 400 })
  }

  if (path === '/page') return Response.json(await readPage(input))
  if (path === '/image') {
    const image = await readImage(input)
    return Response.json(
      image.ok
        ? {
            ok: true,
            url: image.url,
            base64: Buffer.from(image.bytes).toString('base64'),
          }
        : image,
    )
  }
  // Solo el TXT de verificación: no es un resolver para cualquier cosa.
  if (path === '/txt' && input.startsWith(`${RECORD_PREFIX}.`)) {
    const records = await txt(input).catch(() => [])
    return Response.json({ records })
  }
  return new Response(null, { status: 404 })
}

if (import.meta.main) {
  Bun.serve({
    hostname: '0.0.0.0',
    port: 3310,
    maxRequestBodySize: 16 * 1024,
    fetch: (request) => handle(request),
  })
  console.log('[lector] escuchando en :3310')
}
