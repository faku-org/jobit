import {
  Check,
  ChevronRight,
  Download,
  MessageSquarePlus,
  SlidersHorizontal,
  Sparkles,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import type { InstallPrompt } from '../../hooks/useInstallPrompt.ts'
import { useT } from '../../hooks/useLocale.ts'
import type { Display } from '../../lib/display.ts'
import { LOCALES, isSelectable } from '../../lib/i18n.ts'
import { fadeUpTransition } from '../../lib/motion.ts'
import { menuItemClass, popoverClass } from '../../lib/styles.ts'
import { THEME_OPTIONS } from '../../lib/theme-options.ts'
import type { Theme } from '../../lib/types.ts'

interface PreferencesButtonProps {
  open: boolean
  /** La página de Configuración está abierta: el botón se ve encendido. */
  active: boolean
  /** Hay una versión que esta persona todavía no vio: el punto en el botón. */
  unseen: boolean
  onToggle: () => void
  onPrefetch: () => void
}

/** El botón de la isla. Abre el menú; no navega. */
export function PreferencesButton({
  open,
  active,
  unseen,
  onToggle,
  onPrefetch,
}: PreferencesButtonProps) {
  const t = useT()
  const lit = active || open

  return (
    <m.button
      layout
      aria-current={active ? 'page' : undefined}
      aria-expanded={open}
      aria-haspopup="menu"
      aria-label={t('island.preferences')}
      className={`inline-flex h-8 pointer-coarse:h-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-medium transition-colors sm:px-3 w-8 sm:w-auto ${
        lit
          ? 'bg-sky text-ink hover:bg-sky/80'
          : 'bg-onpanel-wash text-onpanel/80 hover:bg-onpanel/20 hover:text-onpanel'
      }`}
      type="button"
      onClick={onToggle}
      onFocus={onPrefetch}
      onMouseEnter={onPrefetch}
      onPointerDown={onPrefetch}
    >
      <SlidersHorizontal aria-hidden className="size-3.5" />
      <span className="hidden sm:inline">{t('island.preferences')}</span>
      {unseen ? (
        <span
          aria-label={t('changelog.unseen')}
          className="size-1.5 shrink-0 rounded-full bg-brand"
        />
      ) : null}
    </m.button>
  )
}

interface PreferencesPopoverProps {
  open: boolean
  theme: Theme
  display: Display
  onChangeTheme: (theme: Theme) => void
  onChangeDisplay: (display: Display) => void
  onOpenSettings: () => void
  onOpenChangelog: () => void
  onOpenFeedback: () => void
  unseen: boolean
  onPrefetchSettings: () => void
  onPrefetchChangelog: () => void
  /** Instalar la app web, cuando el navegador la ofrece. */
  install: InstallPrompt
  onClose: () => void
}

const groupLabelClass = 'px-2.5 pt-1.5 pb-1 text-xs font-semibold text-ink'

/**
 * El menú de Preferencias: tema e idioma se eligen ahí mismo y Configuración
 * lleva a la página. Lo dibuja la isla fuera del `header` (que recorta lo que
 * se sale), colgado del borde derecho.
 */
export function PreferencesPopover({
  open,
  theme,
  display,
  onChangeTheme,
  onChangeDisplay,
  onOpenSettings,
  onOpenChangelog,
  onOpenFeedback,
  unseen,
  onPrefetchSettings,
  onPrefetchChangelog,
  install,
  onClose,
}: PreferencesPopoverProps) {
  const t = useT()

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          animate={{ opacity: 1, y: 0 }}
          className={`${popoverClass} pointer-events-auto top-full right-0 mt-2 w-60`}
          exit={{ opacity: 0, y: -4 }}
          initial={{ opacity: 0, y: -4 }}
          role="menu"
          transition={fadeUpTransition}
        >
          <div aria-label={t('menu.theme')} role="group">
            <p aria-hidden className={groupLabelClass}>
              {t('menu.theme')}
            </p>
            {THEME_OPTIONS.map((option) => {
              const selected = theme === option.value
              return (
                <button
                  key={option.value}
                  aria-checked={selected}
                  className={menuItemClass}
                  role="menuitemradio"
                  type="button"
                  onClick={() => onChangeTheme(option.value)}
                >
                  <option.icon
                    aria-hidden
                    className="size-3.5 shrink-0 text-brand"
                  />
                  <span className="flex-1">{t(option.label)}</span>
                  {selected ? (
                    <Check aria-hidden className="size-3.5 text-brand" />
                  ) : null}
                </button>
              )
            })}
          </div>

          <div
            aria-label={t('menu.language')}
            className="mt-1 border-t border-line pt-1"
            role="group"
          >
            <p aria-hidden className={groupLabelClass}>
              {t('menu.language')}
            </p>
            {LOCALES.map((language) => {
              const selectable = isSelectable(language.code)
              const selected = display.locale === language.code
              return (
                <button
                  key={language.code}
                  aria-checked={selected}
                  className={`${menuItemClass} disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-soft`}
                  disabled={!selectable}
                  role="menuitemradio"
                  type="button"
                  onClick={() =>
                    onChangeDisplay({ ...display, locale: language.code })
                  }
                >
                  <span className="flex-1">{language.label}</span>
                  {language.beta ? (
                    <span className="text-caption text-muted">
                      {t('menu.beta')}
                    </span>
                  ) : null}
                  {selected ? (
                    <Check aria-hidden className="size-3.5 text-brand" />
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="mt-1 border-t border-line pt-1">
            <button
              className={menuItemClass}
              role="menuitem"
              type="button"
              onClick={() => {
                onClose()
                onOpenSettings()
              }}
              onFocus={onPrefetchSettings}
              onMouseEnter={onPrefetchSettings}
              onPointerDown={onPrefetchSettings}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span>{t('menu.settings')}</span>
                <span className="truncate text-caption font-normal text-muted">
                  {t('menu.settingsHint')}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-3.5 text-muted" />
            </button>
          </div>

          <div className="mt-1 border-t border-line pt-1">
            <button
              className={menuItemClass}
              role="menuitem"
              type="button"
              onClick={() => {
                onClose()
                onOpenChangelog()
              }}
              onFocus={onPrefetchChangelog}
              onMouseEnter={onPrefetchChangelog}
              onPointerDown={onPrefetchChangelog}
            >
              <Sparkles aria-hidden className="size-3.5 shrink-0 text-brand" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span>{t('changelog.title')}</span>
                <span className="truncate text-caption font-normal text-muted">
                  {t('changelog.lead')}
                </span>
              </span>
              {unseen ? (
                <span className="rounded-full bg-brand/10 px-1.5 py-0.5 text-caption font-semibold text-brand">
                  {t('changelog.new')}
                </span>
              ) : (
                <ChevronRight aria-hidden className="size-3.5 text-muted" />
              )}
            </button>
          </div>

          <div className="mt-1 border-t border-line pt-1">
            <button
              className={menuItemClass}
              role="menuitem"
              type="button"
              onClick={() => {
                onClose()
                onOpenFeedback()
              }}
            >
              <MessageSquarePlus
                aria-hidden
                className="size-3.5 shrink-0 text-brand"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span>{t('menu.feedback')}</span>
                <span className="truncate text-caption font-normal text-muted">
                  {t('menu.feedbackHint')}
                </span>
              </span>
              <ChevronRight aria-hidden className="size-3.5 text-muted" />
            </button>
          </div>

          {install.canInstall ? (
            <div className="mt-1 border-t border-line pt-1">
              <button
                className={menuItemClass}
                role="menuitem"
                type="button"
                onClick={() => {
                  void install.install()
                  onClose()
                }}
              >
                <Download
                  aria-hidden
                  className="size-3.5 shrink-0 text-brand"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span>{t('menu.install')}</span>
                  <span className="truncate text-caption font-normal text-muted">
                    {t('menu.installHint')}
                  </span>
                </span>
              </button>
            </div>
          ) : null}
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
