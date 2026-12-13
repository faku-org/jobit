import * as companies from './companies.ts'
import {
  type Deps,
  MAX_IMAGE_BYTES,
  readImage,
  readPage,
} from './link-reader.ts'
import * as media from './media.ts'

/**
 * El logo de la empresa, sacado solo de su sitio al darla de alta.
 *
 * Lee la página de inicio con las mismas defensas que el lector de links
 * (`link-reader.ts`: solo IPs públicas, conexión fijada, topes de bytes y
 * tiempo), busca los íconos que la página declara y se queda con el primero
 * que sea una imagen aceptable. Si algo falla no pasa nada: el alta ya terminó
 * y la empresa puede subir el logo a mano desde el panel.
 *
 * Nunca pisa un logo que la empresa ya tenga.
 */

/** En las pruebas no sale a la red: las de este módulo pasan su propio `deps`. */
export const autoLogoEnabled = (): boolean =>
  process.env.NODE_ENV !== 'test' && process.env.JOBIT_LOGO_AUTO !== 'false'

/** Por debajo de esto es un favicon de pestaña: se vería borroso en la tarjeta. */
export const MIN_SIDE = 48
const MAX_CANDIDATES = 4

interface Candidate {
  url: string
  /** Más alto es mejor. */
  score: number
}

const attribute = (tag: string, name: string): string | undefined =>
  new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
    .exec(tag)
    ?.slice(1)
    .find((value) => value !== undefined)

/** El lado mayor que declara `sizes="180x180 32x32"`; 0 si no dice. */
function declaredSize(sizes: string | undefined): number {
  if (!sizes) return 0
  let best = 0
  for (const match of sizes.matchAll(/(\d+)\s*x\s*(\d+)/gi)) {
    best = Math.max(best, Number(match[1]), Number(match[2]))
  }
  return best
}

const SKIPPED = /\.(?:svg|ico)(?:[?#]|$)/i

/**
 * Los íconos que declara la página, del mejor al peor: primero el de Apple (es
 * el que suele venir en 180 px), después los `icon` por tamaño. Al final, la
 * ruta de Apple por convención, que muchos sitios sirven sin declararla.
 */
export function iconCandidates(html: string, base: string): string[] {
  const found: Candidate[] = []
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = attribute(tag, 'rel')?.toLowerCase() ?? ''
    const href = attribute(tag, 'href')
    if (!href) continue
    const apple = /\bapple-touch-icon(?:-precomposed)?\b/.test(rel)
    const icon = /(?:^|\s)icon(?:\s|$)/.test(rel)
    if (!apple && !icon) continue

    const type = attribute(tag, 'type')?.toLowerCase() ?? ''
    if (type.includes('svg') || type.includes('icon')) continue

    let url: URL
    try {
      url = new URL(href, base)
    } catch {
      continue
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') continue
    if (SKIPPED.test(url.pathname)) continue

    const size = declaredSize(attribute(tag, 'sizes')) || (apple ? 180 : 0)
    found.push({ url: url.toString(), score: size + (apple ? 1000 : 0) })
  }

  found.sort((a, b) => b.score - a.score)
  const urls = [...new Set(found.map((candidate) => candidate.url))]
  try {
    const fallback = new URL('/apple-touch-icon.png', base).toString()
    if (!urls.includes(fallback)) urls.push(fallback)
  } catch {
    // Sin base válida no hay ruta por convención.
  }
  return urls.slice(0, MAX_CANDIDATES)
}

/** Ancho y alto de un PNG o un GIF por su cabecera; null para el resto. */
export function imageSide(bytes: Uint8Array): number | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length >= 24 && bytes[0] === 0x89 && bytes[1] === 0x50) {
    return Math.min(view.getUint32(16), view.getUint32(20))
  }
  if (bytes.length >= 10 && bytes[0] === 0x47 && bytes[1] === 0x49) {
    return Math.min(view.getUint16(6, true), view.getUint16(8, true))
  }
  return null
}

/**
 * Una imagen sirve si `media.ts` la acepta, llegó entera y no es diminuta.
 * El lado mínimo se vuelve a exigir en el pipeline de imágenes (ahí también
 * para JPEG/WebP, cuyo tamaño este chequeo de cabecera no lee).
 */
export function acceptable(bytes: Uint8Array): boolean {
  if (bytes.length === 0 || bytes.length >= MAX_IMAGE_BYTES) return false
  if (!media.detectFormat(bytes)) return false
  const side = imageSide(bytes)
  return side === null || side >= MIN_SIDE
}

/** Busca el logo en el sitio. Devuelve los bytes o null; nunca lanza. */
export async function findLogo(
  website: string,
  deps?: Deps,
): Promise<Uint8Array | null> {
  const page = await readPage(website, deps)
  if (!page.ok) return null

  for (const url of iconCandidates(page.page.html, page.page.url)) {
    const image = await readImage(url, deps)
    if (image.ok && acceptable(image.bytes)) return image.bytes
  }
  return null
}

/**
 * Le pone el logo a la empresa si todavía no tiene. Se llama sin esperar
 * (`void`) para que el alta no dependa de un sitio ajeno.
 */
export async function fillLogo(
  companyId: string,
  deps?: Deps,
): Promise<boolean> {
  try {
    const company = companies.byId(companyId)
    if (!company || company.logo || !company.website) return false

    const bytes = await findLogo(company.website, deps)
    if (!bytes) return false

    /** Mientras se descargaba pudo subir uno a mano: ese gana. */
    const now = companies.byId(companyId)
    if (!now || now.logo) return false

    // `save` recodifica por el pipeline (achica, saca metadatos, WebP): lo
    // que el sitio de la empresa mandó nunca se publica tal cual.
    const saved = await media.save(companyId, 'logo', bytes)
    if (!saved.ok) return false
    return companies.setMedia(companyId, 'logo', saved.value).ok
  } catch (error) {
    console.error(`[jobit] logo automático: ${String(error)}`)
    return false
  }
}
