import { faqLd, faqSection, metaWith, type QA } from './aeo.ts'
import { button, card, grid, hero, panel, section } from './components.ts'
import { layout } from './layout.ts'

/** Lo de otros sitios se leyó en sus páginas el 21/12/2026: buscojobs.com.uy/tarifas,
 * uy.computrabajo.com y gub.uy/tramites/servicio-publico-apoyo-empleo. */
const PUBLISH_FAQ: QA[] = [
  {
    question: '¿Dónde publico una oferta de trabajo gratis en Uruguay?',
    answer:
      'En JobIt publicar ofertas es gratis hoy, con una cuenta de empresa que se revisa antes de que los avisos salgan. Computrabajo también ofrece publicar gratis, y Vía Trabajo, del Ministerio de Trabajo, no tiene costo para empresas inscriptas en BPS, DGI y MTSS.',
  },
  {
    question: '¿Cuánto cuesta publicar una oferta de empleo en Uruguay?',
    answer:
      'Depende del sitio. En JobIt hoy no cuesta nada. En BuscoJobs, la publicación común de 15 días figuraba a $ 2.399 + IVA el 21 de diciembre de 2026, y las destacadas cuestan más. Confirmá siempre la tarifa en el sitio de cada portal.',
  },
]

/**
 * `/publicar`: la puerta indexable para quien quiere publicar. Quien busca trabajo
 * y quien contrata buscan cosas distintas ("ofertas de cajero" contra "dónde publicar
 * una oferta de trabajo en Uruguay"), y hasta acá había una sola dirección para
 * los dos. El panel (el ingreso vive en `/empresas/entrar`) es una app: no tiene
 * texto que un buscador pueda leer, así que esta página dice qué es y manda al panel.
 *
 * Solo promete lo que el panel hace hoy.
 */
export function publishPageHtml(): string {
  const title = 'Publicar oferta de empleo gratis en Uruguay · JobIt'
  const description =
    'Publicá gratis las ofertas de tu empresa en JobIt, un buscador de trabajo de Uruguay pensado para quien busca su primer empleo. Sin costo y sin datos de quien mira.'

  const body = `
${hero(
  'Para empresas',
  'Publicá tu oferta de empleo gratis en Uruguay',
  'JobIt es un buscador de ofertas pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Si tu empresa contrata, publicá tu oferta de empleo acá sin costo y llegá a esas personas.',
  [
    button('/empresas/entrar', 'Crear la cuenta de empresa'),
    button('/', 'Ver cómo se ve el tablero', 'ghost'),
  ],
)}
${section(
  'donde',
  'Dónde publicar una oferta de empleo en Uruguay',
  panel(
    '<p>En JobIt publicar una oferta de empleo es gratis hoy: creás la cuenta de empresa, revisamos la cuenta y la oferta sale en el tablero con su propia página. En Uruguay también podés publicar en Computrabajo, que ofrece avisos gratuitos, o en Vía Trabajo, del Ministerio de Trabajo, sin costo para empresas inscriptas en BPS, DGI y MTSS.</p>',
  ),
)}
${section(
  'panel',
  'Qué hacés desde el panel',
  grid([
    card(
      'fileText',
      'Publicás y editás',
      'Publicás y editás tus ofertas: título, descripción, requisitos, rubro, departamento, jornada, sueldo y fecha de cierre.',
    ),
    card(
      'globe',
      'Cada oferta tiene su página',
      'Cada oferta sale en el tablero y tiene su propia página, con el marcado que usan los buscadores para mostrarla como oferta de empleo.',
    ),
    card(
      'chart',
      'Vistas y postulaciones',
      'Ves las vistas y las postulaciones de cada oferta, día por día, y las palabras clave con las que te encuentran.',
    ),
  ]),
)}
${section(
  'cuidado',
  'Cómo se cuida a quien busca',
  grid([
    card(
      'shieldCheck',
      'Revisión previa',
      'Cada empresa se revisa antes de que sus ofertas salgan al tablero.',
    ),
    card(
      'eyeOff',
      'Nadie queda registrado',
      'JobIt no registra quién mira una oferta ni quién se postula: las métricas son contadores por oferta y por día, nunca por persona.',
    ),
    card(
      'route',
      'Los otros avisos siguen su camino',
      'Los avisos de otros portales siguen enlazando al original; las ofertas publicadas acá son las de las empresas que las cargan.',
    ),
  ]),
)}
${faqSection(PUBLISH_FAQ)}
<p class="muted">¿Estás armando el negocio? Mirá los <a href="/emprender">datos para emprender en Uruguay</a>: impuestos, aportes y empresas por sector.</p>
<p class="muted">Más sobre qué se guarda y qué no en la <a href="/privacidad">política de privacidad</a>.</p>`

  return layout(
    metaWith(title, description, '/publicar', [faqLd(PUBLISH_FAQ)!]),
    body,
    { wide: true },
  )
}
