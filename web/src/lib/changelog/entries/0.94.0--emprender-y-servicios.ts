import type { ChangelogEntry } from '../changelog.ts'

/** Páginas para emprender y lista de servicios. */
export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Datos para emprender, por sector',
    en: 'Data to start a business, by sector',
    pt: 'Dados para empreender, por setor',
  },
  summary: {
    es: 'La página /emprender junta los números de Uruguay con su fuente oficial, y cada sector tiene la suya. Los servicios publicados ahora tienen una lista por rubro.',
    en: 'The /emprender page gathers Uruguay figures with their official source, and each sector has its own. Published services now have a list by category.',
    pt: 'A página /emprender reúne os números do Uruguai com a fonte oficial, e cada setor tem a sua. Os serviços publicados agora têm uma lista por área.',
  },
  notes: [
    {
      es: 'Empresas, PIB, empleo, población y salario mínimo de 2027 anunciado, en la app y en la página.',
      en: 'Companies, GDP, employment, population and the announced 2027 minimum wage, in the app and on the page.',
      pt: 'Empresas, PIB, emprego, população e o salário mínimo de 2027 anunciado, no app e na página.',
    },
    {
      es: 'La dirección /emprendedores ahora lleva a /emprender.',
      en: 'The /emprendedores address now leads to /emprender.',
      pt: 'O endereço /emprendedores agora leva a /emprender.',
    },
  ],
  issues: [411],
  where: {
    view: 'business',
    check: {
      es: 'En Emprendedores, abrí «Uruguay hoy» y elegí un sector.',
      en: 'In Entrepreneurs, open “Uruguay today” and choose a sector.',
      pt: 'Em Empreendedores, abra «Uruguai hoje» e escolha um setor.',
    },
  },
}
