import {
  CONTACT_EMAIL,
  button,
  card,
  grid,
  hero,
  mailto,
  section,
  webPage,
} from './components.ts'
import { publicOrigin } from './html.ts'
import { layout } from './layout.ts'
import { subnav } from './nav.ts'

/** `/contacto`: un correo y qué escribir, sin formulario ni base de datos. */
export function contactPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Contacto · JobIt'
  const description =
    'Cómo escribirle a JobIt: qué correo usar según el tema, qué contar y qué no hace falta mandar.'

  const topic = (
    name: string,
    subject: string,
    text: string,
    extra = '',
  ): string =>
    `<article class="card"><div class="head"><h3>${name}</h3></div><p>${text}</p>${extra}<div class="ctas" style="margin-top:.75rem">${button(mailto(subject), `Escribir por ${name.toLowerCase()}`)}</div></article>`

  const body = `
${hero(
  'Contacto',
  'Contacto',
  'Un correo, cuatro temas. No hay formulario: no hace falta dejar datos en una base para escribirnos.',
  [
    button(`mailto:${CONTACT_EMAIL}`, `Escribir a ${CONTACT_EMAIL}`),
    button('#privacidad', 'Qué no guardamos', 'ghost'),
  ],
)}
${subnav('/contacto')}
${section(
  'temas',
  'Cuatro temas',
  grid(
    [
      topic(
        'Empresas',
        'Empresas: JobIt',
        'Si querés publicar ofertas o servicios, entrar al panel o revisar una publicación, contanos el nombre de la empresa y qué querés hacer.',
        `<p class="muted"><a href="${origin}/publicar">Cómo publicar ofertas</a></p>`,
      ),
      topic(
        'Quien busca trabajo',
        'Quien busca trabajo: JobIt',
        'Si una oferta está cerrada, mal cargada o no es de Uruguay, mandá el enlace. Si algo de la app no funciona, contá qué mirabas y en qué navegador. No mandes datos personales: con el enlace alcanza.',
      ),
      topic(
        'Prensa',
        'Prensa: JobIt',
        'Material, datos y marca en la página de prensa. Para una entrevista o un dato puntual, escribí con el medio y la fecha de cierre.',
        `<p class="muted"><a href="${origin}/press">Material para prensa</a></p>`,
      ),
      topic(
        'Inversores y alianzas',
        'Inversores y alianzas: JobIt',
        'Qué buscamos y qué hay construido está en inversores y alianzas. Si querés proponer algo, contanos en dos líneas de qué se trata.',
        `<p class="muted"><a href="${origin}/investors">Inversores y alianzas</a></p>`,
      ),
    ],
    true,
  ),
)}
${section(
  'como',
  'Cómo escribir',
  grid([
    card(
      'mail',
      'El asunto y el cuerpo',
      'En el asunto, una palabra que diga de qué se trata; en el cuerpo, lo que necesitás. Contestamos de lunes a viernes.',
    ),
  ]),
)}
${section(
  'privacidad',
  'Lo que no guardamos',
  grid([
    card(
      'eyeOff',
      'Sin registro de quién escribe',
      `JobIt no pide cuenta para buscar y no registra quién mira qué oferta. Si escribís por correo, ese correo queda en la casilla de siempre y se borra cuando el tema se resuelve. Qué se guarda y qué no está en la <a href="${origin}/privacidad">política de privacidad</a>.`,
    ),
  ]),
)}`

  return layout(webPage(title, description, '/contacto'), body, { wide: true })
}
