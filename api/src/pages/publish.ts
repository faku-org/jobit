import { button, card, grid, hero, section, webPage } from './components.ts'
import { publicOrigin } from './html.ts'
import { layout } from './layout.ts'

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
  const origin = publicOrigin()
  const title = 'Publicá ofertas de trabajo en Uruguay · JobIt'
  const description =
    'Publicá las ofertas de tu empresa en JobIt, un buscador de trabajo de Uruguay pensado para quien busca su primer empleo. Sin costo y sin datos de quien mira.'

  const body = `
${hero(
  'Para empresas',
  'Publicá tus ofertas de trabajo en Uruguay',
  'JobIt es un buscador de ofertas pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Si tu empresa contrata, podés publicar acá tus ofertas, sin costo, y llegar a esas personas.',
  [
    button('/empresas/entrar', 'Crear la cuenta de empresa'),
    button('/', 'Ver cómo se ve el tablero', 'ghost'),
  ],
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
<p class="muted">Más sobre qué se guarda y qué no en la <a href="${origin}/privacidad">política de privacidad</a>.</p>`

  return layout(webPage(title, description, '/publicar'), body, { wide: true })
}
