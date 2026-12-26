import type { MessageKey } from '../../lib/i18n.ts'
import {
  PROFILE_SECTIONS,
  type ProfileSectionId,
} from '../profile/profile-sections.ts'

/** Las tarjetas de "Esta app": cómo se ve y cómo se mueve JobIt en este
 * dispositivo. Tienen su propio grupo. */
export const APP_SECTIONS = [
  {
    id: 'apariencia',
    title: 'settings.tab.appearance',
    hint: 'settings.theme.hint',
  },
  {
    id: 'idioma',
    title: 'settings.tab.language',
    hint: 'settings.language.hint',
  },
  {
    id: 'accesibilidad',
    title: 'settings.tab.accessibility',
    hint: 'settings.a11y.hint',
  },
] as const satisfies readonly {
  id: string
  title: MessageKey
  hint: MessageKey
}[]

export type AppSectionId = (typeof APP_SECTIONS)[number]['id']
export type SectionId = ProfileSectionId | AppSectionId

/** Cada tarjeta de Configuración: su ancla, su título y su línea de ayuda. */
export const SECTIONS: readonly {
  id: SectionId
  title: MessageKey
  hint: MessageKey | null
}[] = [...PROFILE_SECTIONS, ...APP_SECTIONS]

/** Los cinco grupos que reemplazan las dos filas de pestañas. El orden de
 * `sections` es el orden de las tarjetas en la página y en el índice. */
export const GROUPS = [
  {
    id: 'sobre-vos',
    label: 'settings.group.about',
    sections: [
      'perfil',
      'cv',
      'cv-datos',
      'cv-redes',
      'cv-extra',
      'cv-buscojobs',
    ],
  },
  {
    id: 'que-buscas',
    label: 'settings.group.looking',
    sections: ['cv-puesto', 'busqueda', 'fuentes'],
  },
  {
    id: 'autoconocimiento',
    label: 'settings.group.self',
    sections: ['autoconocimiento'],
  },
  {
    id: 'cuenta-y-privacidad',
    label: 'settings.group.account',
    sections: ['cuenta', 'dispositivos', 'agentes', 'privacidad', 'ia'],
  },
  {
    id: 'esta-app',
    label: 'settings.group.app',
    sections: ['apariencia', 'idioma', 'accesibilidad'],
  },
] as const satisfies readonly {
  id: string
  label: MessageKey
  sections: readonly SectionId[]
}[]

export type GroupId = (typeof GROUPS)[number]['id']

export interface Place {
  group: GroupId
  /** La tarjeta a la que se llegó; sin ella, el grupo entero desde arriba. */
  section: SectionId | null
}

export const DEFAULT_PLACE: Place = { group: 'sobre-vos', section: null }

/** Las tarjetas que son de la app y no del perfil. */
export const APP_SECTION_IDS: readonly string[] = APP_SECTIONS.map(
  (section) => section.id,
)

/** Las anclas de antes siguen abriendo donde quedó lo que nombran: `#tema` y
 * `#escala` son la tarjeta Apariencia, `#preferencias` (del perfil) es
 * Búsqueda. */
const ALIASES: Record<string, SectionId> = {
  tema: 'apariencia',
  escala: 'apariencia',
  preferencias: 'busqueda',
}

const isSection = (id: string): id is SectionId =>
  SECTIONS.some((section) => section.id === id)

const isGroup = (id: string): id is GroupId =>
  GROUPS.some((group) => group.id === id)

/** El grupo que contiene una tarjeta. */
export function groupOfSection(section: SectionId): GroupId {
  const found = GROUPS.find((group) =>
    (group.sections as readonly SectionId[]).includes(section),
  )
  return found?.id ?? DEFAULT_PLACE.group
}

/** Las tarjetas de un grupo, en orden. */
export function sectionsOfGroup(group: GroupId): readonly SectionId[] {
  const found = GROUPS.find((entry) => entry.id === group)
  return found?.sections ?? []
}

export interface SectionEdge {
  id: SectionId
  /** Borde superior de la tarjeta en el viewport. */
  top: number
  /** Línea donde la deja su ancla: scroll-padding + scroll-margin. */
  anchor: number
}

/**
 * La tarjeta activa según el scroll: la última cuyo borde superior ya cruzó
 * su línea de anclaje (no un número fijo, así al entrar por un ancla la
 * tarjeta destino queda marcada y no la anterior). Al final de la página
 * manda la última presente; sin ninguna, `null`.
 */
export function activeSectionAt(
  edges: readonly SectionEdge[],
  atBottom: boolean,
): SectionId | null {
  const last = edges[edges.length - 1]
  if (!last) return null
  if (atBottom) return last.id
  let current: SectionId | null = null
  for (const edge of edges) {
    if (edge.top <= edge.anchor + 1) current = edge.id
  }
  return current ?? edges[0]?.id ?? null
}

/**
 * Lo que nombra el ancla (`#cv`, `#que-buscas`, `#tema`): una tarjeta, con su
 * grupo, o un grupo entero. `null` si no nombra nada que exista (sin ancla, o
 * una que no es de acá): quien llama se queda donde estaba.
 */
export function placeFromHash(hash: string): Place | null {
  const raw = hash.replace(/^#/, '')
  const anchor = Object.hasOwn(ALIASES, raw) ? (ALIASES[raw] ?? raw) : raw
  if (isSection(anchor))
    return { group: groupOfSection(anchor), section: anchor }
  if (isGroup(anchor)) return { group: anchor, section: null }
  return null
}

/** Lo que va después del `#` para volver a este lugar. */
export const hashOf = (place: Place): string => place.section ?? place.group
