import { type Job } from '../types.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { paragraphs } from './job-text.ts'
import { layout } from './layout.ts'
import { jobListHtml } from './listing.ts'
import { categoryLabel } from '@jobit/worker/categories'
import { type ContentItem } from '@jobit/worker/content/types'

/**
 * El `FAQPage` de una página de entrevista. Solo con preguntas reales: una
 * lista vacía no se marca, porque un marcado sin contenido es justo lo que se
 * penaliza.
 */
export function faqPageLd(
  items: ContentItem[],
): Record<string, unknown> | null {
  const faqs = items.filter((item) => item.kind === 'faq')
  if (faqs.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.title,
      acceptedAnswer: { '@type': 'Answer', text: item.body },
    })),
  }
}

/** Un puesto con guía propia, para enlazarlo desde la guía de su rubro. */
export interface RoleGuideLink {
  role: string
  name: string
}

/**
 * La guía de entrevista de un rubro: las preguntas que más se repiten, las
 * habilidades que importan y las ofertas de ese rubro. Es contenido de
 * intención alta ("preguntas de entrevista para X en Uruguay"), así que va con
 * `FAQPage` en JSON-LD y enlace a la vista filtrada de la app.
 */
export function interviewPageHtml(
  slug: string,
  jobs: Job[],
  items: ContentItem[],
  guides: RoleGuideLink[] = [],
): string {
  const label = categoryLabel(slug)
  const questions = items.filter((item) => item.kind === 'faq')
  const topics = items.filter((item) => item.kind === 'topic')

  const questionBlocks = questions
    .map((item) => `<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)
    .join('')
  const topicBlocks = topics
    .map((item) => `<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)
    .join('')

  const body = `
<h1>Preguntas de entrevista de ${escapeHtml(label)} en Uruguay</h1>
<p>Las preguntas que más se repiten en las entrevistas de ${escapeHtml(label)}, y las habilidades y temas que conviene tener a mano.</p>
<a class="cta" href="${escapeHtml(publicOrigin())}/?category=${encodeURIComponent(slug)}">Ver las ofertas de ${escapeHtml(label)} en JobIt</a>
${questionBlocks ? `<h2>Preguntas frecuentes</h2>${questionBlocks}` : ''}
${topicBlocks ? `<h2>Habilidades y temas</h2>${topicBlocks}` : ''}
${
  guides.length > 0
    ? `<h2>Guías por puesto</h2><ul>${guides
        .map(
          (guide) =>
            `<li><a href="${escapeHtml(publicOrigin())}/entrevista/${encodeURIComponent(slug)}/${encodeURIComponent(guide.role)}">Entrevista de ${escapeHtml(guide.name)}</a></li>`,
        )
        .join('')}</ul>`
    : ''
}
${
  jobs.length > 0
    ? `<h2>Ofertas de ${escapeHtml(label)}</h2><ul class="jobs">${jobListHtml(jobs)}</ul><p class="muted">${jobs.length} ofertas${jobs.length > 100 ? ' (mostrando las primeras 100)' : ''}.</p>`
    : ''
}`

  return layout(
    {
      title: `Preguntas de entrevista de ${label} en Uruguay · JobIt`,
      description: `Las preguntas más repetidas en entrevistas de ${label} en Uruguay, con respuestas, habilidades que importan y las ofertas del rubro.`,
      path: `/entrevista/${encodeURIComponent(slug)}`,
      jsonLd: faqPageLd(items),
    },
    body,
  )
}
