/**
 * El marco de la isla del tablero (`board/DynamicIsland.tsx`), en un solo
 * lugar: el vidrio de `--color-panel`, el radio, el alto, los botones redondos
 * y las pastillas. Lo usan la isla, el encabezado del panel de empresa
 * (`empresas/PanelHeader.tsx`) y, en espejo con CSS propio, las páginas del
 * servidor (`api/src/pages/css/header.css`). Si el marco cambia, cambia acá.
 */

/** La caja de la isla: vidrio de panel con el anillo de `onpanel`. */
export const ISLAND_SHELL =
  'surface-glass relative pointer-events-auto w-full rounded-[26px] text-onpanel shadow-[var(--shadow-panel)] ring-1 ring-onpanel/10 [--glass-tint:var(--color-panel)]'

/** La fila de contenido dentro de la caja. */
export const ISLAND_ROW =
  'flex items-center gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-4'

/** El logo: un círculo de 2rem. */
export const ISLAND_MARK =
  'brand-mark grid size-8 shrink-0 place-items-center rounded-full bg-brand text-white'

export const ISLAND_NAME =
  'flex items-baseline gap-1.5 text-lead leading-tight font-semibold tracking-tight'

export const ISLAND_BETA =
  'rounded-full bg-onpanel-wash px-1.5 py-0.5 text-caption font-semibold tracking-wide text-onpanel/70 uppercase'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/** Botón redondo de 2rem, 44 px con el dedo; `active` lo enciende (la página
 * abierta). */
export const islandIconButton = (active: boolean): string =>
  `grid size-8 pointer-coarse:size-11 shrink-0 place-items-center rounded-full transition-colors ${FOCUS} ${
    active
      ? 'bg-sky text-ink hover:bg-sky/80'
      : 'bg-onpanel-wash text-onpanel/80 hover:bg-onpanel/20 hover:text-onpanel'
  }`

/** Pastilla con texto, sobre el lavado de `onpanel`. Sin `display`: quien la
 * usa agrega `inline-flex` (o `hidden sm:inline-flex`). */
export const ISLAND_PILL = `shrink-0 items-center gap-1.5 rounded-full bg-onpanel-wash px-3 py-1.5 text-xs font-medium text-onpanel transition-colors hover:bg-onpanel/20 pointer-coarse:min-h-11 ${FOCUS}`

/** La pastilla que invita: invertida, `onpanel` de fondo y `panel` de letra. */
export const ISLAND_PILL_PRIMARY = `shrink-0 items-center gap-1.5 rounded-full bg-onpanel px-3 py-1.5 text-xs font-semibold text-panel transition-colors hover:bg-onpanel/90 pointer-coarse:min-h-11 ${FOCUS}`

/** Pestañas de sección bajo la isla: pastillas del mismo tamaño. */
export const islandTab = (active: boolean): string =>
  `inline-flex shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors pointer-coarse:min-h-11 ${FOCUS} ${
    active
      ? 'bg-panel text-onpanel'
      : 'bg-surface text-muted shadow-[var(--shadow-hairline)] hover:bg-mist hover:text-ink'
  }`
