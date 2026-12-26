import { ICON, icon } from './icons.ts'

/**
 * Una sección por vez, con el índice a la izquierda (una fila de pestañas en el
 * teléfono), como Configuración en la app. Todo el contenido viaja en el HTML:
 * la sección que se ve la decide el ancla con `:target` (`css/sections.css`), y
 * un navegador sin `:has()` las muestra todas, una debajo de otra.
 */
export interface PageSection {
  /** El ancla: `/emprender#monotributo`. */
  id: string
  label: string
  icon: keyof typeof ICON
  /** Las tarjetas de la sección, sin el título. */
  html: string
  lede?: string
}

export interface NavLink {
  href: string
  label: string
  icon?: keyof typeof ICON
  /** Un número al lado del nombre, ya formateado. */
  note?: string
  /** `true` para la sección abierta; `page` para la página en la que se está. */
  current?: 'true' | 'page'
}

/** Marca en el índice la sección del ancla, que el CSS no puede anunciar, y la
 * trae a la vista: en el teléfono la fila de pestañas no entra entera. */
const CURRENT_SCRIPT = `<script>(()=>{const links=[...document.querySelectorAll('.side-nav a[href^="#"]')];const mark=()=>{const on=links.find((a)=>a.hash===location.hash)??links[0];for(const a of links)if(a===on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');if(on)on.closest('ul').scrollLeft=on.offsetLeft-16};mark();addEventListener('hashchange',mark)})()</script>`

export const sideNav = (label: string, links: NavLink[]): string =>
  `<nav class="side-nav" aria-label="${label}"><ul>${links
    .map(
      (link) =>
        `<li><a href="${link.href}"${link.current ? ` aria-current="${link.current}"` : ''}>${link.icon ? icon(link.icon, 16) : ''}<span>${link.label}</span>${link.note ? `<span class="note">${link.note}</span>` : ''}</a></li>`,
    )
    .join('')}</ul></nav>`

/** El índice y su contenido, uno al lado del otro. */
export const withSideNav = (nav: string, inner: string): string =>
  `<div class="side">${nav}<div class="side-body">${inner}</div></div>`

export const sectionsHtml = (label: string, sections: PageSection[]): string =>
  `${withSideNav(
    sideNav(
      label,
      sections.map((entry, index) => ({
        href: `#${entry.id}`,
        label: entry.label,
        icon: entry.icon,
        ...(index === 0 ? { current: 'true' as const } : {}),
      })),
    ),
    sections
      .map(
        (entry) =>
          `<section class="sec one-at-a-time" id="${entry.id}"><h2>${entry.label}</h2>${entry.lede ? `<p class="lede">${entry.lede}</p>` : ''}${entry.html}</section>`,
      )
      .join(''),
  )}${CURRENT_SCRIPT}`

/** Un desplegable y su botón en la isla: elegir es ir a otra página, sin JS. */
export const pickerForm = (options: {
  action: string
  name: string
  label: string
  /** La opción que no elige nada; su valor va vacío. */
  all: string
  submit: string
  values: { value: string; label: string }[]
  selected?: string | undefined
}): string =>
  `<form class="picker" action="${options.action}" method="get"><label for="picker">${options.label}</label><select id="picker" name="${options.name}"><option value="">${options.all}</option>${options.values
    .map(
      ({ value, label }) =>
        `<option value="${value}"${value === options.selected ? ' selected' : ''}>${label}</option>`,
    )
    .join(
      '',
    )}</select><button class="btn" type="submit">${options.submit}</button></form>`
