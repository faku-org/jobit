import { escapeHtml } from './html.ts'
import { icon } from './icons.ts'
import { formatCount, offerCount } from './snapshot.ts'

/**
 * La cabecera de todas las páginas del servidor: la isla del tablero
 * (`web/src/components/board/DynamicIsland.tsx`) con el mismo vidrio de
 * `--panel`, el mismo radio, la misma altura y los mismos botones, para que
 * al saltar entre el tablero, estas páginas y el panel de empresa el marco no
 * cambie. Lleva la marca, la búsqueda (un GET a `/?q=`, anda sin JS), el
 * conteo de ofertas de hoy y las pastillas de navegación. Debajo de `md` la
 * búsqueda se abre con un botón y la navegación pasa a una hoja.
 *
 * Los enlaces van relativos: navegar nunca salta al dominio de producción,
 * ni en local. Los estilos viven en `css/header.css`.
 */

/** El conteo se escribe en singular cuando hay una sola oferta. */
export const countLabel = (count: number): string =>
  `${formatCount(count)} ${count === 1 ? 'oferta' : 'ofertas'} hoy`

/** Dónde manda la búsqueda: el tablero lee `q` de la dirección. */
export const SEARCH_ACTION = '/'
export const SEARCH_PARAM = 'q'

interface NavLink {
  href: string
  label: string
  cta?: boolean
}

const NAV: NavLink[] = [
  { href: '/', label: 'Buscar ofertas' },
  { href: '/empresas', label: 'Empresas' },
  { href: '/publicar', label: 'Publicar ofertas', cta: true },
]

const isCurrent = (path: string, href: string): boolean =>
  path === href || (href === '/empresas' && path.startsWith('/empresas/'))

const link = (path: string, item: NavLink, className = ''): string => {
  const classes = [item.cta ? 'isl-cta' : '', className].filter(Boolean)
  const cls = classes.length > 0 ? ` class="${classes.join(' ')}"` : ''
  return `<a${cls} href="${item.href}"${isCurrent(path, item.href) ? ' aria-current="page"' : ''}>${item.label}</a>`
}

/** Un script chico: abre y cierra la búsqueda y la hoja de la versión angosta,
 * con Esc, foco atrapado y devolución del foco. Sin él, `<noscript>` deja todo
 * a la vista. */
export const HEADER_SCRIPT = `<script>(function(){var h=document.querySelector('.site-header');if(!h)return;var s=h.querySelector('[data-isl=search]'),m=h.querySelector('[data-isl=menu]'),sheet=document.getElementById('isl-sheet'),q=document.getElementById('isl-q'),last=null;function sq(o){h.dataset.search=o?'open':'';s.setAttribute('aria-expanded',o);if(o)q.focus()}function sm(o){sheet.hidden=!o;m.setAttribute('aria-expanded',o);document.documentElement.style.overflow=o?'hidden':'';if(o){last=document.activeElement;(sheet.querySelector('a,button')||sheet).focus()}else if(last){last.focus()}}s.addEventListener('click',function(){sq(h.dataset.search!=='open')});m.addEventListener('click',function(){sm(sheet.hidden)});sheet.addEventListener('click',function(e){if(e.target===sheet||e.target.closest('[data-isl=close]'))sm(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(!sheet.hidden){sm(false)}else if(h.dataset.search==='open'){sq(false);s.focus()}}if(e.key==='Tab'&&!sheet.hidden){var f=sheet.querySelectorAll('a,button'),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}})})()</script>`

export const siteHeader = (path: string): string => {
  const count = offerCount()
  const chip =
    count === null
      ? ''
      : `<p class="isl-count"><span class="isl-dot" aria-hidden="true"></span><span><strong>${formatCount(count)}</strong> ${count === 1 ? 'oferta' : 'ofertas'} hoy</span></p>`
  const nav = NAV.filter((item) => item.href !== '/')
    .map((item) => link(path, item))
    .join('')
  const sheet = NAV.map((item) => link(path, item)).join('')
  return `<header class="site-header"><div class="isl-in">
<a class="isl-brand" href="/" aria-label="JobIt — Buscar ofertas"><span class="isl-mark" aria-hidden="true"><img src="/icon-64.png" alt="" width="32" height="32"></span><span class="isl-name">JobIt<span class="isl-beta">beta</span></span></a>
<form class="isl-search" role="search" action="${SEARCH_ACTION}" method="get"><label class="isl-sr" for="isl-q">Buscá un puesto o empresa</label>${icon('search', 16)}<input id="isl-q" type="search" name="${SEARCH_PARAM}" placeholder="Buscá un puesto o empresa" maxlength="200" autocomplete="off" enterkeyhint="search"></form>
${chip}
<nav class="isl-nav" aria-label="Navegación principal">${nav}</nav>
<button class="isl-ibtn isl-m" type="button" data-isl="search" aria-expanded="false" aria-controls="isl-q" aria-label="Buscar">${icon('search', 16)}</button>
<button class="isl-ibtn isl-m" type="button" data-isl="menu" aria-expanded="false" aria-controls="isl-sheet" aria-label="Menú">${icon('menu', 16)}</button>
</div>
<div class="isl-sheet" id="isl-sheet" role="dialog" aria-modal="true" aria-label="Menú" hidden><div class="isl-sheet-in"><div class="isl-sheet-top"><span class="isl-sheet-title">Menú</span><button class="isl-ibtn" type="button" data-isl="close" aria-label="Cerrar el menú">${icon('x', 16)}</button></div><nav aria-label="Navegación principal">${sheet}</nav>${count === null ? '' : `<p class="isl-sheet-count">${escapeHtml(countLabel(count))}</p>`}</div></div>
</header>`
}
