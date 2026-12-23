import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'La portada de JobIt queda mejor preparada para buscadores',
    en: 'JobIt home page is better prepared for search engines',
    pt: 'A página inicial do JobIt fica melhor preparada para buscadores',
  },
  summary: {
    es: 'Ajustamos el título y la descripción de la portada al largo recomendado y limpiamos el marcado estructurado para que Google lo lea sin errores.',
    en: 'We adjusted the home page title and description to the recommended length and cleaned up the structured data so Google can read it without errors.',
    pt: 'Ajustamos o título e a descrição da página inicial ao comprimento recomendado e limpamos os dados estruturados para que o Google os leia sem erros.',
  },
  notes: [
    {
      es: 'El título pasa a «JobIt Uruguay · Ofertas de trabajo en Uruguay sin cuenta» (56 caracteres), la descripción queda en 120 y el JSON-LD conserva Organization (con logo y WeFaber) y WebSite; se quita SoftwareApplication sin reseñas, que Google marca como error.',
      en: 'The title becomes "JobIt Uruguay · Ofertas de trabajo en Uruguay sin cuenta" (56 characters), the description stays at 120, and the JSON-LD keeps Organization (with logo and WeFaber) and WebSite; SoftwareApplication without reviews is removed because Google flags it as an error.',
      pt: 'O título passa a ser "JobIt Uruguay · Ofertas de trabajo en Uruguay sin cuenta" (56 caracteres), a descrição fica em 120 e o JSON-LD mantém Organization (com logo e WeFaber) e WebSite; o SoftwareApplication sem avaliações é removido porque o Google o marca como erro.',
    },
  ],
  issues: [352],
  where: {
    view: 'all',
    check: {
      es: 'Mirá el HTML de / con curl: el título tiene 56 caracteres, la descripción 120 y el JSON-LD solo tiene Organization y WebSite.',
      en: 'Check the HTML of / with curl: the title has 56 characters, the description 120 and the JSON-LD only has Organization and WebSite.',
      pt: 'Veja o HTML de / com curl: o título tem 56 caracteres, a descrição 120 e o JSON-LD tem apenas Organization e WebSite.',
    },
  },
}
