import { footerArtMarkup } from './snapshot.ts'

/**
 * El pie de todas las páginas públicas: una franja de arte arriba (medio Sol
 * de Mayo hecho con el texto de las ofertas de hoy, ver
 * `worker/src/footer-art.ts`) y, debajo, un cuerpo callado: la marca con una
 * promesa de una línea y tres columnas de enlaces, y una barra con el crédito.
 * Los enlaces son relativos (navegación, nunca al dominio de producción). Los
 * estilos viven en `css/footer.css`. La misma estructura lleva la app
 * (`web/src/components/page/SiteFooter.tsx`, con el texto del diccionario).
 */
const COLUMNS: {
  label: string
  links: { path: string; label: string }[]
}[] = [
  {
    label: 'Buscar trabajo',
    links: [
      { path: '/', label: 'Buscar ofertas' },
      {
        path: '/donde-buscar-trabajo-en-uruguay',
        label: 'Dónde buscar trabajo',
      },
      { path: '/primer-empleo', label: 'Primer empleo' },
      { path: '/mercado', label: 'Mercado' },
      { path: '/?view=news', label: 'Novedades' },
    ],
  },
  {
    label: 'Empresas',
    links: [
      { path: '/empresas', label: 'Directorio' },
      { path: '/publicar', label: 'Publicar ofertas' },
      { path: '/emprender', label: 'Emprender en Uruguay' },
      { path: '/empresas/entrar', label: 'Entrar al panel' },
      { path: '/servicios', label: 'Servicios y oficios' },
    ],
  },
  {
    label: 'JobIt',
    links: [
      { path: '/que-es-jobit', label: 'Qué es JobIt' },
      { path: '/agentes', label: 'MCP para agentes' },
      { path: '/precios', label: 'Precios' },
      { path: '/comparativas', label: 'Comparativas' },
      { path: '/privacidad', label: 'Privacidad' },
      { path: '/terminos', label: 'Términos' },
      { path: '/contacto', label: 'Contacto' },
    ],
  },
]

export const footer = (year = new Date().getFullYear()): string => {
  const columns = COLUMNS.map(
    (column) =>
      `<nav class="foot-col" aria-label="${column.label}"><p>${column.label}</p><ul>${column.links
        .map((l) => `<li><a href="${l.path}">${l.label}</a></li>`)
        .join('')}</ul></nav>`,
  ).join('')
  return `<footer class="site-footer">
<div class="foot-art" aria-hidden="true">${footerArtMarkup()}</div>
<div class="foot-main">
<div class="foot-brand"><a class="foot-logo" href="/" aria-label="JobIt — Buscar ofertas"><span class="foot-mark" aria-hidden="true"><img src="/icon-64.png" alt="" width="32" height="32"></span><span class="foot-wordmark">JobIt<span class="foot-beta">beta</span></span></a>
<p>El buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo.</p>
<p class="foot-zero">Buscar trabajo no deja nada en el servidor: sin IP, sin historial, sin cuenta.</p></div>
${columns}
</div>
<div class="foot-bar"><p>© ${year} JobIt · un producto de WeFaber</p><nav class="foot-legal" aria-label="WeFaber"><a href="/design">Diseño</a><a href="/press">Prensa</a><a href="/investors">Inversores</a></nav></div>
</footer>`
}
