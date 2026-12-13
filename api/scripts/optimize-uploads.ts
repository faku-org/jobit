import {
  existsSync,
  readdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { optimizeImage } from '../src/image.ts'
import {
  type MediaKind,
  contentHash,
  matchesStored,
  publicUrl,
  storedFileName,
} from '../src/media.ts'
import type { Result } from '../src/types.ts'

/**
 * Migración de una sola vez: recodifica los logos y banners ya guardados por
 * el pipeline de imágenes (`src/image.ts`) y deja las filas de la base con la
 * URL nueva (con hash).
 *
 * Uso:
 *   bun run scripts/optimize-uploads.ts          # dry-run: no escribe nada
 *   bun run scripts/optimize-uploads.ts --apply  # escribe archivos y base
 *
 * Por defecto lee `UPLOADS_DIR` (o `data/uploads`) y la base de siempre
 * (`DB_FILE` o `data/jobit.db`), igual que la API. Es idempotente: lo que ya
 * está recodificado (el hash de la URL es el hash del contenido del archivo)
 * se saltea sin volver a codificar, así correrlo dos veces no degrada nada.
 *
 * Orden por archivo: primero se escribe el archivo nuevo, después se actualiza
 * la fila, y solo si la fila quedó bien se borra el archivo viejo. Si algo
 * falla en el medio, el archivo viejo y la URL vieja quedan como estaban.
 *
 * El resumen que imprime lleva solo conteos y bytes: nunca datos de empresas.
 */

export interface StoredCompany {
  id: string
  logo: string
  banner: string
}

export interface OptimizeUploadsOptions {
  dir: string
  apply: boolean
  companies: StoredCompany[]
  updateMedia: (id: string, kind: MediaKind, url: string) => Result<unknown>
}

export interface OptimizeUploadsSummary {
  apply: boolean
  processed: number
  skipped: number
  errors: number
  bytesBefore: number
  bytesAfter: number
}

const HASH_OF = (url: string): string | undefined =>
  /-([0-9a-f]{12})\.webp$/.exec(url)?.[1]

export async function optimizeUploads(
  options: OptimizeUploadsOptions,
): Promise<OptimizeUploadsSummary> {
  const summary: OptimizeUploadsSummary = {
    apply: options.apply,
    processed: 0,
    skipped: 0,
    errors: 0,
    bytesBefore: 0,
    bytesAfter: 0,
  }
  if (!existsSync(options.dir)) return summary
  const names = readdirSync(options.dir)

  for (const company of options.companies) {
    for (const kind of ['logo', 'banner'] as const) {
      const current = company[kind]
      if (!current) continue

      const name = names.find((entry) => matchesStored(entry, company.id, kind))
      if (!name) {
        summary.errors++
        continue
      }
      const path = join(options.dir, name)
      const before = readFileSync(path)
      summary.bytesBefore += before.byteLength

      // Ya recodificado: el hash de la URL guardada es el hash del archivo.
      // Saltear sin decodificar; es lo que hace a la corrida idempotente.
      if (HASH_OF(current) === contentHash(new Uint8Array(before))) {
        summary.skipped++
        summary.bytesAfter += before.byteLength
        continue
      }

      const optimized = await optimizeImage(new Uint8Array(before), kind)
      if (!optimized.ok) {
        summary.errors++
        summary.bytesAfter += before.byteLength
        continue
      }
      summary.processed++
      summary.bytesAfter += optimized.bytes.byteLength
      if (!options.apply) continue

      const hash = contentHash(optimized.bytes)
      const nextName = storedFileName(company.id, kind, hash, optimized.ext)
      const nextPath = join(options.dir, nextName)
      writeFileSync(nextPath, optimized.bytes)

      const updated = options.updateMedia(
        company.id,
        kind,
        publicUrl(company.id, kind, hash),
      )
      if (!updated.ok) {
        summary.errors++
        if (nextName !== name) unlinkSync(nextPath)
        continue
      }
      if (nextName !== name) unlinkSync(path)
    }
  }
  return summary
}

/** El modo lo decide `--apply`; sin el flag es dry-run y no toca nada. */
export function migrationApply(args: readonly string[]): boolean {
  return args.includes('--apply')
}

if (import.meta.main) {
  const apply = migrationApply(process.argv.slice(2))
  // La base se importa recién acá: importar este módulo en una prueba no debe
  // abrir la base real ni fijar rutas desde el entorno del que prueba.
  const companies = await import('../src/companies.ts')
  const { uploadsDir } = await import('../src/media.ts')
  const summary = await optimizeUploads({
    dir: uploadsDir(),
    apply,
    companies: companies.list(),
    updateMedia: (id, kind, url) => companies.setMedia(id, kind, url),
  })
  console.log(
    apply
      ? 'migración aplicada'
      : 'dry-run (nada escrito; repetí con --apply para aplicar)',
  )
  console.log(`procesados: ${summary.processed}`)
  console.log(`ya recodificados (salteados): ${summary.skipped}`)
  console.log(`errores: ${summary.errors}`)
  console.log(`bytes antes: ${summary.bytesBefore}`)
  console.log(`bytes después: ${summary.bytesAfter}`)
}
