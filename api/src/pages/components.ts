import { publicOrigin } from './html.ts'
import { ICON, icon } from './icons.ts'
import type { PageMeta } from './layout.ts'

/** Piezas de HTML que comparten las páginas de marca. */

/** El correo de contacto: uno solo para prensa, alianzas, empresas y soporte. */
export const CONTACT_EMAIL = 'hola@wefaber.net'

export const mailto = (subject: string): string =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`

/**
 * Un enlace de navegación interno va relativo: en local tiene que quedarse en
 * la instancia local, no saltar al dominio de producción. Lo absoluto queda
 * solo para canonical, og:, sitemap, JSON-LD y correos (`publicOrigin()`).
 */
export const navHref = (href: string): string => href

export const webPage = (
  title: string,
  description: string,
  path: string,
): PageMeta => ({
  title,
  description,
  path,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: `${publicOrigin()}${path}`,
    inLanguage: 'es-UY',
  },
})

/** Botón: `primary` sobre fondo claro; `ghost` para las acciones secundarias. */
export const button = (href: string, label: string, variant = ''): string =>
  `<a class="btn${variant ? ` ${variant}` : ''}" href="${navHref(href)}">${label}</a>`

/** Cabecera de isla: eyebrow, h1, lede y hasta dos botones. */
export const hero = (
  eyebrow: string,
  title: string,
  lede: string,
  ctas: string[] = [],
): string =>
  `<section class="island"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="lede">${lede}</p>${
    ctas.length ? `<div class="ctas">${ctas.join('')}</div>` : ''
  }</section>`

export const section = (
  id: string,
  title: string,
  inner: string,
  lede = '',
): string =>
  `<section class="sec" id="${id}"><h2>${title}</h2>${
    lede ? `<p class="lede">${lede}</p>` : ''
  }${inner}</section>`

export const grid = (cards: string[], two = false): string =>
  `<div class="brand-grid${two ? ' two' : ''}">${cards.join('')}</div>`

export const card = (
  name: keyof typeof ICON,
  title: string,
  text: string,
  more?: { href: string; label: string },
): string =>
  `<article class="card"><div class="head">${icon(name, 20)}<h3>${title}</h3></div><p>${text}</p>${
    more
      ? `<a class="more" href="${navHref(more.href)}">${more.label}${icon('next', 16)}</a>`
      : ''
  }</article>`

/** Una tabla de datos sobre superficie con borde, que no obliga a desplazar en teléfono. */
export const dataTable = (rows: string): string =>
  `<div class="table-wrap fit"><table><tbody>${rows}</tbody></table></div>`

/** Texto de lectura (respuestas, descripciones) sobre una tarjeta; una por bloque. */
export const panel = (inner: string): string =>
  `<article class="card prose">${inner}</article>`

/** Las tarjetas de lectura, una debajo de otra. */
export const stack = (cards: string[]): string =>
  `<div class="stack">${cards.join('')}</div>`
