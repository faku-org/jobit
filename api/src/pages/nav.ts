import { absolute } from './components.ts'

export type BrandPage = '/design' | '/press' | '/investors' | '/contacto'

export const BRAND_PAGES: { path: BrandPage; label: string }[] = [
  { path: '/design', label: 'Diseño' },
  { path: '/press', label: 'Prensa' },
  { path: '/investors', label: 'Inversores y alianzas' },
  { path: '/contacto', label: 'Contacto' },
]
/** Pastillas de las páginas de marca; la actual lleva `aria-current`. */
export const subnav = (current: BrandPage): string =>
  `<nav class="subnav" aria-label="Páginas de marca"><ul>${BRAND_PAGES.map(
    (page) =>
      `<li><a href="${absolute(page.path)}"${
        page.path === current ? ' aria-current="page"' : ''
      }>${page.label}</a></li>`,
  ).join('')}</ul></nav>`
