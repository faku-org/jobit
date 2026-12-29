import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'Listados con cantidad, mes y páginas por puesto y departamento',
    en: 'Listings with counts, month, and role-by-department pages',
    pt: 'Listagens com quantidade, mês e páginas por cargo e departamento',
  },
  summary: {
    es: 'Las páginas de ofertas dicen cuántos avisos hay y de cuándo son, cada aviso muestra fecha, sueldo y requisitos cuando se publican, y hay páginas como «soporte técnico en Montevideo».',
    en: 'Job listing pages show how many openings there are and from when, each one shows date, salary and requirements when published, and there are pages such as “IT support in Montevideo”.',
    pt: 'As páginas de vagas mostram quantas há e de quando são, cada vaga traz data, salário e requisitos quando publicados, e há páginas como «suporte técnico em Montevidéu».',
  },
  notes: [
    {
      es: '`/puesto/<slug>/<departamento>` existe desde 5 avisos, entra al sitemap y se enlaza desde `/puesto/<slug>`.',
      en: '`/puesto/<slug>/<department>` exists from 5 openings, is in the sitemap and is linked from `/puesto/<slug>`.',
      pt: '`/puesto/<slug>/<departamento>` existe a partir de 5 vagas, entra no sitemap e é ligada a partir de `/puesto/<slug>`.',
    },
  ],
  issues: [456, 457],
  where: {
    view: 'all',
    check: {
      es: 'Abrí `/departamento/Montevideo` y `/puesto/soporte-ti/Montevideo`.',
      en: 'Open `/departamento/Montevideo` and `/puesto/soporte-ti/Montevideo`.',
      pt: 'Abra `/departamento/Montevideo` e `/puesto/soporte-ti/Montevideo`.',
    },
  },
}
