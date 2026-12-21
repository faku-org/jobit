import {
  ArrowLeft,
  Brain,
  Compass,
  Lock,
  Palette,
  ShieldCheck,
  UserRound,
} from '../../lib/icons.tsx'
import type { IconComponent } from '../../lib/icons.tsx'
import {
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { takePendingCode } from '../../lib/deviceSync.ts'
import { type Display, SCALES } from '../../lib/display.ts'
import { LOCALES, isSelectable } from '../../lib/i18n.ts'
import { THEME_OPTIONS } from '../../lib/theme-options.ts'
import type { Theme } from '../../lib/types.ts'
import { PanelChip, PanelGroup } from '../profile/PanelControls.tsx'
import {
  type ProfileProps,
  ProfileSection,
} from '../profile/ProfileSections.tsx'
import { Switch } from '../ui/Switch.tsx'
import { SectionTransition } from '../ui/SectionTransition.tsx'
import { Tabs } from '../ui/Tabs.tsx'
import { ConfigPanel } from './ConfigPanel.tsx'
import {
  APP_SECTION_IDS,
  DEFAULT_PLACE,
  GROUPS,
  type AppSectionId,
  type GroupId,
  type Place,
  type SectionEdge,
  type SectionId,
  SECTIONS,
  activeSectionAt,
  groupOfSection,
  hashOf,
  placeFromHash,
  sectionsOfGroup,
} from './settings-groups.ts'

type SettingsPageProps = ProfileProps & {
  theme: Theme
  display: Display
  onChangeTheme: (theme: Theme) => void
  onChangeDisplay: (display: Display) => void
  onBack: () => void
}

const GROUP_ICONS: Record<GroupId, IconComponent> = {
  'sobre-vos': UserRound,
  'que-buscas': Compass,
  autoconocimiento: Brain,
  'cuenta-y-privacidad': Lock,
  'esta-app': Palette,
}

const isAppSection = (id: SectionId): id is AppSectionId =>
  APP_SECTION_IDS.includes(id)

/**
 * Configuración: cinco grupos (Sobre vos, Qué buscás, Autoconocimiento,
 * Cuenta y privacidad, Esta app) en lugar de dos filas de pestañas. Cada grupo
 * es una columna de tarjetas sobre fondo claro y la página scrollea normal. En
 * escritorio, un índice fijo a la izquierda lista los grupos y, bajo el
 * abierto, sus tarjetas; la tarjeta marcada sigue el scroll. En el teléfono,
 * una fila de cinco pestañas.
 *
 * Dónde se está va en el ancla (`?view=settings#cv`, `#que-buscas`) con
 * `replaceState`, para que Atrás siga volviendo al listado. Un ancla de tarjeta
 * abre su grupo y la trae a la vista; el QR de otro dispositivo cae en
 * Dispositivos.
 */
export function SettingsPage({
  theme,
  display,
  onChangeTheme,
  onChangeDisplay,
  onBack,
  ...profileProps
}: SettingsPageProps) {
  const t = useT()
  const heading = useRef<HTMLHeadingElement>(null)
  const tabs = useRef<HTMLDivElement>(null)
  /* El QR de otro dispositivo abre acá: el código llegó en el fragmento y ya se
     sacó de la barra, así que se pregunta por él y no por el ancla. */
  const [place, setPlace] = useState<Place>(() =>
    takePendingCode() !== null
      ? { group: 'cuenta-y-privacidad', section: 'dispositivos' }
      : (placeFromHash(window.location.hash) ?? DEFAULT_PLACE),
  )
  const [activeSection, setActiveSection] = useState<SectionId>(
    () => place.section ?? sectionsOfGroup(place.group)[0] ?? 'perfil',
  )
  const opened = useRef(place)
  const handled = useRef<Place | null>(null)
  const set = <K extends keyof Display>(key: K, value: Display[K]) =>
    onChangeDisplay({ ...display, [key]: value })

  useEffect(() => {
    if (!window.location.hash) heading.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const url = new URL(window.location.href)
    url.hash = hashOf(place)
    window.history.replaceState(window.history.state, '', url)
  }, [place])

  /* Cada lugar nuevo se muestra una vez: una tarjeta se trae a la vista y un
     grupo arranca desde arriba. Al abrir sin ancla no se mueve nada. */
  useLayoutEffect(() => {
    if (handled.current === place) return
    handled.current = place
    if (place.section) {
      document.getElementById(place.section)?.scrollIntoView({ block: 'start' })
    } else if (place !== opened.current) {
      window.scrollTo({ top: 0 })
    }
    tabs.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [place])

  useEffect(() => {
    setActiveSection(
      place.section ?? sectionsOfGroup(place.group)[0] ?? 'perfil',
    )
  }, [place])

  /* La tarjeta marcada en el índice sigue el scroll: la última cuyo borde ya
     cruzó su línea de anclaje (donde la deja `scrollIntoView`). Al final de
     la página manda la última. */
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const ids = sectionsOfGroup(place.group)
      if (ids.length === 0) return
      const root = getComputedStyle(document.documentElement)
      const scrollPadding = parseFloat(root.scrollPaddingTop) || 0
      const edges: SectionEdge[] = []
      for (const id of ids) {
        const element = document.getElementById(id)
        if (!element) continue
        const scrollMargin =
          parseFloat(getComputedStyle(element).scrollMarginTop) || 0
        edges.push({
          id,
          top: element.getBoundingClientRect().top,
          anchor: scrollPadding + scrollMargin,
        })
      }
      if (edges.length === 0) return
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      const next = activeSectionAt(edges, atBottom)
      if (next === null) return
      setActiveSection((previous) => (previous === next ? previous : next))
    }
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [place.group])

  useEffect(() => {
    const onHashChange = () =>
      setPlace((current) => placeFromHash(window.location.hash) ?? current)
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const go = (next: Place) => (event: MouseEvent) => {
    /* Es un enlace con ancla (se puede copiar o abrir aparte), pero acá el
       cambio lo hace el estado: la barra se reescribe con replaceState. */
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
      return
    event.preventDefault()
    setPlace(next)
  }

  const renderSection = (id: SectionId) =>
    isAppSection(id) ? (
      <AppCard
        key={id}
        display={display}
        id={id}
        set={set}
        theme={theme}
        onChangeTheme={onChangeTheme}
      />
    ) : (
      <ProfileSection key={id} section={id} {...profileProps} />
    )

  const sections = sectionsOfGroup(place.group)
  const titleOf = (id: SectionId): string => {
    const entry = SECTIONS.find((section) => section.id === id)
    return entry ? t(entry.title) : id
  }

  return (
    <div className="mt-2 flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <button
          aria-label={t('settings.back')}
          className="grid size-8 pointer-coarse:size-11 shrink-0 place-items-center rounded-full bg-surface text-muted shadow-[var(--shadow-hairline)] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          type="button"
          onClick={onBack}
        >
          <ArrowLeft aria-hidden className="size-4" />
        </button>
        <h1
          ref={heading}
          className="text-xl font-semibold tracking-tight text-ink"
          tabIndex={-1}
        >
          {t('settings.title')}
        </h1>
        <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
          <ShieldCheck aria-hidden className="size-3.5 shrink-0 text-brand" />
          {t('settings.privacyNote')}
        </p>
      </div>

      <div className="md:grid md:grid-cols-[14.5rem_minmax(0,1fr)] md:items-start md:gap-10">
        <nav
          aria-label={t('settings.nav')}
          className="sticky top-28 hidden md:block"
        >
          <ul className="flex flex-col gap-1">
            {GROUPS.map((group) => {
              const active = group.id === place.group
              const Icon = GROUP_ICONS[group.id]
              return (
                <li key={group.id}>
                  <a
                    aria-current={active ? 'true' : undefined}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                      active
                        ? 'bg-panel text-onpanel'
                        : 'text-muted hover:bg-surface hover:text-ink'
                    }`}
                    href={`#${group.id}`}
                    onClick={go({ group: group.id, section: null })}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    {t(group.label)}
                  </a>
                  {active ? (
                    <ul
                      aria-label={t('settings.navInPage')}
                      className="mt-1 mb-2 ml-5 flex flex-col border-l border-sky/50 pl-3"
                    >
                      {group.sections.map((id) => (
                        <li key={id}>
                          <a
                            aria-current={
                              activeSection === id ? 'location' : undefined
                            }
                            className={`block rounded-lg py-1.5 text-xs transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                              activeSection === id
                                ? 'font-medium text-ink'
                                : 'text-muted'
                            }`}
                            href={`#${id}`}
                            onClick={go({
                              group: groupOfSection(id),
                              section: id,
                            })}
                          >
                            {titleOf(id)}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="min-w-0 md:max-w-[45rem]">
          <div
            ref={tabs}
            className="sticky top-[calc(4.25rem+env(safe-area-inset-top))] z-10 -mx-4 mb-4 bg-mist px-4 py-2 md:hidden"
          >
            <Tabs
              label={t('settings.nav')}
              layoutId="settings-group"
              scroll
              options={GROUPS.map((group) => ({
                value: group.id,
                label: t(group.label),
                icon: GROUP_ICONS[group.id],
              }))}
              value={place.group}
              onChange={(group) => setPlace({ group, section: null })}
            />
          </div>

          <SectionTransition className="flex flex-col gap-5" id={place.group}>
            {sections.map(renderSection)}
          </SectionTransition>
        </div>
      </div>
    </div>
  )
}

/** Una tarjeta de "Esta app": cómo se ve y cómo se mueve en este dispositivo. */
function AppCard({
  id,
  theme,
  display,
  set,
  onChangeTheme,
}: {
  id: AppSectionId
  theme: Theme
  display: Display
  set: <K extends keyof Display>(key: K, value: Display[K]) => void
  onChangeTheme: (theme: Theme) => void
}) {
  const t = useT()

  switch (id) {
    case 'apariencia':
      return (
        <ConfigPanel
          hint={t('settings.theme.hint')}
          id="apariencia"
          title={t('settings.tab.appearance')}
        >
          <PanelGroup title={t('settings.theme.group')}>
            {THEME_OPTIONS.map((option) => (
              <PanelChip
                key={option.value}
                active={theme === option.value}
                onClick={() => onChangeTheme(option.value)}
              >
                <option.icon aria-hidden className="size-3.5" />
                {t(option.label)}
              </PanelChip>
            ))}
          </PanelGroup>
          <div>
            <PanelGroup title={t('settings.scale.group')}>
              {SCALES.map((scale) => (
                <PanelChip
                  key={scale}
                  active={display.scale === scale}
                  onClick={() => set('scale', scale)}
                >
                  {scale} %
                </PanelChip>
              ))}
            </PanelGroup>
            <p className="mt-2 text-xs leading-relaxed text-onpanel-muted">
              {t('settings.scale.hint')}
            </p>
          </div>
          <div>
            <PanelGroup title={t('settings.corners.group')}>
              <PanelChip
                active={display.corners === 'round'}
                onClick={() => set('corners', 'round')}
              >
                {t('settings.corners.round')}
              </PanelChip>
              <PanelChip
                active={display.corners === 'apple'}
                onClick={() => set('corners', 'apple')}
              >
                {t('settings.corners.apple')}
              </PanelChip>
            </PanelGroup>
            <p className="mt-2 text-xs leading-relaxed text-onpanel-muted">
              {t('settings.corners.hint')}
            </p>
          </div>
        </ConfigPanel>
      )
    case 'idioma':
      return (
        <ConfigPanel
          hint={t('settings.language.hint')}
          id="idioma"
          title={t('settings.tab.language')}
        >
          <PanelGroup title={t('settings.language.group')}>
            {LOCALES.map((language) => (
              <PanelChip
                key={language.code}
                active={display.locale === language.code}
                disabled={!isSelectable(language.code)}
                onClick={() => set('locale', language.code)}
              >
                <span lang={language.lang}>{language.label}</span>
                {language.beta ? (
                  <span className="text-caption font-normal">
                    · {t('menu.beta')}
                  </span>
                ) : null}
              </PanelChip>
            ))}
          </PanelGroup>
        </ConfigPanel>
      )
    case 'accesibilidad':
      return (
        <ConfigPanel
          hint={t('settings.a11y.hint')}
          id="accesibilidad"
          title={t('settings.tab.accessibility')}
        >
          <Switch
            checked={display.reduceMotion}
            hint={t('settings.a11y.motionHint')}
            label={t('settings.a11y.motion')}
            onChange={(value) => set('reduceMotion', value)}
          />
          <Switch
            checked={display.highContrast}
            hint={t('settings.a11y.contrastHint')}
            label={t('settings.a11y.contrast')}
            onChange={(value) => set('highContrast', value)}
          />
          <Switch
            checked={display.underlineLinks}
            hint={t('settings.a11y.linksHint')}
            label={t('settings.a11y.links')}
            onChange={(value) => set('underlineLinks', value)}
          />
        </ConfigPanel>
      )
  }
}
