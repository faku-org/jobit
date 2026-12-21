import type { ChangelogEntry } from '../changelog.ts'

/** Las páginas directas de listado, mercado y lectura siguen la estética nueva (#295). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Los listados y páginas directas con la estética nueva',
    en: 'Listing and direct pages with the new look',
    pt: 'As listas e páginas diretas com a estética nova',
  },
  summary: {
    es: 'Las páginas como /rubro/ventas, /departamento/Montevideo, /puesto/vendedor y /mercado estrenan la isla de cabecera y las ofertas como tarjetas, igual que el resto del sitio.',
    en: 'Pages like /rubro/ventas, /departamento/Montevideo, /puesto/vendedor and /mercado get the header island and offers as cards, like the rest of the site.',
    pt: 'Páginas como /rubro/ventas, /departamento/Montevideo, /puesto/vendedor e /mercado ganham a ilha de cabeçalho e as vagas como cartões, como o resto do site.',
  },
  notes: [
    {
      es: 'Cada oferta de un listado es una tarjeta entera clicable, con empresa y lugar con íconos, borde de marca al pasar el mouse y foco visible; en teléfono van de a una y en escritorio de a tres.',
      en: 'Each offer in a listing is a fully clickable card with company and place icons, a brand border on hover and a visible focus ring; on phones they stack one per row and on desktop three.',
      pt: 'Cada vaga de uma lista é um cartão totalmente clicável, com empresa e local com ícones, borda de marca ao passar o mouse e foco visível; no celular vão uma por linha e no desktop três.',
    },
    {
      es: '/mercado muestra los puestos, rubros, departamentos y habilidades como rankings con una barra, y los puestos, rubros y departamentos llevan a su listado. Las guías de entrevista, los recursos, la página de cada empresa, la de cada servicio y el aviso de «No encontramos eso» usan la misma cabecera.',
      en: '/mercado shows roles, categories, departments and skills as ranked lists with a bar, and roles, categories and departments link to their listing. Interview guides, resources, each company page, each service page and the “We couldn’t find that” notice use the same header.',
      pt: '/mercado mostra cargos, categorias, departamentos e habilidades como rankings com uma barra, e cargos, categorias e departamentos levam à sua lista. Os guias de entrevista, os recursos, a página de cada empresa, a de cada serviço e o aviso «Não encontramos isso» usam o mesmo cabeçalho.',
    },
    {
      es: 'Interno: `ul.jobs` pasa a grilla de tarjetas en `api/src/pages/css/base.css`; `hero`, `section`, `dataTable`, `panel` y `stack` de `api/src/pages/components.ts` se usan también fuera de las páginas de marca. El HTML, el JSON-LD y los enlaces no cambian.',
      en: 'Internal: `ul.jobs` becomes a card grid in `api/src/pages/css/base.css`; `hero`, `section`, `dataTable`, `panel` and `stack` from `api/src/pages/components.ts` are now also used outside the brand pages. The HTML, JSON-LD and links are unchanged.',
      pt: 'Interno: `ul.jobs` vira uma grade de cartões em `api/src/pages/css/base.css`; `hero`, `section`, `dataTable`, `panel` e `stack` de `api/src/pages/components.ts` passam a ser usados também fora das páginas de marca. O HTML, o JSON-LD e os links não mudam.',
    },
  ],
  issues: [295],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /rubro/ventas, /departamento/Montevideo y /mercado en escritorio y teléfono, en claro y oscuro: mirá la isla, las tarjetas y las barras.',
      en: 'Open /rubro/ventas, /departamento/Montevideo and /mercado on desktop and phone, in light and dark: check the island, the cards and the bars.',
      pt: 'Abra /rubro/ventas, /departamento/Montevideo e /mercado no desktop e no celular, em claro e escuro: veja a ilha, os cartões e as barras.',
    },
  },
}
