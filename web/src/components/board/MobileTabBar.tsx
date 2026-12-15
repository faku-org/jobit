import { m } from 'motion/react'
import { useRef } from 'react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { useT } from '../../hooks/useLocale.ts'
import { useScrollFollow } from '../../hooks/useScrollFollow.ts'
import { islandTransition } from '../../lib/motion.ts'
import type { View } from '../../lib/types.ts'
import { TAB_GRID_COLS, type TabView, TABS } from './boardTabs.ts'

interface MobileTabBarProps {
  view: View
  savedCount: number
  onChange: (view: TabView) => void
  onPrefetch: (view: TabView) => void
}

/** La navegación del teléfono (debajo de `md`): las listas del tablero a un
 * pulgar de distancia. Flota a 12px de cada borde y sobre el área segura; sigue
 * al scroll 1:1 y, al frenar, se asienta visible u oculta (`useScrollFollow`).
 * Con "Reducir movimiento" no viaja: se desvanece. Ítems de 48px con la
 * etiqueta siempre a la vista. */
export function MobileTabBar({
  view,
  savedCount,
  onChange,
  onPrefetch,
}: MobileTabBarProps) {
  const t = useT()
  const still = useMotionReduced()
  const bar = useRef<HTMLElement>(null)
  const scrim = useRef<HTMLDivElement>(null)
  useScrollFollow(bar, { reduced: still, paused: false, fadeRef: scrim })

  return (
    <>
      {/* Velo de desenfoque bajo la barra: el contenido que pasa por abajo se
          difumina en vez de cortarse en seco. La máscara va en el contenedor y
          el blur en el hijo: en Safari `backdrop-filter` no se aplica si la
          misma capa está enmascarada. */}
      <div
        ref={scrim}
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[calc(5.75rem+env(safe-area-inset-bottom))] bg-[linear-gradient(to_top,color-mix(in_oklab,var(--color-mist)_88%,transparent),transparent)] [-webkit-mask-image:linear-gradient(to_top,black_45%,transparent)] [mask-image:linear-gradient(to_top,black_45%,transparent)] md:hidden"
      >
        <div className="backdrop-glass h-full w-full" />
      </div>
      <nav
        ref={bar}
        aria-label={t('tabs.label')}
        className="surface-glass fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-[26px] shadow-[var(--shadow-panel)] ring-1 ring-ink/10 md:hidden"
      >
        <div className={`grid ${TAB_GRID_COLS} gap-1 p-1`}>
          {TABS.map((tab) => {
            const active = view === tab.value
            const count = tab.value === 'saved' ? savedCount : 0
            return (
              <button
                key={tab.value}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[0.6875rem] font-medium transition-colors ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
                type="button"
                onClick={() => onChange(tab.value)}
                onFocus={() => onPrefetch(tab.value)}
                onPointerDown={() => onPrefetch(tab.value)}
              >
                {active ? (
                  <m.span
                    className="absolute inset-0 rounded-[22px] bg-wash"
                    layoutId="view-tab-mobile"
                    transition={islandTransition}
                  />
                ) : null}
                <span className="relative flex flex-col items-center gap-0.5">
                  <tab.icon
                    aria-hidden
                    className={`size-5 shrink-0 ${active ? 'text-brand' : ''}`}
                  />
                  <span className="whitespace-nowrap">
                    {t(tab.label)}
                    {count > 0 ? (
                      <span className="tabular-nums"> ({count})</span>
                    ) : null}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
