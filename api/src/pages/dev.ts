import { islandOverride } from '../island.ts'

/**
 * Preámbulo de React Refresh para los módulos que Vite sirve como entrada en
 * desarrollo (la isla de la ficha y la herramienta de anotaciones). No pasa
 * por `web/index.html`, así que se inyecta a mano. En el build no va.
 */
export const DEV_REFRESH_PREAMBLE = `<script type="module">import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true</script>`

/** Entrada dev-only que monta el overlay de anotaciones en páginas sin la SPA. */
export const DEV_ANNOTATE_SRC = '/src/dev/annotate.tsx'

/** `ISLAND_SRC` apunta a una ruta de Vite (`/src/...`) solo en desarrollo. */
export const isDevEntry = (src: string | null | undefined): boolean =>
  Boolean(src?.startsWith('/src/'))

/** El servidor de desarrollo (`scripts/dev.ts`) marca `ISLAND_SRC` con la
 * entrada de Vite de la isla; en producción vale un asset del build o nada. */
export const isDevPages = (raw: string | undefined = process.env.ISLAND_SRC) =>
  isDevEntry(islandOverride(raw))

/**
 * Scripts de desarrollo que van al final de cada página del servidor: el
 * preámbulo de React Refresh (si el cuerpo no lo trajo ya, p. ej. la ficha con
 * isla) y la entrada de anotaciones. En producción no devuelve nada.
 */
export function devAnnotateScripts(hasRefreshPreamble = false): string {
  if (!isDevPages()) return ''
  const preamble = hasRefreshPreamble ? '' : `${DEV_REFRESH_PREAMBLE}\n`
  return `${preamble}<script type="module" src="${DEV_ANNOTATE_SRC}"></script>`
}
