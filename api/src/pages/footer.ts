import { CONTACT_EMAIL } from './components.ts'
import { icon } from './icons.ts'

/**
 * El pie de todas las páginas públicas: un bloque de marca con la promesa,
 * cuatro columnas de enlaces útiles y una barra con el crédito y lo legal.
 * Los enlaces son relativos (navegación, nunca al dominio de producción).
 * Los estilos viven en `css/footer.css`. La misma estructura lleva la app
 * (`web/src/components/SiteFooter.tsx`, con el texto del diccionario).
 */
const COLUMNS: {
  label: string
  links: { path: string; label: string }[]
}[] = [
  {
    label: 'Buscar trabajo',
    links: [
      { path: '/', label: 'Buscar ofertas' },
      { path: '/mercado', label: 'Mercado' },
      { path: '/?view=news', label: 'Novedades' },
    ],
  },
  {
    label: 'Empresas',
    links: [
      { path: '/empresas', label: 'Directorio de empresas' },
      { path: '/publicar', label: 'Publicar ofertas' },
      { path: '/empresas/entrar', label: 'Entrar al panel' },
    ],
  },
  {
    label: 'Emprendimientos y servicios',
    links: [
      { path: '/?view=services', label: 'Servicios y oficios' },
      { path: '/recursos', label: 'Recursos para aprender' },
      { path: '/mercado', label: 'El mercado laboral' },
    ],
  },
  {
    label: 'JobIt',
    links: [
      { path: '/privacidad', label: 'Privacidad' },
      { path: '/terminos', label: 'Términos' },
      { path: '/?view=changelog', label: 'Novedades de JobIt' },
      { path: '/contacto', label: 'Contacto' },
    ],
  },
]

export const footer = (): string => {
  const columns = COLUMNS.map(
    (column) =>
      `<nav class="foot-col" aria-label="${column.label}"><p>${column.label}</p><ul>${column.links
        .map((l) => `<li><a href="${l.path}">${l.label}</a></li>`)
        .join('')}</ul></nav>`,
  ).join('')
  return `<footer class="site-footer">
<div class="foot-main">
<div class="foot-brand"><a class="foot-logo" href="/"><span class="foot-mark" aria-hidden="true"><img src="/icon-64.png" alt="" width="36" height="36"></span><span class="foot-wordmark">JobIt<span class="foot-beta">beta</span></span></a>
<p>El buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo. Sin cuenta y sin dejar datos.</p>
<p class="foot-promise">${icon('shieldCheck', 16)}<span>Buscar trabajo no deja nada en el servidor: sin IP, sin historial, sin cuenta.</span></p>
<a class="foot-mail" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div>
${columns}
</div>
<div class="foot-bar"><p>Un producto de <strong>WeFaber</strong> · Uruguay</p><nav class="foot-legal" aria-label="WeFaber"><a href="/design">Diseño</a><a href="/press">Prensa</a><a href="/investors">Inversores</a></nav><p class="foot-zero">Zero Data: lo que buscás queda en tu navegador.</p></div>
</footer>`
}
