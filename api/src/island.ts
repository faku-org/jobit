import { readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

/**
 * La isla de la ficha `/empleo/:id` (`web/src/islands/job.ts`) es una entrada
 * de Vite más: su archivo lleva un hash, y el único lugar que lo dice es el
 * manifest del build. Acá se lee ese manifest para ponerle a la ficha la
 * dirección correcta.
 *
 * Sin manifest (desarrollo, un build viejo, un disco sin la web) la respuesta
 * es `null` y la ficha se sirve igual, sin la isla: es una mejora, nunca algo
 * de lo que dependa la página.
 */
const ENTRY = 'src/islands/job.ts'

/**
 * En desarrollo la ficha se abre a través del servidor de Vite: la isla se
 * sirve como entrada del dev server y no hay manifest que la resuelva.
 * `scripts/dev.ts` le pasa a la API la dirección por `ISLAND_SRC`. Solo se
 * aceptan rutas locales como las que produce el build; cualquier otra se
 * ignora y se sigue con el manifest.
 */
const OVERRIDE = /^\/(?:src\/islands\/job\.ts|assets\/[\w.-]+\.js)$/

export function islandOverride(raw: string | undefined): string | null {
  const value = raw?.trim()
  return value && OVERRIDE.test(value) ? value : null
}

/** Dónde puede estar la web construida: lo que diga `WEB_ROOT`, el docroot de
 * producción (la API solo lo lee: `ProtectSystem=strict`) y el `web/dist` del
 * repositorio. */
const roots = (): string[] =>
  [
    process.env.WEB_ROOT,
    '/var/www/jobs.wefaber.net',
    resolve(import.meta.dir, '../../web/dist'),
  ].filter((root): root is string => Boolean(root))

/** Lo que el manifest declara para la entrada de la isla: su archivo. */
export function islandFile(manifest: string): string | null {
  try {
    const entry = (JSON.parse(manifest) as Record<string, { file?: unknown }>)[
      ENTRY
    ]
    const file = entry?.file
    /* Solo un js dentro de assets/: el manifest es del build, pero esto va a
     * parar a un atributo `src`. */
    return typeof file === 'string' && /^assets\/[\w.-]+\.js$/.test(file)
      ? `/${file}`
      : null
  } catch {
    return null
  }
}

interface Found {
  root: string
  path: string
  mtimeMs: number
  src: string | null
}

let found: Found | null = null

/** La dirección del script de la isla, o `null` si este servidor no tiene el
 * build. El resultado se reutiliza mientras el manifest no cambie. */
export function islandSrc(candidates: string[] = roots()): string | null {
  const override = islandOverride(process.env.ISLAND_SRC)
  if (override) return override

  if (found && found.root === candidates[0]) {
    try {
      if (statSync(found.path).mtimeMs === found.mtimeMs) return found.src
    } catch {
      /* el build ya no está: se vuelve a buscar */
    }
    found = null
  }

  for (const root of candidates) {
    const path = join(root, '.vite', 'manifest.json')
    try {
      const mtimeMs = statSync(path).mtimeMs
      const src = islandFile(readFileSync(path, 'utf8'))
      if (src) {
        found = { root, path, mtimeMs, src }
        return src
      }
    } catch {
      /* no hay manifest en esta carpeta */
    }
  }
  return null
}
