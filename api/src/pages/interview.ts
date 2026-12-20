import { type Job } from '../types.ts'
import { button, grid, hero, panel, section, stack } from './components.ts'
import { escapeHtml } from './html.ts'
import { paragraphs } from './job-text.ts'
import { layout } from './layout.ts'
import { jobCountNote, jobListHtml } from './listing.ts'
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

  const qa = (item: ContentItem): string =>
    panel(`<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)

  const body = `
${hero(
  'Guía de entrevista',
  `Preguntas de entrevista de ${escapeHtml(label)} en Uruguay`,
  `Las preguntas que más se repiten en las entrevistas de ${escapeHtml(label)}, y las habilidades y temas que conviene tener a mano.`,
  [
    button(
      `/?category=${encodeURIComponent(slug)}`,
      `Ver las ofertas de ${escapeHtml(label)} en JobIt`,
    ),
  ],
)}
${questions.length > 0 ? section('preguntas', 'Preguntas frecuentes', stack(questions.map(qa))) : ''}
${topics.length > 0 ? section('temas', 'Habilidades y temas', stack(topics.map(qa))) : ''}
${
  guides.length > 0
    ? section(
        'puestos',
        'Guías por puesto',
        grid(
          guides.map(
            (guide) =>
              `<a class="card card-link" href="/entrevista/${encodeURIComponent(slug)}/${encodeURIComponent(guide.role)}"><strong>Entrevista de ${escapeHtml(guide.name)}</strong></a>`,
          ),
        ),
      )
    : ''
}
${
  jobs.length > 0
    ? section(
        'ofertas',
        `Ofertas de ${escapeHtml(label)}`,
        `<ul class="jobs">${jobListHtml(jobs)}</ul>`,
        jobCountNote(jobs.length),
      )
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
