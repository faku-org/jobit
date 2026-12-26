import { islandOverride } from '../island.ts'

/**
 * Preámbulo de React Refresh para los módulos que Vite sirve como entrada en
 * desarrollo (la isla de la ficha). No pasa
 * por `web/index.html`, así que se inyecta a mano. En el build no va.
 */
export const DEV_REFRESH_PREAMBLE = `<script type="module">import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true</script>`

/** Cliente de `@wefaber/annotate`: Vite lo pone en sus entradas HTML; las
 * páginas que sirve la API no pasan por ahí y lo cargan a mano. */
export const DEV_ANNOTATE_SRC = '/__wefaber-annotate/client.js'

/** `ISLAND_SRC` apunta a una ruta de Vite (`/src/...`) solo en desarrollo. */
export const isDevEntry = (src: string | null | undefined): boolean =>
  Boolean(src?.startsWith('/src/'))

/** El servidor de desarrollo (`scripts/dev.ts`) marca `ISLAND_SRC` con la
 * entrada de Vite de la isla; en producción vale un asset del build o nada. */
export const isDevPages = (raw: string | undefined = process.env.ISLAND_SRC) =>
  isDevEntry(islandOverride(raw))

/** La herramienta de anotaciones al final de cada página del servidor. En
 * producción no devuelve nada. */
export function devAnnotateScripts(): string {
  return isDevPages() ? `<script src="${DEV_ANNOTATE_SRC}"></script>` : ''
}
