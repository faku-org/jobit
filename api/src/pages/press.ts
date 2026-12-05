import { assetTiles } from './assets.ts'
import {
  CONTACT_EMAIL,
  button,
  card,
  grid,
  mailto,
  section,
  webPage,
} from './components.ts'
import { publicOrigin } from './html.ts'
import { icon } from './icons.ts'
import { layout } from './layout.ts'
import { subnav } from './nav.ts'

const PRESS_ONE_LINER =
  'JobIt es el buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo: sin cuenta y sin dejar datos.'

const PRESS_PARAGRAPH =
  'JobIt es un buscador de ofertas de trabajo de Uruguay pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Reúne en un solo tablero las ofertas de los portales públicos y las que las empresas publican en su propio sitio, y deja buscar, filtrar, guardar y descartar sin pedir cuenta: lo que la persona guarda vive en su navegador y no viaja a ningún servidor. Quien contrata tiene su propio panel, con las vistas y las postulaciones de cada oferta. Es el producto principal de WeFaber.'

const PRESS_FACTS: [string, string][] = [
  [
    'Qué es',
    'Un buscador de ofertas de trabajo de Uruguay, pensado para el primer empleo.',
  ],
  [
    'Para quien busca',
    'Gratis y sin cuenta. Lo que guarda vive en su navegador.',
  ],
  [
    'Para quien publica',
    'Panel de empresa para publicar ofertas, con métricas por día y las palabras clave con las que la encuentran.',
  ],
  ['Quién lo hace', 'WeFaber. JobIt es su producto principal.'],
  ['Dónde', 'Uruguay.'],
  ['Idiomas', 'Español, inglés y portugués.'],
  [
    'Precio',
    'Hoy publicar es gratis y buscar también. Las funciones con IA para empresas están en preparación.',
  ],
]
/** `/press`: quién es JobIt, qué hace y de dónde salen los archivos de marca. */
export function pressPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Prensa · JobIt'
  const description =
    'Qué es JobIt, en una línea y en un párrafo, los datos del producto y los archivos de marca para quien escriba sobre el buscador de trabajo de Uruguay.'

  const body = `
<section class="island"><p class="eyebrow">Prensa</p><h1>JobIt para prensa</h1>
<blockquote class="pull"><p>${PRESS_ONE_LINER}</p></blockquote>
<div class="ctas">${button(mailto('Prensa: JobIt'), 'Escribir a prensa')}${button('/design#marca', 'Descargar la marca', 'ghost')}</div></section>
${subnav('/press')}
${section(
  'parrafo',
  'En un párrafo',
  `<div class="card prose"><p style="color:var(--ink);font-size:1rem">${PRESS_PARAGRAPH}</p></div>`,
  'Se puede citar tal cual, con el nombre del producto y WeFaber.',
)}
${section(
  'datos',
  'Los datos',
  `<dl class="facts">${PRESS_FACTS.map(
    ([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`,
  ).join('')}</dl>`,
)}
${section(
  'material',
  'Marca y material',
  `<p class="prose">El logo, los íconos y la imagen para compartir están en <a href="${origin}/design#marca">la página de diseño</a>, con las reglas de uso. Estos son los mismos archivos:</p>${assetTiles()}`,
)}
${section(
  'contacto',
  'Contacto de prensa',
  grid([
    `<article class="card"><div class="head">${icon('mail', 20)}<h3>Escribinos</h3></div><p>Escribinos con el medio, el tema y la fecha de cierre. Contestamos de lunes a viernes.</p><div class="ctas" style="margin-top:.75rem">${button(mailto('Prensa: JobIt'), 'Escribir a prensa')}</div><p class="muted">Correo: ${CONTACT_EMAIL}</p></article>`,
    card(
      'shieldCheck',
      'Qué se guarda',
      `Sobre qué se guarda y qué no, la referencia es la <a href="${origin}/privacidad">política de privacidad</a>.`,
    ),
  ]),
)}`

  return layout(webPage(title, description, '/press'), body, { wide: true })
}
