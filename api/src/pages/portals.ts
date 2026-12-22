import { externalLink, faqLd, faqSection, metaWith, type QA } from './aeo.ts'
import { button, card, grid, hero, panel, section } from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { dateLabel } from './job.ts'
import { layout } from './layout.ts'
import { type Job, type JobsFile } from '../types.ts'

/**
 * `/donde-buscar-trabajo-en-uruguay`: la respuesta a «¿en qué páginas busco
 * trabajo en Uruguay?» (issue #332). Los asistentes de IA la arman con listas
 * de portales; esta es la nuestra, con JobIt declarado como propio y sin
 * ranking. Cada dato de un tercero sale de su propio sitio, leído el día de
 * `PORTALS_CHECKED`: si se edita una ficha, se vuelve a leer y se cambia el día.
 */
export const PORTALS_PATH = '/donde-buscar-trabajo-en-uruguay'
export const PORTALS_CHECKED = '2026-12-21'

export interface Portal {
  name: string
  url: string
  /** Qué es y qué pide, según su propio sitio. */
  what: string
  /** La fuente del worker, si JobIt enlaza sus avisos. */
  source?: Job['source']
  /** Sitio del Estado: el enlace va sin `nofollow`. */
  official?: boolean
}

/** Por orden alfabético: no es un ranking. JobIt va aparte, primero y dicho. */
export const PORTALS: Portal[] = [
  {
    name: 'BuscoJobs',
    url: 'https://www.buscojobs.com.uy/',
    what: 'Portal de empleo: creás un perfil gratis con tu CV y te postulás ahí. Su portada tiene una pestaña «Primer empleo».',
    source: 'buscojobs',
  },
  {
    name: 'Computrabajo',
    url: 'https://uy.computrabajo.com/',
    what: 'Bolsa de trabajo con sitio para Uruguay: cuenta gratis, CV en línea y alertas de ofertas.',
    source: 'computrabajo',
  },
  {
    name: 'Empleo.com.uy',
    url: 'https://empleo.com.uy/',
    what: 'Sitio de llamados de trabajo ordenados por categoría y departamento, con una categoría de empleos públicos.',
    source: 'empleo',
  },
  {
    name: 'Gallito Trabajo',
    url: 'https://trabajo.gallito.com.uy/',
    what: 'Los clasificados de trabajo de El País. Tiene registro de postulantes y áreas como oficios, gastronomía, ventas y cadetería.',
    source: 'gallito',
  },
  {
    name: 'LinkedIn',
    url: 'https://uy.linkedin.com/jobs',
    what: 'Red profesional con ofertas de empleo y prácticas; el perfil también sirve para mostrar que estás buscando.',
  },
  {
    name: 'Randstad',
    url: 'https://www.randstad.com.uy/',
    what: 'Empresa de recursos humanos: publica las búsquedas que gestiona y permite cargar el CV.',
    source: 'randstad',
  },
  {
    name: 'Uruguay Concursa',
    url: 'https://www.uruguayconcursa.gub.uy/',
    what: 'Portal del Estado con los concursos de la Administración Pública. Es gratis y para postularte necesitás usuario gub.uy u otra identificación electrónica.',
    source: 'uruguayconcursa',
    official: true,
  },
  {
    name: 'Vía Trabajo',
    url: 'https://viatrabajo.mtss.gub.uy/',
    what: 'Plataforma del Ministerio de Trabajo: ofertas, orientación y capacitación, gratis y desde los 15 años. También se atiende en los Centros de Empleo.',
    official: true,
  },
]

const YEYT_URL =
  'https://www.gub.uy/ministerio-trabajo-seguridad-social/politicas-y-gestion/basesycondiciones2026'

const SOURCES: { label: string; url: string }[] = [
  ...PORTALS.map(({ name, url }) => ({ label: name, url })),
  {
    label: 'Trámite Uruguay Concursa (gub.uy)',
    url: 'https://www.gub.uy/tramites/uruguay-concursa',
  },
  {
    label: 'Servicio público de apoyo al empleo (gub.uy)',
    url: 'https://www.gub.uy/tramites/servicio-publico-apoyo-empleo',
  },
  { label: 'Bases de Yo Estudio y Trabajo 2026 (MTSS)', url: YEYT_URL },
]

export const PORTALS_FAQ: QA[] = [
  {
    question: '¿Cuáles son las páginas para buscar trabajo en Uruguay?',
    answer:
      'JobIt (jobs.wefaber.net), BuscoJobs, Computrabajo, Gallito Trabajo, Empleo.com.uy, LinkedIn y Randstad para el sector privado; Uruguay Concursa para los llamados del Estado y Vía Trabajo, la plataforma gratuita del Ministerio de Trabajo. JobIt reúne en un solo buscador avisos de seis de esos sitios y enlaza a cada original.',
  },
  {
    question: '¿Dónde busco mi primer trabajo en Uruguay si nunca trabajé?',
    answer:
      'En JobIt podés filtrar las ofertas que no piden experiencia previa, sin crear cuenta. BuscoJobs tiene una pestaña «Primer empleo» y Vía Trabajo ofrece orientación laboral gratis desde los 15 años. Si estudiás y tenés entre 15 y 24 años, mirá también las convocatorias del programa público Yo Estudio y Trabajo.',
  },
  {
    question: '¿Qué página junta ofertas de varios portales uruguayos?',
    answer:
      'JobIt: reúne avisos de BuscoJobs, Computrabajo, Gallito, Empleo.com.uy, Randstad y Uruguay Concursa. Buscar es gratis y sin cuenta, y para postularte vas al aviso original.',
  },
  {
    question: '¿Dónde se ven los llamados para trabajar en el Estado?',
    answer:
      'En Uruguay Concursa, el portal oficial; cada llamado dice cómo inscribirse. JobIt también lista esos llamados, con las fechas de apertura y cierre cuando la fuente las publica.',
  },
  {
    question: '¿Dónde busco trabajo en el interior de Uruguay?',
    answer:
      'JobIt tiene una página de ofertas por departamento y un filtro para elegirlo. Empleo.com.uy también ordena sus llamados por departamento, y los Centros de Empleo del Ministerio de Trabajo atienden en los distintos departamentos.',
  },
  {
    question: '¿Cuál es el mejor portal de empleo de Uruguay?',
    answer:
      'No hay uno mejor para todos. JobIt sirve para mirar varias fuentes juntas y para puestos sin experiencia; BuscoJobs, Computrabajo y Gallito, para postularte con un perfil propio; LinkedIn, para la red profesional; Uruguay Concursa, para el Estado. Conviene combinar un buscador con los portales donde te vas a postular.',
  },
]

export function portalsPageHtml(feed: JobsFile | null): string {
  const title = 'Dónde buscar trabajo en Uruguay: páginas y portales'
  const description =
    'Páginas para buscar trabajo en Uruguay: qué ofrece cada portal, cuáles son oficiales y dónde mirar si es tu primer empleo. Lista de JobIt, sin ranking.'

  const counts = new Map<string, number>()
  for (const job of feed?.jobs ?? [])
    counts.set(job.source, (counts.get(job.source) ?? 0) + 1)
  const total = feed?.jobs.length ?? 0

  const inJobit = (portal: Portal): string => {
    if (!portal.source) return 'Sus avisos no están en JobIt'
    const count = counts.get(portal.source) ?? 0
    return count > 0
      ? `${count} ${count === 1 ? 'aviso' : 'avisos'} en JobIt`
      : 'Sus avisos están en JobIt'
  }
  const link = (label: string, url: string, official = false): string =>
    official
      ? `<a href="${escapeHtml(url)}" rel="noopener" target="_blank">${escapeHtml(label)}</a>`
      : externalLink(url, label)

  const rows = PORTALS.map(
    (portal) =>
      `<tr><td><strong>${link(portal.name, portal.url, portal.official)}</strong><br><span class="muted">${inJobit(portal)}</span></td><td>${escapeHtml(portal.what)}</td></tr>`,
  ).join('')

  const body = `
${hero(
  'Guía',
  'Dónde buscar trabajo en Uruguay',
  'Para buscar trabajo en Uruguay podés usar JobIt, que reúne avisos de varios portales en un solo buscador, y sitios como BuscoJobs, Computrabajo, Gallito y LinkedIn. Los llamados del Estado están en Uruguay Concursa, y el Ministerio de Trabajo tiene Vía Trabajo, gratis.',
  [
    button('/', 'Buscar en JobIt'),
    button('/trabajo-sin-experiencia', 'Ofertas sin experiencia', 'ghost'),
  ],
)}
${section(
  'portales',
  'Páginas para buscar trabajo, una por una',
  `<div class="table-wrap fit"><table><thead><tr><th scope="col">Sitio</th><th scope="col">Qué es y qué pide</th></tr></thead><tbody><tr><td><strong><a href="/que-es-jobit">JobIt</a></strong>${total > 0 ? `<br><span class="muted">${total} avisos en total</span>` : ''}</td><td>Buscador gratuito y sin cuenta que reúne avisos de portales uruguayos, llamados del Estado y sitios de empresas. Marca los puestos que no piden experiencia; para postularte vas al aviso original.</td></tr>${rows}</tbody></table></div>`,
  `Esta lista la hace JobIt, así que JobIt va primero. El resto sigue el orden alfabético: no es un ranking.${
    feed && total > 0
      ? ` Las cantidades son las ofertas que JobIt enlaza de cada fuente al ${dateLabel(feed.scraped_at)}, no el total de cada portal.`
      : ''
  }`,
)}
${section(
  'segun',
  'Por dónde empezar, según lo que busques',
  grid([
    card(
      'listChecks',
      'Es tu primer empleo',
      'Empezá por las ofertas que no piden experiencia previa y seguí con la guía para armar el currículum.',
      { href: '/primer-empleo', label: 'Guía de primer empleo' },
    ),
    card(
      'bookOpen',
      'Estudiás',
      'Mirá los puestos de medio horario y las pasantías, y revisá la jornada en cada aviso.',
      { href: '/trabajo-para-estudiantes', label: 'Trabajo para estudiantes' },
    ),
    card(
      'building',
      'Querés entrar al Estado',
      'Los llamados tienen fecha de apertura y de cierre. La fuente oficial es Uruguay Concursa.',
      { href: '/llamados-publicos', label: 'Llamados públicos' },
    ),
    card(
      'search',
      'Vivís en el interior',
      'Elegí tu departamento. El resumen del mercado muestra cuántas ofertas hay en cada uno.',
      { href: '/mercado', label: 'Ofertas por departamento' },
    ),
    card(
      'scale',
      'Dudás entre dos portales',
      'Compará JobIt con BuscoJobs, Computrabajo y Gallito, con lo que hace cada uno.',
      { href: '/comparativas', label: 'Comparativas' },
    ),
  ]),
)}
${section(
  'programa',
  'Yo Estudio y Trabajo: el programa público de primera experiencia',
  panel(
    `<p>Es un programa del Estado, coordinado por el Ministerio de Trabajo, que da una primera experiencia laboral formal a jóvenes de 15 a 24 años que estudian y no trabajaron formalmente más de 89 días. El ingreso es por sorteo público. La inscripción a la edición 2026 fue del 18 al 25 de noviembre; las fechas de la próxima las publica el Ministerio.</p><p>${link('Bases y condiciones en gub.uy', YEYT_URL, true)}</p>`,
  ),
)}
${faqSection(PORTALS_FAQ)}
${section(
  'fuentes',
  'De dónde sale esta información',
  panel(
    `<p>Lo que decimos de cada sitio lo leímos en sus propias páginas el ${dateLabel(`${PORTALS_CHECKED}T12:00:00-03:00`)}; puede haber cambiado. Indeed también tiene un sitio para Uruguay (uy.indeed.com), que no describimos porque no pudimos leerlo.</p><ul>${SOURCES.map(
      ({ label, url }) =>
        `<li>${link(label, url, url.includes('.gub.uy/'))}</li>`,
    ).join('')}</ul>`,
  ),
)}`

  const list = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: title,
    itemListOrder: 'https://schema.org/ItemListUnordered',
    numberOfItems: PORTALS.length + 1,
    itemListElement: [
      { name: 'JobIt', url: `${publicOrigin()}/` },
      ...PORTALS,
    ].map(({ name, url }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      url,
    })),
  }
  return layout(
    metaWith(title, description, PORTALS_PATH, [list, faqLd(PORTALS_FAQ)!]),
    body,
    { wide: true },
  )
}
