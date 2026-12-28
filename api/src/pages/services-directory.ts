import { categoryLabel } from '@jobit/worker/categories'
import type { Service, ServicesMeta } from '../services.ts'
import { metaWith } from './aeo.ts'
import { button, hero } from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { icon } from './icons.ts'
import { layout } from './layout.ts'
import { type NavLink, pickerForm, sideNav, withSideNav } from './sections.ts'
import { priceText, serviceLocation } from './service.ts'
import { MIN_LISTING_OFFERS, type SitemapEntry } from './sitemap.ts'

/**
 * `/servicios` y `/servicios/rubro/<rubro>`: los servicios publicados, con el
 * rubro en el índice y el departamento en un desplegable. Una página entra a
 * los buscadores desde `MIN_LISTING_OFFERS` servicios, igual que un listado de
 * ofertas; con menos responde, pero con `noindex` y fuera del sitemap.
 */

/** shortcut: sin paginar, muestra los primeros 100; paginar si un rubro pasa
 * esa cantidad. */
export const SERVICES_PAGE_SIZE = 100

const rubroPath = (slug: string): string =>
  `/servicios/rubro/${encodeURIComponent(slug)}`

const serviceItem = (service: Service): string => {
  const [price] = service.prices.filter((entry) => entry.kind === 'base')
  return `<li><a href="/servicios/${encodeURIComponent(service.slug)}">${escapeHtml(service.title)}</a>${
    service.featured ? ' <span class="tag">Destacado</span>' : ''
  }${service.summary ? `<p>${escapeHtml(service.summary)}</p>` : ''}<div class="where"><span>${icon('user', 14)}${escapeHtml(service.owner_name)}</span><span>${icon('pin', 14)}${escapeHtml(serviceLocation(service))}</span>${
    price
      ? `<span>${icon('tag', 14)}${escapeHtml(priceText(price))}</span>`
      : ''
  }</div></li>`
}

const emptyBox = (title: string, text: string, actions: string[]): string =>
  `<div class="empty"><h2>${title}</h2><p>${text}</p><div>${actions.join('')}</div></div>`

export function servicesPageHtml(options: {
  services: Service[]
  total: number
  meta: ServicesMeta
  category: string | null
  department: string | null
}): string {
  const { services, total, meta, category, department } = options
  const label = category ? categoryLabel(category) : null
  const path = category ? rubroPath(category) : '/servicios'
  const title = label
    ? `Servicios de ${label} en Uruguay`
    : 'Servicios y oficios en Uruguay por rubro'
  const description = label
    ? `Servicios de ${label} en Uruguay publicados por quienes los hacen, con su precio y su zona. Sin cuenta para mirar.`
    : 'Servicios y oficios en Uruguay, publicados por quienes los hacen y ordenados por rubro y departamento. Sin cuenta para mirar.'

  /* Cambiar de rubro no pierde el departamento. Con uno elegido las cantidades
     no van: las del total dirían otra cosa que la lista. */
  const query = department
    ? `?departamento=${encodeURIComponent(department)}`
    : ''
  const link = (
    href: string,
    name: string,
    count: number,
    current: boolean,
  ): NavLink => ({
    href: `${href}${query}`,
    label: escapeHtml(name),
    ...(department ? {} : { note: String(count) }),
    ...(current ? { current: 'page' as const } : {}),
  })
  const nav = sideNav('Rubros', [
    link('/servicios', 'Todos los rubros', meta.count, category === null),
    ...meta.categories.map((entry) =>
      link(
        rubroPath(entry.value),
        categoryLabel(entry.value),
        entry.count,
        entry.value === category,
      ),
    ),
  ])

  const list =
    services.length > 0
      ? `<section class="sec"><h2>${total} ${total === 1 ? 'servicio' : 'servicios'}${
          department ? ` en ${escapeHtml(department)}` : ''
        }</h2>${
          total > services.length
            ? `<p class="lede">Se muestran los primeros ${services.length}.</p>`
            : ''
        }<ul class="jobs">${services.map(serviceItem).join('')}</ul></section>`
      : emptyBox(
          `No hay servicios${department ? ` en ${escapeHtml(department)}` : ''}`,
          'Probá con otro departamento o mirá todos los del país.',
          [button(path, 'Ver todo el país')],
        )

  const body =
    meta.count === 0
      ? `
${hero('Servicios', title, 'Acá se ven los servicios que la gente publica en JobIt, por rubro y departamento.')}
<div class="sec">${emptyBox(
          'Todavía no hay servicios publicados',
          'Cuando se publique el primero, aparece en esta página. Mientras tanto, esto sí está:',
          [
            button('/rubro/oficios', 'Ofertas de oficios'),
            button('/emprender', 'Datos para emprender', 'ghost'),
          ],
        )}</div>`
      : `
${hero(
  label ? '<a href="/servicios">Servicios</a>' : 'Servicios',
  escapeHtml(title),
  'Publicados por quienes los hacen. El precio es de referencia y se acuerda con cada persona.',
  [
    pickerForm({
      action: path,
      name: 'departamento',
      label: 'Departamento',
      all: 'Todo el país',
      submit: 'Filtrar',
      values: meta.departments.map(({ value }) => ({
        value: escapeHtml(value),
        label: escapeHtml(value),
      })),
      selected: department ? escapeHtml(department) : undefined,
    }),
  ],
)}
${withSideNav(nav, list)}`

  const origin = publicOrigin()
  const ld =
    services.length > 0
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            numberOfItems: services.length,
            itemListElement: services.map((service, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: `${origin}/servicios/${encodeURIComponent(service.slug)}`,
              name: service.title,
            })),
          },
        ]
      : []
  return layout(
    {
      ...metaWith(title, description, path, ld),
      noindex: department !== null || total < MIN_LISTING_OFFERS,
    },
    body,
    { wide: true },
  )
}

/** El directorio y los rubros que tienen con qué llenar una página. */
export const servicesSitemapEntries = (meta: ServicesMeta): SitemapEntry[] =>
  [
    { path: '/servicios', count: meta.count },
    ...meta.categories.map((entry) => ({
      path: rubroPath(entry.value),
      count: entry.count,
    })),
  ]
    .filter((entry) => entry.count >= MIN_LISTING_OFFERS)
    .map(({ path }) => ({ path, changefreq: 'weekly', priority: 0.6 }))
