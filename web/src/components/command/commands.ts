import {
  Bookmark,
  Brain,
  Calculator,
  ChartColumn,
  ClipboardCheck,
  Compass,
  Eye,
  FileText,
  Globe,
  HelpCircle,
  KeyRound,
  Landmark,
  LayoutList,
  ListChecks,
  Lock,
  Megaphone,
  Newspaper,
  Palette,
  Plug,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
  UserRound,
  Wrench,
  type IconComponent,
} from '../../lib/icons.tsx'
import { type Locale, type MessageKey, translate } from '../../lib/i18n.ts'
import { fold } from '../../lib/catalog.ts'
import type { SectionId } from '../settings/settings-groups.ts'
import type { SavedTab, View } from '../../lib/types.ts'

export type CommandGroup = 'views' | 'actions' | 'settings'

export const COMMAND_GROUP_ORDER: readonly CommandGroup[] = [
  'views',
  'actions',
  'settings',
]

export const COMMAND_GROUP_LABEL: Record<CommandGroup, MessageKey> = {
  views: 'command.group.views',
  actions: 'command.group.actions',
  settings: 'command.group.settings',
}

export type CommandAction =
  | { kind: 'view'; view: View; tab?: SavedTab }
  | { kind: 'settings'; section: SectionId }
  | { kind: 'replay-onboarding' }
  | { kind: 'ether' }

export interface PaletteCommand {
  id: string
  group: CommandGroup
  icon: IconComponent
  labelKey: MessageKey
  hintKey?: MessageKey
  premium?: boolean
  /** Palabras extra para encontrar el comando sin depender del rótulo. */
  keywords?: string[]
  action: CommandAction
}

/** Lo que la paleta le pide a la app que abra; el `App` lo traduce a estado. */
export interface PaletteDestination {
  view: View
  tab?: SavedTab
  section?: SectionId
  /** Texto para la búsqueda del tablero (`?q=`). */
  query?: string
}

export function paletteCommands(servicesEnabled: boolean): PaletteCommand[] {
  const views: PaletteCommand[] = [
    {
      id: 'view-offers',
      group: 'views',
      icon: LayoutList,
      labelKey: 'command.view.offers',
      keywords: ['inicio', 'home', 'buscar'],
      action: { kind: 'view', view: 'all' },
    },
    {
      id: 'view-saved',
      group: 'views',
      icon: Bookmark,
      labelKey: 'command.view.saved',
      keywords: ['favoritos', 'guardar'],
      action: { kind: 'view', view: 'saved' },
    },
    {
      id: 'view-tracking',
      group: 'views',
      icon: ListChecks,
      labelKey: 'command.view.tracking',
      keywords: ['postulaciones', 'seguimiento'],
      action: { kind: 'view', view: 'saved', tab: 'tracking' },
    },
    {
      id: 'view-applications',
      group: 'views',
      icon: ClipboardCheck,
      labelKey: 'command.view.applications',
      keywords: ['postulaciones', 'aplicaciones'],
      action: { kind: 'view', view: 'postulaciones' },
    },
    ...(servicesEnabled
      ? [
          {
            id: 'view-services',
            group: 'views',
            icon: Wrench,
            labelKey: 'command.view.services',
            keywords: ['oficios', 'servicios'],
            action: { kind: 'view', view: 'services' },
          } satisfies PaletteCommand,
        ]
      : []),
    {
      id: 'view-market',
      group: 'views',
      icon: ChartColumn,
      labelKey: 'command.view.market',
      keywords: ['mercado', 'sueldos', 'rubros'],
      action: { kind: 'view', view: 'market' },
    },
    {
      id: 'view-business',
      group: 'views',
      icon: Landmark,
      labelKey: 'command.view.business',
      keywords: [
        'emprendedores',
        'negocio',
        'monotributo',
        'impuestos',
        'iva',
        'ipc',
        'dolar',
        'salario minimo',
      ],
      action: { kind: 'view', view: 'business' },
    },
    {
      id: 'view-news',
      group: 'views',
      icon: Newspaper,
      labelKey: 'command.view.news',
      keywords: ['noticias', 'novedades'],
      action: { kind: 'view', view: 'news' },
    },
    {
      id: 'view-analyst',
      group: 'views',
      icon: TrendingUp,
      labelKey: 'command.view.analyst',
      keywords: ['analista', 'mercado'],
      action: { kind: 'view', view: 'analyst' },
    },
    {
      id: 'view-test',
      group: 'views',
      icon: Brain,
      labelKey: 'command.view.test',
      keywords: ['autoconocimiento', 'test'],
      action: { kind: 'view', view: 'test' },
    },
    {
      id: 'view-salary',
      group: 'views',
      icon: Calculator,
      labelKey: 'command.view.salary',
      keywords: ['sueldo', 'calculadora', 'comparar'],
      action: { kind: 'view', view: 'salary' },
    },
    {
      id: 'view-help',
      group: 'views',
      icon: HelpCircle,
      labelKey: 'command.view.help',
      keywords: ['ayuda', 'preguntas'],
      action: { kind: 'view', view: 'help' },
    },
    {
      id: 'view-changelog',
      group: 'views',
      icon: Megaphone,
      labelKey: 'command.view.changelog',
      keywords: ['novedades', 'cambios', 'changelog'],
      action: { kind: 'view', view: 'changelog' },
    },
  ]

  const actions: PaletteCommand[] = [
    {
      id: 'action-ether',
      group: 'actions',
      icon: Sparkles,
      labelKey: 'command.action.ether',
      hintKey: 'command.action.etherHint',
      premium: true,
      keywords: ['ether', 'asistente', 'ia', 'preguntar'],
      action: { kind: 'ether' },
    },
    {
      id: 'action-replay-onboarding',
      group: 'actions',
      icon: RotateCcw,
      labelKey: 'command.action.replayOnboarding',
      hintKey: 'command.action.replayOnboardingHint',
      keywords: ['onboarding', 'bienvenida', 'recorrido'],
      action: { kind: 'replay-onboarding' },
    },
  ]

  const settings: PaletteCommand[] = [
    {
      id: 'settings-perfil',
      group: 'settings',
      icon: UserRound,
      labelKey: 'command.settings.profile',
      keywords: ['perfil', 'datos basicos'],
      action: { kind: 'settings', section: 'perfil' },
    },
    {
      id: 'settings-cv',
      group: 'settings',
      icon: FileText,
      labelKey: 'command.settings.cv',
      keywords: ['cv', 'curriculum'],
      action: { kind: 'settings', section: 'cv' },
    },
    {
      id: 'settings-busqueda',
      group: 'settings',
      icon: Compass,
      labelKey: 'command.settings.search',
      keywords: ['preferencias', 'busqueda'],
      action: { kind: 'settings', section: 'busqueda' },
    },
    {
      id: 'settings-fuentes',
      group: 'settings',
      icon: Plug,
      labelKey: 'command.settings.sources',
      keywords: ['fuentes', 'portales'],
      action: { kind: 'settings', section: 'fuentes' },
    },
    {
      id: 'settings-autoconocimiento',
      group: 'settings',
      icon: Brain,
      labelKey: 'command.settings.self',
      keywords: ['autoconocimiento', 'test'],
      action: { kind: 'settings', section: 'autoconocimiento' },
    },
    {
      id: 'settings-cuenta',
      group: 'settings',
      icon: Lock,
      labelKey: 'command.settings.account',
      keywords: ['cuenta', 'sincronizar', 'entrar'],
      action: { kind: 'settings', section: 'cuenta' },
    },
    {
      id: 'settings-dispositivos',
      group: 'settings',
      icon: Smartphone,
      labelKey: 'command.settings.devices',
      keywords: ['dispositivos', 'qr', 'telefono'],
      action: { kind: 'settings', section: 'dispositivos' },
    },
    {
      id: 'settings-privacidad',
      group: 'settings',
      icon: ShieldCheck,
      labelKey: 'command.settings.privacy',
      keywords: ['privacidad', 'borrar', 'datos'],
      action: { kind: 'settings', section: 'privacidad' },
    },
    {
      id: 'settings-ia',
      group: 'settings',
      icon: KeyRound,
      labelKey: 'command.settings.ai',
      keywords: ['ia', 'claves', 'api'],
      action: { kind: 'settings', section: 'ia' },
    },
    {
      id: 'settings-apariencia',
      group: 'settings',
      icon: Palette,
      labelKey: 'command.settings.appearance',
      keywords: ['apariencia', 'tema', 'colores'],
      action: { kind: 'settings', section: 'apariencia' },
    },
    {
      id: 'settings-idioma',
      group: 'settings',
      icon: Globe,
      labelKey: 'command.settings.language',
      keywords: ['idioma', 'lengua'],
      action: { kind: 'settings', section: 'idioma' },
    },
    {
      id: 'settings-accesibilidad',
      group: 'settings',
      icon: Eye,
      labelKey: 'command.settings.accessibility',
      keywords: ['accesibilidad', 'contraste', 'movimiento'],
      action: { kind: 'settings', section: 'accesibilidad' },
    },
  ]

  return [...views, ...actions, ...settings]
}

/** Filtra sin distinguir mayúsculas ni acentos; todas las palabras deben estar. */
export function filterCommands(
  commands: readonly PaletteCommand[],
  query: string,
  locale: Locale,
): PaletteCommand[] {
  const terms = fold(query.trim()).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return [...commands]
  return commands.filter((command) => {
    const haystack = fold(
      [
        translate(locale, command.labelKey),
        command.hintKey ? translate(locale, command.hintKey) : '',
        ...(command.keywords ?? []),
      ].join(' '),
    )
    return terms.every((term) => haystack.includes(term))
  })
}

/** Mueve la selección por todas las filas (comandos y ofertas) con tope. */
export function moveSelection(
  current: number,
  delta: number,
  count: number,
): number {
  if (count <= 0) return -1
  if (current < 0 || current >= count) return delta >= 0 ? 0 : count - 1
  return (current + delta + count) % count
}

/** Ctrl+K o Cmd+K, sin Alt ni Shift: el atajo global de la paleta. */
export function isPaletteShortcut(event: {
  key: string
  ctrlKey: boolean
  metaKey: boolean
  altKey: boolean
  shiftKey: boolean
}): boolean {
  return (
    (event.ctrlKey || event.metaKey) &&
    !event.altKey &&
    !event.shiftKey &&
    event.key.toLowerCase() === 'k'
  )
}
