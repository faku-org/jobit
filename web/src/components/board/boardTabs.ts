import { Bookmark, ChartColumn, LayoutList, Wrench } from '../../lib/icons.tsx'
import type { MessageKey } from '../../lib/i18n.ts'
import { SERVICES_ENABLED } from '../../lib/features.ts'

/** Las pestañas son las cuatro listas de trabajo. Perfil, novedades, ayuda y el
 * test son páginas propias: no viven acá. */
export type TabView = 'all' | 'services' | 'saved' | 'market'

export interface TabDef {
  value: TabView
  label: MessageKey
  icon: typeof LayoutList
}

const ALL_TABS: TabDef[] = [
  { value: 'all', label: 'tabs.all', icon: LayoutList },
  { value: 'services', label: 'tabs.services', icon: Wrench },
  { value: 'saved', label: 'tabs.saved', icon: Bookmark },
  { value: 'market', label: 'tabs.market', icon: ChartColumn },
]

/** Las pestañas que se muestran, en orden. Es la única lista: la barra
 * inferior del teléfono (`MobileTabBar`) y las de arriba (`ViewTabs`) salen de
 * acá. Servicios depende de `SERVICES_ENABLED` (`lib/features.ts`). */
const VISIBLE_TABS: readonly TabView[] = SERVICES_ENABLED
  ? ['all', 'services', 'saved', 'market']
  : ['all', 'saved', 'market']

export const TABS: readonly TabDef[] = ALL_TABS.filter((tab) =>
  VISIBLE_TABS.includes(tab.value),
)

/** Las columnas de la barra de pestañas: una por pestaña visible. Las clases
 * van completas para que Tailwind las genere. */
export const TAB_GRID_COLS = TABS.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
