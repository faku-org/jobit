import { CATEGORIES, categoryLabel } from '@jobit/worker/categories'
import {
  roleGuideName,
  roleGuideQuery,
} from '@jobit/worker/content/role-guides'
import type { ContentItem } from '@jobit/worker/content/types'
import { ROLES } from '@jobit/worker/roles'
import {
  escapeHtml,
  faqPageLd,
  jobCountNote,
  jobListHtml,
  layout,
  paragraphs,
  publicOrigin,
  type RoleGuideLink,
} from './pages.ts'
import { button, hero, panel, section, stack } from './pages/components.ts'
import { icon } from './pages/icons.ts'
import type { Job } from './types.ts'

/**
 * La guía de entrevista de un puesto concreto (`/entrevista/<rubro>/<puesto>`).
 *
 * Es el nivel de abajo de `/entrevista/<rubro>`: el contenido lleva `roles` (los
 * slugs de `worker/src/roles.ts`) además de `categories`, y una guía existe solo
 * si hay preguntas o temas para ese par. Sin contenido no hay página: el 404 es
 * lo que evita publicar una guía vacía.
 */

export interface RoleGuideRef extends RoleGuideLink {
  category: string
}

const ROLE_LABEL = new Map(ROLES.map((role) => [role.slug, role.label]))

/** Cómo se nombra el puesto: el nombre curado y, si no hay, el del catálogo. */
export const roleName = (role: string): string =>
  roleGuideName(role) ?? ROLE_LABEL.get(role) ?? role

/**
 * Los pares rubro/puesto que tienen guía, sacados del contenido y no de una
 * lista aparte: lo que se sume por la ingesta aparece solo. Se descartan los
 * que no existen en los catálogos, porque serían URLs que siempre dan 404.
 */
export function roleGuides(items: ContentItem[]): RoleGuideRef[] {
  const found = new Map<string, RoleGuideRef>()

  for (const item of items) {
    if (item.kind !== 'faq' && item.kind !== 'topic') continue
    for (const role of item.roles) {
      if (!ROLE_LABEL.has(role)) continue
      for (const category of item.categories) {
        if (!CATEGORIES.some((entry) => entry.slug === category)) continue
        found.set(`${category}/${role}`, {
          category,
          role,
          name: roleName(role),
        })
      }
    }
  }

  const order = (category: string): number =>
    CATEGORIES.findIndex((entry) => entry.slug === category)

  return [...found.values()].sort(
    (a, b) =>
      order(a.category) - order(b.category) || a.name.localeCompare(b.name),
  )
}

export function roleInterviewPageHtml(
  category: string,
  role: string,
  jobs: Job[],
  items: ContentItem[],
): string {
  const name = roleName(role)
  const rubro = categoryLabel(category)
  const origin = publicOrigin()
  const path = `/entrevista/${encodeURIComponent(category)}/${encodeURIComponent(role)}`
  const query = roleGuideQuery(role) ?? name

  const questions = items.filter((item) => item.kind === 'faq')
  const topics = items.filter((item) => item.kind === 'topic')
  const block = (item: ContentItem): string =>
    panel(`<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)

  const body = `
<a class="back" href="/entrevista/${encodeURIComponent(category)}">${icon('back', 16)}Guía de entrevista de ${escapeHtml(rubro)}</a>
${hero(
  'Guía de entrevista',
  `Preguntas de entrevista de ${escapeHtml(name)} en Uruguay`,
  `Las preguntas que suelen hacerse en una entrevista de ${escapeHtml(name)}, con una forma de responderlas, y las habilidades que conviene tener a mano.`,
  [
    button(
      `/?q=${encodeURIComponent(query)}`,
      `Ver las ofertas de ${escapeHtml(name)} en JobIt`,
    ),
  ],
)}
${questions.length > 0 ? section('preguntas', 'Preguntas frecuentes', stack(questions.map(block))) : ''}
${topics.length > 0 ? section('temas', 'Habilidades y temas', stack(topics.map(block))) : ''}
${
  jobs.length > 0
    ? section(
        'ofertas',
        `Ofertas de ${escapeHtml(name)}`,
        `<ul class="jobs">${jobListHtml(jobs)}</ul>`,
        jobCountNote(jobs.length),
      )
    : ''
}`

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'JobIt', item: `${origin}/` },
      {
        '@type': 'ListItem',
        position: 2,
        name: `Entrevista de ${rubro}`,
        item: `${origin}/entrevista/${encodeURIComponent(category)}`,
      },
      { '@type': 'ListItem', position: 3, name, item: `${origin}${path}` },
    ],
  }

  // Un buscador corta el título cerca de los 60 a 70 caracteres: si con el
  // país no entra, el país queda en la descripción y en la página.
  const title = `Preguntas de entrevista de ${name} en Uruguay · JobIt`
  return layout(
    {
      title:
        title.length <= 70
          ? title
          : `Preguntas de entrevista de ${name} · JobIt`,
      description: `Preguntas de entrevista para ${name} en Uruguay, con respuestas sugeridas, las habilidades que importan y las ofertas del puesto.`,
      path,
      jsonLd: [faqPageLd(items), breadcrumbs].filter(
        (block): block is Record<string, unknown> => block !== null,
      ),
    },
    body,
  )
}
