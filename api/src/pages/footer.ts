import { CONTACT_EMAIL } from './components.ts'
import { escapeHtml } from './html.ts'

/**
 * El pie de todas las páginas públicas: marca y correo a la izquierda, tres
 * columnas de enlaces y una barra con lo legal. Los estilos viven en
 * `css/footer.css`.
 */
const COLUMNS: {
  label: string
  links: { path: string; label: string }[]
}[] = [
  {
    label: 'JobIt',
    links: [
      { path: '/', label: 'Buscar ofertas' },
      { path: '/mercado', label: 'Mercado' },
      { path: '/publicar', label: 'Publicar ofertas' },
    ],
  },
  {
    label: 'WeFaber',
    links: [
      { path: '/design', label: 'Diseño' },
      { path: '/press', label: 'Prensa' },
      { path: '/investors', label: 'Inversores y alianzas' },
      { path: '/contacto', label: 'Contacto' },
    ],
  },
  {
    label: 'Legal',
    links: [
      { path: '/terminos', label: 'Términos' },
      { path: '/privacidad', label: 'Privacidad' },
    ],
  },
]

export const footer = (origin: string): string => {
  const o = escapeHtml(origin)
  const columns = COLUMNS.map(
    (column) =>
      `<nav class="foot-col" aria-label="${column.label}"><p>${column.label}</p><ul>${column.links
        .map((l) => `<li><a href="${o}${l.path}">${l.label}</a></li>`)
        .join('')}</ul></nav>`,
  ).join('')
  return `<footer class="site-footer">
<div class="foot-main">
<div class="foot-brand"><a class="foot-logo" href="${o}/"><img src="${o}/icon-64.png" alt="" width="28" height="28">JobIt</a>
<p>El buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo. Sin cuenta y sin dejar datos.</p>
<a class="foot-mail" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div>
${columns}
</div>
<div class="foot-bar"><p>Un producto de WeFaber · Uruguay</p><p>Buscar trabajo no deja nada en el servidor.</p></div>
</footer>`
}
