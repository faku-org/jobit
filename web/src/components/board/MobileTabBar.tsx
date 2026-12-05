import { m } from 'motion/react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { useT } from '../../hooks/useLocale.ts'
import { useScrollHidden } from '../../hooks/useScrollHidden.ts'
import { islandTransition } from '../../lib/motion.ts'
import type { View } from '../../lib/types.ts'
import { TAB_GRID_COLS, type TabView, TABS } from './boardTabs.ts'

interface MobileTabBarProps {
  view: View
  savedCount: number
  onChange: (view: TabView) => void
  onPrefetch: (view: TabView) => void
}

/** Navegación rápida entre las listas del tablero, en el teléfono (debajo de
 * `md`). Se esconde al bajar el scroll y vuelve al subir. Con "Reducir
 * movimiento" no se desliza: solo cambia la opacidad. */
export function MobileTabBar({
  view,
  savedCount,
  onChange,
  onPrefetch,
}: MobileTabBarProps) {
  const t = useT()
  const hidden = useScrollHidden()
  const still = useMotionReduced()

  return (
    <nav
      aria-label={t('tabs.label')}
      className="fixed inset-x-0 bottom-0 z-40 md:hidden"
      inert={hidden}
    >
      <div
        className={`border-t border-sky/50 bg-surface shadow-[var(--shadow-hairline)] pb-[env(safe-area-inset-bottom)] ${
          still
            ? hidden
              ? 'pointer-events-none opacity-0'
              : 'opacity-100'
            : `transition-[transform,opacity] duration-200 ease-out ${
                hidden
                  ? 'pointer-events-none translate-y-full'
                  : 'translate-y-0'
              }`
        }`}
      >
        <div
          className={`mx-auto grid h-16 max-w-md ${TAB_GRID_COLS} gap-1 px-2 py-1.5`}
        >
          {TABS.map((tab) => {
            const active = view === tab.value
            const count = tab.value === 'saved' ? savedCount : 0
            return (
              <button
                key={tab.value}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-10 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.6875rem] font-medium transition-colors ${
                  active ? 'text-onpanel' : 'text-muted hover:text-ink'
                }`}
                type="button"
                onClick={() => onChange(tab.value)}
                onFocus={() => onPrefetch(tab.value)}
                onPointerDown={() => onPrefetch(tab.value)}
              >
                {active ? (
                  <m.span
                    className="absolute inset-0 rounded-xl bg-panel"
                    layoutId="view-tab-mobile"
                    transition={islandTransition}
                  />
                ) : null}
                <span className="relative flex flex-col items-center gap-0.5">
                  <tab.icon aria-hidden className="size-5 shrink-0" />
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
      </div>
    </nav>
  )
}
