import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'Guías de entrevista para repositor, encargado y mantenimiento',
    en: 'Interview guides for shelf stocker, supervisor and maintenance',
    pt: 'Guias de entrevista para repositor, encarregado e manutenção',
  },
  summary: {
    es: 'Tres puestos con muchas ofertas ya tienen su guía: cinco preguntas que suelen hacerse, con una respuesta sugerida, y las ofertas del puesto.',
    en: 'Three roles with many openings now have a guide: five common questions, each with a suggested answer, plus the open jobs for the role.',
    pt: 'Três cargos com muitas vagas já têm seu guia: cinco perguntas comuns, com uma resposta sugerida, e as vagas do cargo.',
  },
  notes: [
    {
      es: 'Tres bloques nuevos en `worker/src/content/role-guides.ts`. La ruta, el sitemap y el enlace desde la ficha salen del contenido.',
      en: 'Three new blocks in `worker/src/content/role-guides.ts`. The route, the sitemap and the link from the job page come from the content.',
      pt: 'Três blocos novos em `worker/src/content/role-guides.ts`. A rota, o sitemap e o link na página da vaga saem do conteúdo.',
    },
  ],
  issues: [372],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta de repositor: en «Para prepararte» está «Ver la guía de entrevista para este puesto».',
      en: 'Open a shelf stocker job: "See the interview guide for this role" shows in the prep panel.',
      pt: 'Abra uma vaga de repositor: «Ver o guia de entrevista para este cargo» aparece no painel de preparação.',
    },
  },
}
