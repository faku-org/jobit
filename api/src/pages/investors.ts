import {
  button,
  card,
  grid,
  hero,
  mailto,
  section,
  webPage,
} from './components.ts'
import { publicOrigin } from './html.ts'
import { ICON, icon } from './icons.ts'
import { layout } from './layout.ts'
import { subnav } from './nav.ts'

const PARTNERSHIPS: [string, string, keyof typeof ICON][] = [
  [
    'Portales y medios de empleo',
    'Que sus ofertas lleguen a un tablero ordenado, con filtros que funcionan y sin pedirle una cuenta a quien busca.',
    'globe',
  ],
  [
    'Software de RRHH y ATS',
    'Publicar en JobIt desde donde ya cargan sus búsquedas, sin copiar y pegar, y ver las métricas en el mismo lugar.',
    'plug',
  ],
  [
    'Cámaras, gremios y programas de primer empleo',
    'Llevar las búsquedas de sus empresas a un solo lugar y medir qué se mueve.',
    'users',
  ],
  [
    'Universidades, UTU y centros de formación',
    'Que quien termina un curso encuentre rápido lo que hay para su rubro y su departamento.',
    'graduationCap',
  ],
]
/** `/investors`: la tesis, lo construido, cómo gana dinero y qué alianzas busca. */
export function investorsPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Inversores y alianzas · JobIt'
  const description =
    'Qué es JobIt, qué está construido hoy, cómo piensa ganar dinero y qué alianzas busca: portales, ATS, cámaras, formación y empleo joven en Uruguay.'

  const body = `
${hero(
  'Tesis y alianzas',
  'Inversores y alianzas',
  'JobIt ordena la búsqueda de trabajo en Uruguay y le da a quien publica herramientas para llegar mejor. Esto es lo que hay hoy, cómo se sostiene y con quién queremos construirlo.',
  [
    button(mailto('Inversores y alianzas: JobIt'), 'Escribir por alianzas'),
    button('#construido', 'Ver lo construido', 'ghost'),
  ],
)}
${subnav('/investors')}
${section(
  'tesis',
  'La tesis',
  grid(
    [
      card(
        'route',
        'El problema',
        'En Uruguay, quien busca su primer empleo se encuentra con portales viejos: listas sin filtros útiles, avisos duplicados, cuentas obligatorias para guardar una oferta y formularios que no dicen qué pasa con los datos. Y quien contrata no tiene forma de saber a quién llegó.',
      ),
      card(
        'layers',
        'Lo que hace JobIt',
        'JobIt ataca las dos puntas: un tablero que se usa sin cuenta, con lo guardado en el navegador, y un panel para las empresas con las vistas, las postulaciones y las palabras clave de cada oferta.',
      ),
    ],
    true,
  ),
)}
${section(
  'construido',
  'Qué está construido hoy',
  grid([
    card(
      'dashboard',
      'Tablero',
      'Ofertas de los portales públicos y de los sitios propios de las empresas, con búsqueda, filtros, atajos de texto, guardadas, descartadas y seguimiento de postulaciones, todo en el navegador.',
      { href: '/', label: 'Abrir el tablero' },
    ),
    card(
      'briefcase',
      'Panel de empresa',
      'Publicación y edición de ofertas, métricas por día, palabras clave y el estado de cada aviso. Gratis para publicar.',
      { href: '/publicar', label: 'Cómo publicar' },
    ),
    card(
      'chart',
      'Mercado',
      'Series de qué se busca y qué se publica, con los cortes que sirven para decidir.',
      { href: '/mercado', label: 'Ver el mercado' },
    ),
    card(
      'store',
      'Servicios',
      'Servicios de emprendedores y oficios, además de las ofertas.',
      { href: '/?view=services', label: 'Ver servicios' },
    ),
    card(
      'bot',
      'Conector MCP',
      'Para que un agente busque ofertas sin cuenta y sin dejar datos.',
    ),
  ]),
)}
${section(
  'modelo',
  'Cómo gana dinero',
  grid(
    [
      `<article class="card"><div class="head">${icon('handCoins', 20)}<h3>Gratis</h3></div><p>Quien busca trabajo usa todo sin pagar y sin cuenta.</p><ul class="check-list" style="margin-top:.6rem">
<li>${icon('circleCheck', 16)}<span>El tablero y la búsqueda.</span></li>
<li>${icon('circleCheck', 16)}<span>El perfil básico.</span></li>
<li>${icon('circleCheck', 16)}<span>Publicar una oferta.</span></li></ul></article>`,
      `<article class="card"><div class="head">${icon('sparkles', 20)}<h3>Pago</h3><span class="tag" style="margin-left:auto">En preparación</span></div><p>Funciones con IA para quien publica: rutas de evaluación para un puesto, análisis de postulaciones que explica en qué se basa, un perfil con feed de novedades y un video de presentación por puesto. Empresas, emprendedores y oficios pagan por ellas; todavía no están activas.</p></article>`,
    ],
    true,
  ),
)}
${section(
  'alianzas',
  'Alianzas que buscamos',
  grid(PARTNERSHIPS.map(([name, text, icon_]) => card(icon_, name, text))),
)}
${section(
  'datos',
  'Cómo tratamos los datos',
  grid([
    card(
      'shieldCheck',
      'Buscar no deja nada',
      'Buscar trabajo no deja nada en el servidor: ni la IP, ni el historial de lo que se miró. Las métricas del panel de empresa son contadores por oferta y por día, nunca una fila por persona. Las funciones de IA corren con laboratorios de Estados Unidos y el costo por uso entra en el precio del plan.',
    ),
  ]),
)}
<section class="island" id="hablemos"><h2>Hablemos</h2><p class="lede">Si querés ver los números, entender el producto o proponer una alianza, escribinos. Contamos qué hay construido, qué falta y con qué criterio se decide.</p>
<div class="ctas">${button(mailto('Inversores y alianzas: JobIt'), 'Escribir por alianzas')}${button('/design', 'Cómo está diseñado', 'ghost')}</div>
<p class="muted" style="color:color-mix(in srgb,var(--onpanel) 78%,transparent)">La <a href="${origin}/privacidad">política de privacidad</a> dice qué se guarda.</p></section>`

  return layout(webPage(title, description, '/investors'), body, { wide: true })
}
