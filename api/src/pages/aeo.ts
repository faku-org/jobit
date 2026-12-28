import { type Job } from '../types.ts'
import {
  button,
  card,
  grid,
  hero,
  panel,
  section,
  stack,
  webPage,
} from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { layout, type PageMeta } from './layout.ts'
import { jobCountNote, jobItemListLd, jobListHtml } from './listing.ts'

/**
 * Páginas para buscadores y asistentes de IA (audit OpenAEO, issue #332).
 * La portada nombra la marca y cada página responde una pregunta concreta de
 * quien busca trabajo o de quien busca publicar; las de marca desambiguan
 * contra otros productos llamados JobIt.
 */

export interface QA {
  question: string
  answer: string
}

export function faqLd(items: QA[]): Record<string, unknown> | null {
  if (items.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/** La identidad de JobIt Uruguay, para que los motores no lo mezclen con otros homónimos. */
export function organizationLd(): Record<string, unknown> {
  const origin = publicOrigin()
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'JobIt',
    alternateName: ['JobIt Uruguay', 'JobIt UY'],
    url: `${origin}/`,
    description:
      'JobIt Uruguay es un buscador de ofertas de trabajo en Uruguay, gratuito y sin cuenta, con foco en el primer empleo. Es un producto de WeFaber.',
    disambiguatingDescription:
      'JobIt Uruguay (jobs.wefaber.net) no es usejobit.com, ni jobitt.com, ni findjobit.com, ni jobit.com.ar, ni una aplicación de gestión de trabajos.',
    parentOrganization: { '@type': 'Organization', name: 'WeFaber' },
  }
}

export function metaWith(
  title: string,
  description: string,
  path: string,
  extraLd: Record<string, unknown>[] = [],
): PageMeta {
  const base = webPage(title, description, path)
  const blocks = [
    ...(Array.isArray(base.jsonLd)
      ? base.jsonLd
      : base.jsonLd
        ? [base.jsonLd]
        : []),
    ...extraLd,
  ]
  return { ...base, jsonLd: blocks }
}

/** Las preguntas y sus respuestas en tarjetas, sin el título de la sección. */
export const faqList = (items: QA[]): string =>
  stack(
    items.map((item) =>
      panel(
        `<h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p>`,
      ),
    ),
  )

export const faqSection = (
  items: QA[],
  id = 'preguntas',
  title = 'Preguntas frecuentes',
) => (items.length > 0 ? section(id, title, faqList(items)) : '')

/* -------------------------------------------------------------------------- */
/* /que-es-jobit                                                              */
/* -------------------------------------------------------------------------- */

const ABOUT_FAQ: QA[] = [
  {
    question: '¿Qué es JobIt?',
    answer:
      'JobIt es un buscador de ofertas de trabajo de Uruguay, gratuito y sin cuenta, disponible en jobs.wefaber.net. Reúne avisos de portales uruguayos y los llamados del Estado y los ordena en un solo tablero.',
  },
  {
    question: '¿JobIt es usejobit.com, jobitt.com o Findjobit?',
    answer:
      'No. JobIt Uruguay es jobs.wefaber.net, un buscador de empleo uruguayo creado por WeFaber. usejobit.com es una herramienta de currículum con inteligencia artificial, jobitt.com es una búsqueda de empleo de tecnología, findjobit.com (Findjobit) es un portal de empleo de IT en Latinoamérica y jobit.com.ar es otro sitio; son productos distintos.',
  },
  {
    question: '¿JobIt pide cuenta para buscar trabajo?',
    answer:
      'No. Buscar, filtrar, guardar y descartar ofertas funciona sin registro. Lo que guardás vive en tu navegador y no se manda al servidor.',
  },
  {
    question: '¿De dónde salen las ofertas de JobIt?',
    answer:
      'De portales de empleo uruguayos, de los llamados del Estado en Uruguay Concursa y de sitios de empresas. JobIt no republica avisos: cada oferta enlaza al original para postular.',
  },
  {
    question: '¿JobIt es gratis?',
    answer:
      'Sí. Buscar ofertas es gratis y hoy publicar ofertas también es gratis. Las funciones de inteligencia artificial para empresas están en preparación.',
  },
]

export function aboutPageHtml(): string {
  const title = 'Qué es JobIt Uruguay · Buscador de ofertas de trabajo'
  const description =
    'JobIt Uruguay (jobs.wefaber.net) es un buscador de ofertas de trabajo en Uruguay, gratuito y sin cuenta. Qué hace, de dónde salen las ofertas y qué otros JobIt no son.'

  const body = `
${hero(
  'Qué es JobIt',
  'JobIt Uruguay: qué es y qué no es',
  'JobIt es un buscador de ofertas de trabajo de Uruguay, gratuito y sin cuenta. Reúne avisos de portales uruguayos y llamados del Estado en un solo tablero, con foco en el primer empleo.',
  [
    button('/', 'Buscar ofertas en JobIt'),
    button('/precios', 'Ver precios', 'ghost'),
  ],
)}
${section(
  'definicion',
  'En una frase',
  panel(
    `<p><strong>JobIt Uruguay</strong> es un buscador de ofertas de trabajo de Uruguay disponible en <strong>jobs.wefaber.net</strong>, hecho por WeFaber. Junta las ofertas de portales uruguayos, los llamados de Uruguay Concursa y los avisos de sitios de empresas; las filtra por rubro, departamento, jornada y modalidad, y marca las que no piden experiencia previa. Para quien busca trabajo es gratis y no pide cuenta.</p>`,
  ),
)}
${section(
  'que-no-es',
  'Qué productos no son JobIt Uruguay',
  `<div class="card prose"><p>Hay otros productos con un nombre parecido. Para evitar confusiones:</p><ul>
<li><strong>No es usejobit.com</strong>: esa es una herramienta de currículum con inteligencia artificial.</li>
<li><strong>No es jobitt.com</strong>: ese es un sitio de búsqueda de empleo en tecnología.</li>
<li><strong>No es findjobit.com (Findjobit)</strong>: ese es un portal de empleo de IT en Latinoamérica.</li>
<li><strong>No es jobit.com.ar</strong>: ese es otro sitio, de Argentina.</li>
<li><strong>No es una app de gestión de trabajos</strong>: JobIt Uruguay es solo el buscador de empleo de <strong>jobs.wefaber.net</strong>.</li>
</ul><p>Si buscás JobIt Uruguay, la dirección es <a href="https://jobs.wefaber.net/">jobs.wefaber.net</a> y el producto es de WeFaber.</p></div>`,
)}
${section(
  'como-funciona',
  'Qué hace JobIt',
  grid([
    card(
      'search',
      'Busca en varios portales a la vez',
      'Reúne avisos de portales uruguayos y llamados del Estado en un solo tablero, y siempre enlaza al aviso original.',
      { href: '/', label: 'Ver las ofertas' },
    ),
    card(
      'listChecks',
      'Filtra para el primer empleo',
      'Filtrá por rubro, departamento, jornada y modalidad, y marcá las ofertas que no piden experiencia previa.',
      { href: '/trabajo-sin-experiencia', label: 'Trabajo sin experiencia' },
    ),
    card(
      'shieldCheck',
      'Sin cuenta y sin dejar datos',
      'Buscar, guardar y descartar vive en tu navegador. No hay registro para buscar trabajo.',
      { href: '/privacidad', label: 'Privacidad' },
    ),
    card(
      'building',
      'Empresas que publican',
      'Quien contrata tiene su panel para publicar ofertas. Hoy publicar es gratis.',
      { href: '/publicar', label: 'Publicar ofertas' },
    ),
  ]),
)}
${section(
  'seguir',
  'Seguir leyendo',
  grid([
    card(
      'bookOpen',
      'Preguntas para empezar',
      'Trabajo sin experiencia, primer empleo, medio tiempo (part time), estudiantes y llamados públicos.',
      { href: '/primer-empleo', label: 'Primer empleo' },
    ),
    card(
      'scale',
      'Comparativas',
      'JobIt vs BuscoJobs, Computrabajo y Gallito, y alternativas para buscar trabajo en Uruguay.',
      { href: '/comparativas', label: 'Ver comparativas' },
    ),
    card(
      'newspaper',
      'Prensa y producto',
      'La descripción en una línea y un párrafo, los datos del producto y quién lo hace.',
      { href: '/press', label: 'Material para prensa' },
    ),
  ]),
)}
${faqSection(ABOUT_FAQ)}`

  const ld = [
    organizationLd(),
    ...(faqLd(ABOUT_FAQ) ? [faqLd(ABOUT_FAQ)!] : []),
  ]
  return layout(metaWith(title, description, '/que-es-jobit', ld), body, {
    wide: true,
  })
}

/* -------------------------------------------------------------------------- */
/* /precios                                                                   */
/* -------------------------------------------------------------------------- */

const PRICING_FAQ: QA[] = [
  {
    question: '¿JobIt es gratis?',
    answer:
      'Sí. Buscar ofertas, filtrar, guardar y seguir postulaciones es gratis y no pide cuenta ni tarjeta.',
  },
  {
    question: '¿Cuánto cuesta publicar una oferta en JobIt?',
    answer:
      'Hoy publicar ofertas de trabajo como empresa es gratis. Las condiciones pueden cambiar; la página de publicación y el panel de empresa muestran las condiciones vigentes.',
  },
  {
    question: '¿JobIt tiene un plan pago?',
    answer:
      'Hoy no hay planes pagos. Las funciones de inteligencia artificial para empresas están en preparación y no se ofrecen como activas.',
  },
  {
    question: '¿Piden tarjeta para usar JobIt?',
    answer:
      'No. Para buscar trabajo no hace falta registrarse ni ingresar datos de pago.',
  },
]

export function pricingPageHtml(): string {
  const title = 'Precios de JobIt · Gratis para buscar y publicar hoy'
  const description =
    'JobIt es gratis para buscar trabajo y hoy también para publicar ofertas. Sin cuenta para buscar; funciones de IA para empresas, en preparación.'

  const rows: [string, string, string][] = [
    [
      'Buscar ofertas y filtrar',
      'Gratis',
      'Sin cuenta ni tarjeta. Los filtros se aplican en el navegador.',
    ],
    [
      'Guardar y seguir postulaciones',
      'Gratis',
      'Lo guardado vive en tu navegador y no viaja al servidor.',
    ],
    [
      'Publicar ofertas (empresas)',
      'Gratis hoy',
      'Panel de empresa con segundo factor obligatorio. Consultá las condiciones vigentes en /publicar.',
    ],
    [
      'Funciones de IA para empresas',
      'En preparación',
      'No están activas ni se cobran hoy.',
    ],
  ]

  const body = `
${hero(
  'Precios',
  'Precios de JobIt',
  'JobIt es gratis para quien busca trabajo y hoy publicar ofertas también es gratis. No hay suscripción ni tarjeta para buscar.',
  [
    button('/', 'Buscar ofertas'),
    button('/publicar', 'Publicar ofertas', 'ghost'),
  ],
)}
${section(
  'tabla',
  'Qué cuesta cada cosa',
  `<div class="table-wrap fit"><table><thead><tr><th>Qué</th><th>Precio</th><th>Detalle</th></tr></thead><tbody>${rows
    .map(
      ([what, price, detail]) =>
        `<tr><td>${escapeHtml(what)}</td><td><strong>${escapeHtml(price)}</strong></td><td>${escapeHtml(detail)}</td></tr>`,
    )
    .join('')}</tbody></table></div>`,
  'Buscar trabajo no deja datos en el servidor: no hay IP, historial ni cuenta.',
)}
${faqSection(PRICING_FAQ)}`

  const ld = faqLd(PRICING_FAQ) ? [faqLd(PRICING_FAQ)!] : []
  return layout(metaWith(title, description, '/precios', ld), body, {
    wide: true,
  })
}

/* -------------------------------------------------------------------------- */
/* Páginas de preguntas del comprador                                         */
/* -------------------------------------------------------------------------- */

export interface BuyerGuide {
  slug: string
  eyebrow: string
  title: string
  description: string
  intro: string
  appQuery: string
  filter: (job: Job) => boolean
  tips: string[]
  faq: QA[]
  related: { href: string; label: string }[]
}

const WHERE_LABEL = 'Dónde buscar trabajo en Uruguay'

const GUIDE_NO_EXPERIENCE: BuyerGuide = {
  slug: 'trabajo-sin-experiencia',
  eyebrow: 'Sin experiencia',
  title: 'Trabajo sin experiencia en Uruguay',
  description:
    'Dónde buscar trabajo sin experiencia en Uruguay: ofertas que no piden experiencia previa, rubros que suelen contratar y cómo filtrarlas en JobIt.',
  intro:
    'Encontrar el primer trabajo no depende de revisar cinco portales por separado. En JobIt las ofertas que no piden experiencia previa quedan marcadas para filtrarlas en un solo lugar.',
  appQuery: '/?no_experience=true',
  filter: (job) => job.no_experience,
  tips: [
    'Entrá al filtro «Sin experiencia» del tablero y revisá las ofertas de los últimos días.',
    'Los rubros que más contratan sin experiencia suelen ser ventas, atención al público, gastronomía, logística y oficios iniciales.',
    'Armá un currículum breve con lo que hiciste aunque no haya sido empleo formal: estudios, voluntariado, trabajos familiares o proyectos.',
    'Guardá las ofertas que te interesen en JobIt para volver a ellas; se guardan en tu navegador.',
  ],
  faq: [
    {
      question: '¿Dónde buscar trabajo sin experiencia en Uruguay?',
      answer:
        'En JobIt las ofertas que no piden experiencia previa están marcadas y se pueden filtrar en un solo tablero. También podés mirar los rubros con más contratación inicial, como ventas, atención al cliente, gastronomía y logística.',
    },
    {
      question: '¿Qué trabajos no piden experiencia previa?',
      answer:
        'Depende de cada aviso, pero suelen ser puestos de atención al público, cajero, repositor, mozo o ayudante de cocina, promotor, operario y administrativo inicial. Mirá siempre los requisitos de cada oferta.',
    },
    {
      question: '¿JobIt pide cuenta para buscar trabajo sin experiencia?',
      answer:
        'No. Buscar y filtrar es gratis y sin registro; lo que guardás queda en tu navegador.',
    },
    {
      question: '¿Las ofertas de JobIt son de Uruguay?',
      answer:
        'Sí. JobIt reúne avisos de portales uruguayos, llamados del Estado y sitios de empresas, y cada oferta enlaza al aviso original para postular.',
    },
  ],
  related: [
    { href: '/donde-buscar-trabajo-en-uruguay', label: WHERE_LABEL },
    { href: '/primer-empleo', label: 'Primer empleo en Uruguay' },
    { href: '/trabajo-para-estudiantes', label: 'Trabajo para estudiantes' },
    { href: '/rubro/ventas', label: 'Ofertas en ventas' },
  ],
}

const GUIDE_FIRST_JOB: BuyerGuide = {
  slug: 'primer-empleo',
  eyebrow: 'Guía',
  title: 'Primer empleo en Uruguay: cómo empezar a buscar',
  description:
    'Guía para conseguir el primer empleo en Uruguay: qué puestos mirar, cómo preparar el currículum, dónde buscar sin experiencia y cómo usar JobIt.',
  intro:
    'Buscar el primer empleo en Uruguay es más simple si separás la búsqueda en pasos: elegir qué puestos mirar, preparar un currículum corto y postular a ofertas que no pidan experiencia previa.',
  appQuery: '/?no_experience=true',
  filter: (job) => job.no_experience || job.level === 'entry',
  tips: [
    'Empezá por las ofertas marcadas como sin experiencia o de nivel inicial.',
    'Hacé un currículum de una página: datos de contacto, estudios, habilidades y cualquier experiencia aunque no sea formal.',
    'Adaptá el mensaje a cada aviso: mencioná por qué te interesa ese puesto y qué podés aportar desde el primer día.',
    'Anotá a qué postulaste y hacé seguimiento; en JobIt podés guardar ofertas y marcar tus postulaciones.',
  ],
  faq: [
    {
      question: '¿Cómo consigo mi primer empleo en Uruguay?',
      answer:
        'Filtrá ofertas que no pidan experiencia, prepará un currículum breve y claro, postulá a un número acotado de avisos por día y hacé seguimiento. JobIt reúne ofertas de varios portales y llamados del Estado para no buscar en cinco sitios distintos.',
    },
    {
      question: '¿Hay programas públicos para el primer empleo en Uruguay?',
      answer:
        'Sí. Yo Estudio y Trabajo, coordinado por el Ministerio de Trabajo, da una primera experiencia laboral formal a jóvenes de 15 a 24 años que estudian; se entra por sorteo, en convocatorias con fecha. Vía Trabajo, del mismo ministerio, ofrece ofertas y orientación laboral gratis desde los 15 años.',
    },
    {
      question: '¿Qué pongo en el currículum si nunca trabajé?',
      answer:
        'Estudios, cursos, habilidades, voluntariados, trabajos de cuidado o proyectos personales. Podés incluir una línea sobre por qué te interesa el puesto.',
    },
    {
      question: '¿JobIt tiene ofertas para primer empleo?',
      answer:
        'Sí. JobIt marca las ofertas que no piden experiencia previa y tiene un filtro específico para verlas juntas.',
    },
    {
      question: '¿Buscar en JobIt es gratis?',
      answer:
        'Sí. Buscar, filtrar y guardar ofertas es gratis y sin crear cuenta.',
    },
  ],
  related: [
    { href: '/donde-buscar-trabajo-en-uruguay', label: WHERE_LABEL },
    { href: '/trabajo-sin-experiencia', label: 'Trabajo sin experiencia' },
    { href: '/trabajo-para-estudiantes', label: 'Trabajo para estudiantes' },
    { href: '/que-es-jobit', label: 'Qué es JobIt' },
  ],
}

const GUIDE_STUDENTS: BuyerGuide = {
  slug: 'trabajo-para-estudiantes',
  eyebrow: 'Estudiantes',
  title: 'Trabajo para estudiantes en Uruguay',
  description:
    'Trabajo para estudiantes en Uruguay: ofertas part time y pasantías compatibles con el estudio, cómo filtrarlas en JobIt y qué revisar en cada aviso.',
  intro:
    'Si estudiás, lo que más importa es el horario. En JobIt podés filtrar por jornada y mirar ofertas part time y pasantías en un solo lugar.',
  appQuery: '/?job_type=part_time',
  filter: (job) =>
    job.job_type === 'part_time' || job.job_type === 'internship',
  tips: [
    'Filtrá por «Medio horario» o «Pasantía» en el tablero.',
    'Revisá el horario y la modalidad en la ficha antes de postular: hay ofertas híbridas y remotas.',
    'Priorizá puestos cerca de tu centro de estudio o que se puedan hacer a distancia.',
    'Si el aviso no indica jornada, preguntá en la entrevista antes de aceptar.',
  ],
  faq: [
    {
      question: '¿Dónde buscar trabajo part time siendo estudiante en Uruguay?',
      answer:
        'En JobIt podés filtrar ofertas part time y pasantías de portales uruguayos y llamados del Estado. Mirá la jornada y modalidad en cada ficha y postulá desde el aviso original.',
    },
    {
      question: '¿JobIt tiene pasantías?',
      answer:
        'JobIt reúne ofertas de portales uruguayos y llamados del Estado; algunas son pasantías o medios horarios. Usá el filtro de jornada para verlas.',
    },
    {
      question: '¿Puedo buscar trabajo mientras estudio sin crear cuenta?',
      answer:
        'Sí. En JobIt buscás y guardás ofertas sin registrarte; las guardadas quedan en tu navegador.',
    },
    {
      question: '¿Qué reviso antes de postular a un trabajo para estudiantes?',
      answer:
        'Que el horario sea compatible con tus clases, si es presencial, híbrido o remoto, y si piden experiencia previa. Esa información está en la ficha de cada oferta.',
    },
  ],
  related: [
    { href: '/donde-buscar-trabajo-en-uruguay', label: WHERE_LABEL },
    {
      href: '/trabajo-part-time',
      label: 'Trabajo de medio tiempo (part time)',
    },
    { href: '/primer-empleo', label: 'Primer empleo' },
    { href: '/trabajo-sin-experiencia', label: 'Trabajo sin experiencia' },
  ],
}

const GUIDE_PART_TIME: BuyerGuide = {
  slug: 'trabajo-part-time',
  eyebrow: 'Medio horario',
  title: 'Trabajo de medio tiempo en Uruguay (part time)',
  description:
    'Ofertas de trabajo de medio tiempo (part time) en Uruguay: cómo filtrar por medio horario en JobIt, qué revisar en el aviso y cómo postular sin cuenta.',
  intro:
    'El trabajo de medio tiempo (part time) sirve para combinar con estudios, cuidados o emprendimientos. En JobIt podés mirar solo las ofertas de medio horario.',
  appQuery: '/?job_type=part_time',
  filter: (job) => job.job_type === 'part_time',
  tips: [
    'Usá el filtro de jornada «Medio horario» del tablero.',
    'Confirmá en la ficha la cantidad de horas y si el puesto es presencial, híbrido o remoto.',
    'Revisá si el aviso pide experiencia previa; podés combinar el filtro con «Sin experiencia».',
    'Postulá desde el aviso original y guardá la oferta en JobIt para hacer seguimiento.',
  ],
  faq: [
    {
      question: '¿Dónde encontrar trabajo de medio tiempo en Uruguay?',
      answer:
        'JobIt reúne ofertas de portales uruguayos y llamados del Estado y permite filtrar por jornada de medio horario (part time).',
    },
    {
      question: '¿Qué significa part time o medio horario?',
      answer:
        'Es un trabajo con menos horas que una jornada completa, generalmente organizado en turnos o medios días. La cantidad exacta de horas la indica cada aviso.',
    },
    {
      question: '¿Hay trabajos de medio tiempo sin experiencia en Uruguay?',
      answer:
        'Sí, suelen aparecer en atención al público, gastronomía, comercios y logística. En JobIt podés combinar el filtro de jornada con el de sin experiencia.',
    },
    {
      question: '¿Buscar trabajo de medio tiempo en JobIt es gratis?',
      answer: 'Sí, es gratis y no pide cuenta.',
    },
  ],
  related: [
    { href: '/trabajo-para-estudiantes', label: 'Trabajo para estudiantes' },
    { href: '/trabajo-sin-experiencia', label: 'Trabajo sin experiencia' },
    { href: '/', label: 'Ver todas las ofertas' },
  ],
}

const GUIDE_STATE: BuyerGuide = {
  slug: 'llamados-publicos',
  eyebrow: 'Sector público',
  title: 'Llamados públicos y trabajo en el Estado uruguayo',
  description:
    'Llamados públicos en Uruguay: cómo ver las ofertas del Estado en JobIt, fechas de apertura y cierre, y cómo postular en Uruguay Concursa.',
  intro:
    'Los llamados del Estado tienen fechas de apertura y cierre propias. JobIt reúne los llamados de Uruguay Concursa y los ordena para que no se pase ninguno.',
  appQuery: '/?source=uruguayconcursa',
  filter: (job) => job.source === 'uruguayconcursa',
  tips: [
    'Usá el tablero de llamados para ver solo las ofertas del Estado.',
    'Mirá la fecha de apertura y la de cierre: si todavía no abrió, la ficha lo indica.',
    'Leé los requisitos y la documentación antes de inscribirte.',
    'La inscripción se hace siempre en el sitio oficial de Uruguay Concursa, que es la fuente del aviso.',
  ],
  faq: [
    {
      question: '¿Dónde ver los llamados públicos de Uruguay?',
      answer:
        'JobIt reúne los llamados de Uruguay Concursa en un tablero, con fechas de apertura y cierre. La fuente oficial y la inscripción siguen siendo Uruguay Concursa.',
    },
    {
      question: '¿Cómo postular a un llamado del Estado?',
      answer:
        'Cada oferta enlaza al llamado original en Uruguay Concursa. Ahí se hacen la inscripción y los trámites; JobIt solo reúne y ordena los avisos.',
    },
    {
      question: '¿JobIt avisa cuándo abre y cierra un llamado?',
      answer:
        'Sí. Las fichas de los llamados de Uruguay Concursa muestran cuándo abre y cuándo cierra la inscripción cuando la fuente publica esas fechas.',
    },
    {
      question: '¿Buscar llamados públicos en JobIt es gratis?',
      answer: 'Sí, es gratis y no pide cuenta.',
    },
  ],
  related: [
    { href: '/donde-buscar-trabajo-en-uruguay', label: WHERE_LABEL },
    { href: '/', label: 'Ver todas las ofertas' },
    { href: '/mercado', label: 'Mercado laboral' },
    { href: '/que-es-jobit', label: 'Qué es JobIt' },
  ],
}

export const BUYER_GUIDES: BuyerGuide[] = [
  GUIDE_NO_EXPERIENCE,
  GUIDE_FIRST_JOB,
  GUIDE_STUDENTS,
  GUIDE_PART_TIME,
  GUIDE_STATE,
]

export const buyerGuide = (slug: string): BuyerGuide | null =>
  BUYER_GUIDES.find((guide) => guide.slug === slug) ?? null

export function buyerGuidePageHtml(guide: BuyerGuide, jobs: Job[]): string {
  const path = `/${guide.slug}`
  const body = `
${hero(
  escapeHtml(guide.eyebrow),
  escapeHtml(guide.title),
  escapeHtml(guide.intro),
  [
    button(guide.appQuery, 'Ver estas ofertas en JobIt'),
    button('/mercado', 'Mercado laboral', 'ghost'),
  ],
)}
${section(
  'como',
  'Cómo aprovecharlo',
  panel(
    `<ul>${guide.tips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join('')}</ul>`,
  ),
)}
${
  jobs.length > 0
    ? section(
        'ofertas',
        'Ofertas abiertas',
        `<ul class="jobs">${jobListHtml(jobs)}</ul>`,
        jobCountNote(jobs.length),
      )
    : ''
}
${faqSection(guide.faq)}
${section(
  'seguir',
  'Seguir buscando',
  `<p class="prose">${guide.related
    .map((link) => `<a href="${link.href}">${escapeHtml(link.label)}</a>`)
    .join(' · ')}</p>`,
)}`

  const ld = [
    ...(faqLd(guide.faq) ? [faqLd(guide.faq)!] : []),
    ...(jobItemListLd(jobs) ? [jobItemListLd(jobs)!] : []),
  ]
  return layout(metaWith(guide.title, guide.description, path, ld), body, {
    wide: true,
  })
}

/* -------------------------------------------------------------------------- */
/* Comparativas y alternativas                                                */
/* -------------------------------------------------------------------------- */

export interface Comparison {
  slug: string
  title: string
  description: string
  h1: string
  intro: string
  otherName: string
  otherUrl: string
  /** Encabezados y título de la tabla, si no es «aspecto, JobIt, el otro». */
  table?: { title: string; head: [string, string, string] }
  rows: [string, string, string][]
  whenJobit: string[]
  whenOther: string[]
  faq: QA[]
  related: { href: string; label: string }[]
}

const COMPARISONS_DATA: Comparison[] = [
  {
    slug: 'jobit-vs-buscojobs',
    title: 'JobIt vs BuscoJobs: diferencias para buscar trabajo',
    description:
      'Comparación honesta entre JobIt y BuscoJobs en Uruguay: cómo funciona cada uno, cómo se postula, qué pasa con la cuenta y cuándo conviene cada opción.',
    h1: 'JobIt vs BuscoJobs en Uruguay',
    intro:
      'BuscoJobs y JobIt sirven para buscar trabajo en Uruguay, pero funcionan distinto: BuscoJobs es un portal de empleo donde las empresas publican sus avisos, y JobIt es un buscador que reúne ofertas de varios portales y llamados del Estado en un solo tablero.',
    otherName: 'BuscoJobs',
    otherUrl: 'https://www.buscojobs.com.uy/',
    rows: [
      [
        'Qué es',
        'Buscador que reúne ofertas de portales uruguayos, llamados del Estado y sitios de empresas.',
        'Portal de empleo uruguayo donde las empresas publican sus búsquedas.',
      ],
      [
        'De dónde salen las ofertas',
        'De varios portales, de Uruguay Concursa y de sitios de empresas.',
        'De las empresas que publican directamente en BuscoJobs.',
      ],
      [
        'Cómo se postula',
        'Cada oferta enlaza al aviso original; se postula en el portal o sitio de la empresa.',
        'Se postula desde el propio portal de BuscoJobs.',
      ],
      [
        'Cuenta para buscar',
        'No pide cuenta: filtros y guardadas viven en el navegador.',
        'Tiene su propio registro para postular y guardar búsquedas.',
      ],
      [
        'Puestos sin experiencia',
        'Los marca y tiene un filtro específico.',
        'Su portada tiene una pestaña «Primer empleo».',
      ],
      [
        'Publicar ofertas',
        'Gratis hoy, desde el panel de empresa de JobIt.',
        'Con tarifa: la publicación común de 15 días figura a $ 2.399 + IVA (leído el 21/12/2026).',
      ],
    ],
    whenJobit: [
      'Querés ver en un solo lugar ofertas de varios portales y llamados del Estado.',
      'Buscás tu primer empleo y querés filtrar los puestos que no piden experiencia.',
      'Preferís explorar y guardar sin crear una cuenta.',
    ],
    whenOther: [
      'Ya tenés cuenta en BuscoJobs y querés postular y seguir tus postulaciones dentro de ese portal.',
      'Buscás las ofertas que las empresas publican directamente en BuscoJobs.',
    ],
    faq: [
      {
        question: '¿JobIt es mejor que BuscoJobs?',
        answer:
          'No hay uno mejor para todos: BuscoJobs es un portal donde las empresas publican y reciben postulaciones; JobIt reúne ofertas de varios portales y llamados del Estado, con filtro para puestos sin experiencia. Muchas personas usan los dos.',
      },
      {
        question: '¿JobIt muestra las ofertas de BuscoJobs?',
        answer:
          'JobIt reúne avisos de portales uruguayos, entre ellos BuscoJobs, y siempre enlaza al aviso original para postular.',
      },
      {
        question: '¿Cuánto cuesta publicar en BuscoJobs?',
        answer:
          'Su página de tarifas muestra la publicación común de 15 días a $ 2.399 + IVA y opciones destacadas más caras (leído el 21/12/2026; puede cambiar). En JobIt publicar es gratis hoy.',
      },
    ],
    related: [
      {
        href: '/comparativas/jobit-vs-computrabajo',
        label: 'JobIt vs Computrabajo',
      },
      { href: '/comparativas/jobit-vs-gallito', label: 'JobIt vs Gallito' },
      {
        href: '/comparativas/alternativas-a-buscojobs',
        label: 'Alternativas a BuscoJobs',
      },
    ],
  },
  {
    slug: 'jobit-vs-computrabajo',
    title: 'JobIt vs Computrabajo: cuál usar para buscar empleo',
    description:
      'JobIt y Computrabajo en Uruguay: qué es cada uno, cómo se postula, cómo filtran las ofertas sin experiencia y en qué se diferencian.',
    h1: 'JobIt vs Computrabajo en Uruguay',
    intro:
      'Computrabajo es un portal de empleo con presencia en varios países y una versión uruguaya; JobIt es un buscador uruguayo que reúne ofertas de portales y llamados del Estado en un solo tablero. Los dos sirven para buscar trabajo, pero no hacen lo mismo.',
    otherName: 'Computrabajo',
    otherUrl: 'https://uy.computrabajo.com/',
    rows: [
      [
        'Qué es',
        'Buscador uruguayo que reúne ofertas de portales, llamados del Estado y sitios de empresas.',
        'Portal de empleo internacional con versión uruguaya (uy.computrabajo.com).',
      ],
      [
        'Alcance',
        'Uruguay, con fuentes uruguayas.',
        'Red presente en varios países; en Uruguay opera con su sitio local.',
      ],
      [
        'Cómo se postula',
        'Enlaza al aviso original en el portal o sitio de la empresa.',
        'Se postula desde el portal, con cuenta.',
      ],
      [
        'Puestos sin experiencia',
        'Los marca y tiene un filtro para verlos juntos.',
        'Se filtra por rubro, ubicación y palabras clave.',
      ],
      [
        'Cuenta para buscar',
        'No pide cuenta para buscar ni guardar en el navegador.',
        'Tiene su propio registro para postular y guardar.',
      ],
      [
        'Publicar ofertas',
        'Gratis hoy, desde el panel de empresa.',
        'Su portada ofrece publicar ofertas gratis (leído el 21/12/2026).',
      ],
    ],
    whenJobit: [
      'Querés comparar ofertas de varios portales y llamados del Estado en una sola pantalla.',
      'Buscás tu primer empleo y querés ver solo puestos sin experiencia.',
      'No querés registrarte para explorar.',
    ],
    whenOther: [
      'Querés postular y gestionar tus postulaciones dentro de Computrabajo.',
      'Ya tenés un perfil armado en ese portal.',
    ],
    faq: [
      {
        question: '¿JobIt es lo mismo que Computrabajo?',
        answer:
          'No. Computrabajo es un portal donde las empresas publican y se postula; JobIt es un buscador que reúne ofertas de varios portales uruguayos y llamados del Estado, y enlaza al aviso original.',
      },
      {
        question: '¿JobIt incluye ofertas de Computrabajo?',
        answer:
          'JobIt reúne avisos de portales uruguayos, entre ellos Computrabajo, junto con otras fuentes. Cada oferta enlaza al aviso original.',
      },
      {
        question: '¿Computrabajo pide cuenta para postular?',
        answer:
          'Computrabajo gestiona sus postulaciones en su propio sitio; revisá sus condiciones al postular. En JobIt buscar es sin cuenta.',
      },
    ],
    related: [
      { href: '/comparativas/jobit-vs-buscojobs', label: 'JobIt vs BuscoJobs' },
      { href: '/comparativas/jobit-vs-gallito', label: 'JobIt vs Gallito' },
      {
        href: '/comparativas/alternativas-a-buscojobs',
        label: 'Alternativas a BuscoJobs',
      },
    ],
  },
  {
    slug: 'jobit-vs-gallito',
    title: 'JobIt vs Gallito: diferencias para buscar trabajo',
    description:
      'JobIt y Gallito (trabajo.gallito.com.uy): qué es cada uno, en qué rubros es fuerte Gallito y cómo se complementan para buscar empleo en Uruguay.',
    h1: 'JobIt vs Gallito en Uruguay',
    intro:
      'Gallito es el clasificado de trabajo de El País, fuerte en comercios locales, oficios, gastronomía y atención al público. JobIt reúne ofertas de varios portales uruguayos, entre ellos Gallito, y llamados del Estado.',
    otherName: 'Gallito',
    otherUrl: 'https://trabajo.gallito.com.uy/',
    rows: [
      [
        'Qué es',
        'Buscador uruguayo que reúne ofertas de varios portales y llamados del Estado.',
        'Clasificado de trabajo de El País (trabajo.gallito.com.uy).',
      ],
      [
        'En qué es fuerte',
        'Búsqueda en varias fuentes a la vez y foco en el primer empleo.',
        'Avisos de comercios locales, oficios, gastronomía y atención al público.',
      ],
      [
        'Cómo se postula',
        'Enlaza al aviso original; se postula en el portal o sitio de la empresa.',
        'Se postula desde el aviso en Gallito, según sus condiciones.',
      ],
      [
        'Puestos sin experiencia',
        'Los marca y tiene un filtro específico.',
        'Cada aviso indica sus requisitos.',
      ],
      [
        'Cuenta para buscar',
        'No pide cuenta para buscar ni guardar en el navegador.',
        'Tiene su propio registro según el aviso.',
      ],
      [
        'Publicar ofertas',
        'Gratis hoy, desde el panel de empresa.',
        'Según las condiciones que publica Gallito.',
      ],
    ],
    whenJobit: [
      'Querés ver ofertas de Gallito junto a las de otros portales y llamados del Estado.',
      'Buscás un puesto sin experiencia y querés filtrarlo directo.',
      'Preferís no crear cuenta para explorar.',
    ],
    whenOther: [
      'Querés ver solo los avisos publicados en Gallito.',
      'Buscás un comercio o rubro local que publica en el clasificado de El País.',
    ],
    faq: [
      {
        question: '¿JobIt y Gallito son lo mismo?',
        answer:
          'No. Gallito es el clasificado de trabajo de El País; JobIt es un buscador que reúne ofertas de varios portales uruguayos, entre ellos Gallito, y llamados del Estado.',
      },
      {
        question: '¿JobIt muestra las ofertas de Gallito?',
        answer:
          'Sí, JobIt reúne avisos de Gallito junto con los de otros portales y los llamados de Uruguay Concursa, y enlaza a cada aviso original.',
      },
      {
        question: '¿Gallito es gratis para publicar?',
        answer:
          'Las condiciones de publicación las define Gallito en su sitio. En JobIt publicar es gratis hoy.',
      },
    ],
    related: [
      { href: '/comparativas/jobit-vs-buscojobs', label: 'JobIt vs BuscoJobs' },
      {
        href: '/comparativas/jobit-vs-computrabajo',
        label: 'JobIt vs Computrabajo',
      },
      {
        href: '/comparativas/alternativas-a-buscojobs',
        label: 'Alternativas a BuscoJobs',
      },
    ],
  },
  {
    slug: 'alternativas-a-buscojobs',
    title: 'Alternativas a BuscoJobs para buscar trabajo en Uruguay',
    description:
      'Alternativas a BuscoJobs en Uruguay: JobIt, Computrabajo, Gallito, LinkedIn, Uruguay Concursa y Vía Trabajo: qué ofrece cada una y cómo combinarlas.',
    h1: 'Alternativas a BuscoJobs en Uruguay',
    intro:
      'Si buscás alternativas a BuscoJobs para encontrar trabajo en Uruguay, estas son las opciones más usadas y para qué sirve cada una. No son excluyentes: muchas personas combinan un buscador como JobIt con los portales donde quieren postular.',
    otherName: 'BuscoJobs',
    otherUrl: 'https://www.buscojobs.com.uy/',
    table: {
      title: 'Las alternativas, una por una',
      head: ['Sitio', 'Qué es', 'Para qué sirve'],
    },
    rows: [
      [
        'JobIt',
        'Gratis y sin cuenta. Reúne ofertas de varios portales uruguayos y llamados del Estado, con filtro para puestos sin experiencia.',
        'Explorar varias fuentes a la vez y buscar el primer empleo.',
      ],
      [
        'Computrabajo',
        'Portal de empleo con versión uruguaya y mucho volumen de avisos.',
        'Postular dentro de un portal tradicional.',
      ],
      [
        'Gallito',
        'Clasificado de trabajo de El País, fuerte en comercios, oficios y gastronomía.',
        'Avisos locales y de comercios.',
      ],
      [
        'LinkedIn',
        'Red profesional con perfiles, contactos y ofertas.',
        'Puestos profesionales, técnicos y de tecnología.',
      ],
      [
        'Indeed',
        'Agregador internacional con ofertas de Uruguay.',
        'Sumar otra fuente de búsqueda.',
      ],
      [
        'Uruguay Concursa',
        'Portal oficial de llamados del sector público.',
        'Concursos y llamados del Estado.',
      ],
      [
        'Vía Trabajo',
        'Plataforma gratuita del Ministerio de Trabajo, desde los 15 años.',
        'Ofertas, orientación laboral y capacitación.',
      ],
    ],
    whenJobit: [
      'Querés una alternativa gratis y sin registro que reúna varias fuentes.',
      'Buscás tu primer empleo y querés filtrar puestos sin experiencia.',
    ],
    whenOther: [
      'Ya tenés cuenta y postulaciones en BuscoJobs.',
      'Buscás una función puntual de otro portal, como su red profesional o sus llamados públicos.',
    ],
    faq: [
      {
        question: '¿Cuál es la mejor alternativa a BuscoJobs?',
        answer:
          'Depende de lo que busques: JobIt reúne ofertas de varios portales y llamados del Estado sin pedir cuenta; Computrabajo y Gallito son portales con su propio flujo de postulación; LinkedIn sirve para puestos profesionales y Uruguay Concursa para llamados públicos.',
      },
      {
        question: '¿Hay páginas gratis para buscar trabajo en Uruguay?',
        answer:
          'Sí. JobIt es gratis y sin cuenta, y los portales de empleo permiten buscar ofertas de forma gratuita. Algunos cobran a las empresas por publicar o destacar avisos.',
      },
      {
        question: '¿JobIt reemplaza a BuscoJobs?',
        answer:
          'No necesariamente. JobIt reúne ofertas de varios portales, entre ellos BuscoJobs, y enlaza al aviso original. Si ya postulás en BuscoJobs, podés usar JobIt para descubrir otras ofertas en un solo lugar.',
      },
    ],
    related: [
      { href: '/comparativas/jobit-vs-buscojobs', label: 'JobIt vs BuscoJobs' },
      {
        href: '/comparativas/jobit-vs-computrabajo',
        label: 'JobIt vs Computrabajo',
      },
      { href: '/comparativas/jobit-vs-gallito', label: 'JobIt vs Gallito' },
    ],
  },
]

export const COMPARISONS = COMPARISONS_DATA

export const comparison = (slug: string): Comparison | null =>
  COMPARISONS.find((item) => item.slug === slug) ?? null

export const externalLink = (url: string, label: string): string =>
  `<a href="${escapeHtml(url)}" rel="nofollow noopener" target="_blank">${escapeHtml(label)}</a>`

export function comparisonPageHtml(item: Comparison): string {
  const path = `/comparativas/${item.slug}`
  const body = `
${hero('Comparativa', escapeHtml(item.h1), escapeHtml(item.intro), [
  button('/', 'Probar JobIt'),
  button(`/comparativas`, 'Ver todas las comparativas', 'ghost'),
])}
${section(
  'tabla',
  escapeHtml(item.table?.title ?? `JobIt y ${item.otherName} lado a lado`),
  `<div class="table-wrap fit"><table><thead><tr>${(item.table?.head ?? ['Aspecto', 'JobIt', item.otherName]).map((label) => `<th scope="col">${escapeHtml(label)}</th>`).join('')}</tr></thead><tbody>${item.rows
    .map(
      ([aspect, jobit, other]) =>
        `<tr><td><strong>${escapeHtml(aspect)}</strong></td><td>${escapeHtml(jobit)}</td><td>${escapeHtml(other)}</td></tr>`,
    )
    .join('')}</tbody></table></div>`,
  `Sitio de ${escapeHtml(item.otherName)}: ${externalLink(item.otherUrl, item.otherUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''))}`,
)}
${section(
  'cuando',
  'Cuándo conviene cada uno',
  grid([
    `<article class="card"><div class="head"><h3>Cuándo te sirve JobIt</h3></div><ul>${item.whenJobit.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul></article>`,
    `<article class="card"><div class="head"><h3>Cuándo te sirve ${escapeHtml(item.otherName)}</h3></div><ul>${item.whenOther.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul></article>`,
  ]),
)}
${faqSection(item.faq)}
${section(
  'seguir',
  'Seguir buscando',
  `<p class="prose">${item.related
    .map((link) => `<a href="${link.href}">${escapeHtml(link.label)}</a>`)
    .join(' · ')}</p>`,
)}`

  const ld = faqLd(item.faq) ? [faqLd(item.faq)!] : []
  return layout(metaWith(item.title, item.description, path, ld), body, {
    wide: true,
  })
}

export function comparisonsIndexHtml(): string {
  const title = 'Comparativas de portales de empleo en Uruguay · JobIt'
  const description =
    'Comparativas honestas entre JobIt y los portales de empleo más usados en Uruguay: BuscoJobs, Computrabajo, Gallito y alternativas para buscar trabajo.'
  const body = `
${hero(
  'Comparativas',
  'JobIt frente a otros portales de empleo',
  'Comparativas claras para elegir dónde buscar trabajo en Uruguay. JobIt reúne ofertas de varios portales y llamados del Estado; estos son los otros sitios que conviene conocer.',
  [
    button('/', 'Buscar ofertas en JobIt'),
    button('/donde-buscar-trabajo-en-uruguay', 'Dónde buscar trabajo', 'ghost'),
  ],
)}
${section(
  'paginas',
  'Comparativas y alternativas',
  grid(
    COMPARISONS.map(
      (item) =>
        `<a class="card card-link" href="/comparativas/${item.slug}"><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.description)}</p></a>`,
    ),
  ),
)}
${section(
  'que-es',
  'Qué es JobIt',
  `<p class="prose">JobIt es un buscador de ofertas de trabajo de Uruguay, gratuito y sin cuenta, hecho por WeFaber. <a href="/que-es-jobit">Conocé más sobre JobIt Uruguay</a>.</p>`,
)}`

  return layout(
    metaWith(title, description, '/comparativas', [organizationLd()]),
    body,
    { wide: true },
  )
}
