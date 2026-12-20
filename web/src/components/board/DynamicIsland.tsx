import {
  Bell,
  Briefcase,
  HelpCircle,
  ListFilter,
  Search,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { type RefObject, useState } from 'react'
import { useDismissable } from '../../hooks/useDismissable.ts'
import { useInstallPrompt } from '../../hooks/useInstallPrompt.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { useScrolledPast } from '../../hooks/useScrolledPast.ts'
import type { Display } from '../../lib/display.ts'
import { pluralOffers } from '../../lib/format.ts'
import { islandTransition } from '../../lib/motion.ts'
import type { Theme, View } from '../../lib/types.ts'
import {
  ISLAND_BETA,
  ISLAND_MARK,
  ISLAND_NAME,
  ISLAND_ROW,
  ISLAND_SHELL,
  ISLAND_PILL,
  islandIconButton,
} from '../page/island-chrome.ts'
import { PreferencesButton, PreferencesPopover } from './PreferencesMenu.tsx'

interface DynamicIslandProps {
  /** La página abierta: su botón se ve encendido y avisa que es la actual. */
  view: View
  /** Filtros del tablero, solo debajo de `md` y solo en las listas que tienen
   * la barra de filtros. Sin `filters` no hay control (página propia o una
   * oferta abierta). */
  filters?: { count: number; onOpen: () => void }
  /** Cuántas ofertas hay hoy (el total del tablero, sin filtros); sin dato, la
   * línea de abajo de la marca dice el lema de siempre. */
  offerCount?: number
  theme: Theme
  display: Display
  onChangeTheme: (theme: Theme) => void
  onChangeDisplay: (display: Display) => void
  onOpenNews: () => void
  onOpenHelp: () => void
  onOpenSettings: () => void
  /** El changelog vive en el menú de Preferencias, con su punto si hay algo
   * que esta persona todavía no vio. */
  onOpenChangelog: () => void
  onOpenFeedback: () => void
  unseen: boolean
  /** Abre la paleta Ctrl+K; el botón es también el destino del foco al cerrar. */
  paletteTriggerRef?: RefObject<HTMLButtonElement | null>
  onOpenPalette: () => void
  onPrefetchPalette: () => void
  /** Dejan la página cargada antes del clic. */
  onPrefetchNews: () => void
  onPrefetchHelp: () => void
  onPrefetchSettings: () => void
  onPrefetchChangelog: () => void
}

/**
 * Un encabezado flotante, despegado del borde de la página: ancho en reposo y
 * reducido a una píldora cuando el listado scrollea. Lleva la marca y tres
 * accesos: novedades y ayuda son páginas con su enlace; Preferencias abre un
 * menú con tema e idioma a mano y, de ahí, la página de Configuración.
 */
export function DynamicIsland({
  view,
  theme,
  display,
  filters,
  offerCount,
  paletteTriggerRef,
  onOpenPalette,
  onPrefetchPalette,
  onChangeTheme,
  onChangeDisplay,
  onOpenNews,
  onOpenHelp,
  onOpenSettings,
  onOpenChangelog,
  onOpenFeedback,
  unseen,
  onPrefetchNews,
  onPrefetchHelp,
  onPrefetchSettings,
  onPrefetchChangelog,
}: DynamicIslandProps) {
  const t = useT()
  const locale = useLocale()
  const compact = useScrolledPast(24)
  const install = useInstallPrompt()
  const [menuOpen, setMenuOpen] = useState(false)
  // El contenedor abarca la isla y el menú: tocar el menú no cuenta como "afuera".
  const container = useDismissable<HTMLDivElement>(menuOpen, () =>
    setMenuOpen(false),
  )

  return (
    /* Safe area: en el iPhone instalado (standalone, viewport-fit=cover) la
       barra de estado y la isla no pueden tapar la marca; a la izquierda y a
       la derecha respeta el notch en landscape. Sin inset vale 0.75rem / 1rem. */
    <div
      className={`pointer-events-none fixed inset-x-0 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 flex justify-center pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:top-[calc(1rem+env(safe-area-inset-top))]`}
    >
      <div
        ref={container}
        className={`relative w-full ${compact ? 'max-w-md' : 'max-w-3xl'}`}
      >
        {/* El header recorta lo que se sale (overflow-hidden); el menú cuelga
            del contenedor, fuera de él, para que no quede cortado. */}
        <m.header
          layout
          className={ISLAND_SHELL}
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={islandTransition}
        >
          <m.div
            layout
            className={`${ISLAND_ROW} overflow-hidden rounded-[26px]`}
          >
            <m.span layout className={ISLAND_MARK}>
              <img
                alt="JobIt"
                className="brand-mark size-full rounded-full"
                height={32}
                src="/icon-64.png"
                width={32}
              />
            </m.span>

            {/* En teléfonos angostos el nombre no entra al lado del buscador,
                los filtros y los tres accesos: queda el logo, que ya es marca. */}
            <m.div layout className="hidden min-w-0 flex-1 min-[375px]:block">
              <p className={ISLAND_NAME}>
                JobIt
                <span
                  className={`${ISLAND_BETA} hidden sm:inline`}
                  title={t('island.beta')}
                >
                  {t('menu.beta')}
                </span>
              </p>
              <AnimatePresence initial={false} mode="popLayout">
                {compact ? null : (
                  <m.p
                    key="full"
                    animate={{ opacity: 1 }}
                    className="hidden items-center gap-1.5 truncate text-xs text-onpanel/60 tabular-nums sm:flex"
                    exit={{ opacity: 0 }}
                    initial={{ opacity: 0 }}
                  >
                    {offerCount ? (
                      <>
                        <span
                          aria-hidden
                          className="size-1.5 shrink-0 rounded-full bg-sky"
                        />
                        {t('header.count', {
                          offers: pluralOffers(offerCount, locale),
                        })}
                      </>
                    ) : (
                      t('island.tagline')
                    )}
                  </m.p>
                )}
              </AnimatePresence>
            </m.div>

            <m.button
              ref={paletteTriggerRef}
              layout
              aria-keyshortcuts="Control+K Meta+K"
              aria-label={t('command.open')}
              className="inline-flex h-8 pointer-coarse:h-11 pointer-coarse:min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-onpanel-wash px-2 text-xs font-medium text-onpanel transition-colors hover:bg-onpanel/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:h-auto sm:px-3 sm:py-1.5 sm:pointer-coarse:min-h-11"
              type="button"
              onClick={onOpenPalette}
              onFocus={onPrefetchPalette}
              onMouseEnter={onPrefetchPalette}
              onPointerDown={onPrefetchPalette}
            >
              <Search aria-hidden className="size-3.5 shrink-0" />
              <span className="hidden sm:inline">{t('command.trigger')}</span>
              <kbd className="hidden rounded bg-onpanel/15 px-1.5 py-0.5 font-mono text-caption font-medium text-onpanel/75 sm:inline">
                {t('command.kbd')}
              </kbd>
            </m.button>

            {/* En Novedades el acceso a publicar no viene al caso. */}
            {compact || view === 'changelog' ? null : (
              <m.a
                layout
                className={`${ISLAND_PILL} hidden sm:inline-flex`}
                href="/publicar"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Briefcase aria-hidden className="size-3.5 shrink-0" />
                {t('island.publish')}
              </m.a>
            )}

            {filters ? (
              <m.button
                layout
                aria-label={
                  filters.count > 0
                    ? t('filters.openActive', { n: String(filters.count) })
                    : t('filters.open')
                }
                className="relative inline-flex size-11 shrink-0 items-center justify-center gap-1 rounded-full bg-onpanel-wash px-0 text-xs font-medium text-onpanel transition-colors hover:bg-onpanel/20 sm:h-10 sm:w-auto sm:justify-start sm:gap-1.5 sm:px-3 sm:text-small md:hidden"
                type="button"
                onClick={filters.onOpen}
              >
                <ListFilter aria-hidden className="size-3.5 sm:size-4" />
                <span className="hidden sm:inline">{t('island.filters')}</span>
                {filters.count > 0 ? (
                  <span
                    aria-hidden
                    className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-sky px-1 text-caption leading-5 font-semibold text-ink tabular-nums"
                  >
                    {filters.count}
                  </span>
                ) : null}
              </m.button>
            ) : null}

            <m.button
              layout
              aria-current={view === 'news' ? 'page' : undefined}
              aria-label={t('island.news')}
              className={islandIconButton(view === 'news')}
              type="button"
              onClick={onOpenNews}
              onFocus={onPrefetchNews}
              onMouseEnter={onPrefetchNews}
              onPointerDown={onPrefetchNews}
            >
              <Bell aria-hidden className="size-4" />
            </m.button>

            <m.button
              layout
              aria-current={view === 'help' ? 'page' : undefined}
              aria-label={t('island.help')}
              className={islandIconButton(view === 'help')}
              type="button"
              onClick={onOpenHelp}
              onFocus={onPrefetchHelp}
              onMouseEnter={onPrefetchHelp}
              onPointerDown={onPrefetchHelp}
            >
              <HelpCircle aria-hidden className="size-4" />
            </m.button>

            <PreferencesButton
              active={view === 'settings' || view === 'changelog'}
              open={menuOpen}
              unseen={unseen}
              onPrefetch={onPrefetchSettings}
              onToggle={() => setMenuOpen((current) => !current)}
            />
          </m.div>
        </m.header>

        <PreferencesPopover
          display={display}
          install={install}
          open={menuOpen}
          theme={theme}
          onChangeDisplay={onChangeDisplay}
          onChangeTheme={onChangeTheme}
          onClose={() => setMenuOpen(false)}
          onOpenSettings={onOpenSettings}
          onOpenChangelog={onOpenChangelog}
          onOpenFeedback={onOpenFeedback}
          onPrefetchChangelog={onPrefetchChangelog}
          onPrefetchSettings={onPrefetchSettings}
          unseen={unseen}
        />
      </div>
    </div>
  )
}
