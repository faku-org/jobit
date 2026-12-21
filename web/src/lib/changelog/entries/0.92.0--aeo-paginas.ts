import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.92.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'JobIt ahora se entiende mejor: qué es, precios, preguntas y comparativas',
    en: 'JobIt is now clearer: what it is, pricing, questions and comparisons',
    pt: 'O JobIt agora se entende melhor: o que é, preços, perguntas e comparativas',
  },
  summary: {
    es: 'La portada explica a JobIt Uruguay en el HTML aunque no se ejecute JavaScript, y se suman páginas para preguntas frecuentes: qué es JobIt, precios, trabajo sin experiencia, primer empleo, estudiantes, part time, llamados públicos y comparativas con otros portales.',
    en: 'The home page explains JobIt Uruguay in HTML even without JavaScript, and new pages answer common questions: what JobIt is, pricing, first jobs without experience, students, part-time work, public calls and comparisons with other job boards.',
    pt: 'A página inicial explica o JobIt Uruguai no HTML mesmo sem JavaScript, e novas páginas respondem perguntas comuns: o que é o JobIt, preços, trabalho sem experiência, primeiro emprego, estudantes, meio horário, chamadas públicas e comparativas com outros portais.',
  },
  notes: [
    {
      es: 'Se agregan /que-es-jobit, /precios (con /pricing redirigiendo), /trabajo-sin-experiencia, /primer-empleo, /trabajo-para-estudiantes, /trabajo-part-time, /llamados-publicos, /comparativas y sus tres comparativas, con FAQPage e ItemList. La home incluye contenido inicial visible sin JS, Organization con alternateName «JobIt Uruguay» y llms.txt desambigua contra otros JobIt.',
      en: 'Adds /que-es-jobit, /precios (with /pricing redirecting), /trabajo-sin-experiencia, /primer-empleo, /trabajo-para-estudiantes, /trabajo-part-time, /llamados-publicos, /comparativas and its three comparisons, with FAQPage and ItemList. The home page includes initial content visible without JS, an Organization schema with alternateName "JobIt Uruguay", and llms.txt disambiguates from other JobIt products.',
      pt: 'Adiciona /que-es-jobit, /precios (com /pricing redirecionando), /trabajo-sin-experiencia, /primer-empleo, /trabajo-para-estudiantes, /trabajo-part-time, /llamados-publicos, /comparativas e suas três comparativas, com FAQPage e ItemList. A página inicial inclui conteúdo inicial visível sem JS, Organization com alternateName "JobIt Uruguai" e o llms.txt desambigua de outros JobIt.',
    },
  ],
  issues: [345, 346, 341, 343, 340, 344, 342, 339],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /que-es-jobit, /precios y /comparativas desde el pie de la página, o mirá el HTML de / con curl: ahora tiene texto de JobIt Uruguay sin ejecutar JavaScript.',
      en: 'Open /que-es-jobit, /precios and /comparativas from the footer, or curl /: its raw HTML now has JobIt Uruguay text without running JavaScript.',
      pt: 'Abra /que-es-jobit, /precios e /comparativas pelo rodapé, ou veja o HTML de / com curl: agora tem texto do JobIt Uruguai sem executar JavaScript.',
    },
  },
}
