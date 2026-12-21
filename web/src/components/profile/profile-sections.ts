import type { MessageKey } from '../../lib/i18n.ts'

/** Las tarjetas del perfil en Configuración, en el orden en que se leen. El id
 * es el ancla (`?view=settings#cv`); el título y la línea de ayuda salen del
 * diccionario. Cómo se agrupan lo decide `settings/settings-groups.ts`. */
export const PROFILE_SECTIONS = [
  {
    id: 'perfil',
    title: 'settings.card.perfil',
    hint: 'settings.card.perfilHint',
  },
  { id: 'cv', title: 'settings.card.cv', hint: 'settings.card.cvHint' },
  {
    id: 'cv-datos',
    title: 'settings.card.cvData',
    hint: 'settings.card.cvDataHint',
  },
  {
    id: 'cv-redes',
    title: 'settings.card.cvLinks',
    hint: 'settings.card.cvLinksHint',
  },
  {
    id: 'cv-puesto',
    title: 'settings.card.cvRole',
    hint: 'settings.card.cvRoleHint',
  },
  {
    id: 'cv-extra',
    title: 'settings.card.cvExtra',
    hint: 'settings.card.cvExtraHint',
  },
  {
    id: 'cv-buscojobs',
    title: 'settings.card.buscojobs',
    hint: 'settings.card.buscojobsHint',
  },
  {
    id: 'busqueda',
    title: 'settings.card.search',
    hint: 'settings.card.searchHint',
  },
  {
    id: 'fuentes',
    title: 'settings.card.sources',
    hint: 'settings.card.sourcesHint',
  },
  { id: 'autoconocimiento', title: 'settings.card.test', hint: null },
  {
    id: 'cuenta',
    title: 'settings.card.account',
    hint: 'settings.card.accountHint',
  },
  {
    id: 'dispositivos',
    title: 'settings.card.devices',
    hint: 'deviceSync.hint',
  },
  {
    id: 'agentes',
    title: 'settings.card.agents',
    hint: 'settings.card.agentsHint',
  },
  {
    id: 'privacidad',
    title: 'settings.card.privacy',
    hint: 'settings.card.privacyHint',
  },
  {
    id: 'ia',
    title: 'settings.card.ai',
    hint: 'settings.card.aiHint',
  },
] as const satisfies readonly {
  id: string
  title: MessageKey
  hint: MessageKey | null
}[]

export type ProfileSectionId = (typeof PROFILE_SECTIONS)[number]['id']
