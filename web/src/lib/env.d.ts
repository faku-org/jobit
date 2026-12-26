/**
 * Variables `VITE_*` del build que la app lee (ver `web/.env.example`).
 * `vite/client` ya tipa `import.meta.env` con índice abierto; esto nombra las
 * que este código usa, para que un typo sea un error de tipos y no undefined.
 */
interface ImportMetaEnv {
  readonly VITE_SERVICES_ENABLED?: string
  readonly VITE_PUBLIC_ORIGIN?: string
  /** Cliente público OAuth de Google Calendar (PKCE, sin secreto). Vacío = apagado. */
  readonly VITE_GOOGLE_CLIENT_ID?: string
  /** Cliente público OAuth de Microsoft Outlook Calendar (PKCE). Vacío = apagado. */
  readonly VITE_MICROSOFT_CLIENT_ID?: string
  /** Style JSON propio (claro y oscuro) para MapLibre; vacío = CARTO/OSM. */
  readonly VITE_MAP_STYLE_LIGHT?: string
  readonly VITE_MAP_STYLE_DARK?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
