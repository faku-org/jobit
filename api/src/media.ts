import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { IMAGE_PRESETS, detectFormat, optimizeImage } from './image.ts'
import type { Result } from './types.ts'

/**
 * Las imágenes de la empresa: el logo y el banner.
 *
 * Van a disco y no a la base: son binarios, se sirven tal cual y no hace falta
 * consultarlos por SQL. La ruta y el nombre los fija el servidor; lo único que
 * el cliente elige es el contenido del archivo, y ni eso llega tal cual: todo
 * pasa por el pipeline de `image.ts`, que recodifica, achica y borra los
 * metadatos. Lo que queda en disco es siempre un WebP nuevo.
 *
 * El nombre lleva un hash corto del contenido (`<id>-<kind>-<hash>.webp`) y la
 * URL pública también, así que cuando la imagen cambia cambia la URL y lo viejo
 * se puede cachear para siempre (`immutable`). La URL sin hash —la de antes de
 * este esquema— sigue resolviendo al archivo que haya, para que ninguna URL ya
 * guardada se rompa; el script de migración `scripts/optimize-uploads.ts`
 * deja las filas de la base con la URL nueva.
 */
export const MEDIA_KINDS = ['logo', 'banner'] as const
export type MediaKind = (typeof MEDIA_KINDS)[number]

export const isKind = (value: unknown): value is MediaKind =>
  (MEDIA_KINDS as readonly unknown[]).includes(value)

/**
 * Ocho MB para el logo y quince para el banner: holgados para una foto de
 * celular, porque todo se recodifica y la salida pesa una fracción. El
 * guardia contra archivos abusivos es el tope de píxeles del pipeline.
 */
export const MAX_BYTES: Record<MediaKind, number> = {
  logo: IMAGE_PRESETS.logo.maxBytes ?? 8_000_000,
  banner: IMAGE_PRESETS.banner.maxBytes ?? 15_000_000,
}

/** El reconocimiento por cabecera vive en el pipeline; se reexporta porque el
 * lector de logos lo consulta desde acá. */
export { detectFormat }

export function uploadsDir(): string {
  const configured = process.env.UPLOADS_DIR
  return configured
    ? resolve(configured)
    : resolve(import.meta.dir, '../../data/uploads')
}

const fileBase = (companyId: string, kind: MediaKind): string =>
  `${companyId}-${kind}`

/** Hash corto del contenido: va en el nombre del archivo y en la URL. */
export const contentHash = (bytes: Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex').slice(0, 12)

/** El nombre del archivo en disco para un contenido ya recodificado. */
export const storedFileName = (
  companyId: string,
  kind: MediaKind,
  hash: string,
  ext: string,
): string => `${fileBase(companyId, kind)}-${hash}.${ext}`

/**
 * La ruta pública que se guarda en la fila de la empresa. Con hash es la
 * canónica (cambia cuando cambia la imagen); sin hash es el formato anterior,
 * que se sigue aceptando al servir.
 */
export const publicUrl = (
  companyId: string,
  kind: MediaKind,
  hash?: string,
): string =>
  hash
    ? `/api/empresas/media/${companyId}/${kind}-${hash}.webp`
    : `/api/empresas/media/${companyId}/${kind}`

/** Los ids son UUID; cualquier otra cosa en la URL no puede llegar al disco. */
export const isSafeId = (value: string): boolean =>
  /^[0-9a-fA-F-]{36}$/.test(value)

/**
 * Un segmento de URL (`logo`, `logo-abc123def456.webp`, y por tolerancia
 * `logo.png` de las URLs viejas con extensión) a kind y hash pedidos; null si
 * no es ninguno de los dos kinds.
 */
export function parseMediaFile(
  segment: string,
): { kind: MediaKind; hash?: string } | null {
  const bare = segment.replace(/\.(?:webp|png|jpe?g|gif)$/i, '')
  const match = /^(logo|banner)(?:-([0-9a-f]{12}))?$/.exec(bare)
  if (!match) return null
  const kind = match[1] as MediaKind
  return match[2] ? { kind, hash: match[2] } : { kind }
}

/** ¿Este nombre de archivo es el logo/banner de esta empresa, con o sin hash? */
export const matchesStored = (
  name: string,
  companyId: string,
  kind: MediaKind,
): boolean => {
  const base = fileBase(companyId, kind)
  return name.startsWith(`${base}.`) || name.startsWith(`${base}-`)
}

/**
 * Borra cualquier archivo de esa empresa y ese tipo, sea cual sea su extensión
 * (y tenga hash o no), salvo `keep`: así `save` escribe primero el nuevo y
 * recién después borra los viejos, y una escritura fallida no deja sin imagen.
 */
function clearExisting(
  companyId: string,
  kind: MediaKind,
  keep?: string,
): void {
  const dir = uploadsDir()
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    if (name !== keep && matchesStored(name, companyId, kind))
      unlinkSync(join(dir, name))
  }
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

export async function save(
  companyId: string,
  kind: MediaKind,
  bytes: Uint8Array,
): Promise<Result<string>> {
  // El preset se llama igual que el kind (`logo`, `banner`) a propósito.
  const optimized = await optimizeImage(bytes, kind)
  if (!optimized.ok) return optimized

  const hash = contentHash(optimized.bytes)
  const dir = resolve(uploadsDir())
  ensureDir(dir)
  const name = storedFileName(companyId, kind, hash, optimized.ext)
  writeFileSync(join(dir, name), optimized.bytes)
  clearExisting(companyId, kind, name)
  return { ok: true, value: publicUrl(companyId, kind, hash) }
}

export function remove(companyId: string, kind?: MediaKind): void {
  if (kind) {
    clearExisting(companyId, kind)
    return
  }
  clearExisting(companyId, 'logo')
  clearExisting(companyId, 'banner')
}

export interface Stored {
  bytes: Uint8Array
  type: string
  /** Hash del contenido, para el ETag de la respuesta. */
  hash: string
}

/**
 * El archivo en disco, o null si esa empresa no tiene imagen de ese tipo.
 * Con `hash` se busca exactamente ese contenido (la URL canónica); sin hash
 * se sirve lo que haya, que es como resolvían las URLs ya guardadas.
 */
export function read(
  companyId: string,
  kind: MediaKind,
  hash?: string,
): Stored | null {
  const dir = uploadsDir()
  if (!existsSync(dir) || !isSafeId(companyId)) return null

  const names = readdirSync(dir).filter((entry) =>
    hash
      ? entry.startsWith(`${fileBase(companyId, kind)}-${hash}.`)
      : matchesStored(entry, companyId, kind),
  )
  // Si quedó más de uno (una migración cortada a mitad), gana el que lleva
  // hash en el nombre: es el recodificado por el pipeline.
  const base = fileBase(companyId, kind)
  const name = names.find((entry) => entry.startsWith(`${base}-`)) ?? names[0]
  if (!name) return null

  const bytes = new Uint8Array(readFileSync(join(dir, name)))
  const format = detectFormat(bytes) ?? {
    ext: 'bin',
    type: 'application/octet-stream',
  }
  return { bytes, type: format.type, hash: contentHash(bytes) }
}
