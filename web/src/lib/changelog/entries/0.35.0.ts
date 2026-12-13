import type { ChangelogEntry } from '../changelog.ts'

/** v0.35.0 · El roadmap, con lo que viene */
export const entry: ChangelogEntry = {
  version: '0.35.0',
  audience: 'internal',
  date: '2026-12-04',
  title: {
    es: 'El roadmap, con lo que viene',
    en: 'The roadmap, with what is next',
    pt: 'O roadmap, com o que vem',
  },
  summary: {
    es: 'El plan de producto gana cuatro frentes: learning paths de empresa, análisis automático de postulaciones, perfil mejorado con feed y servicios de emprendedores y oficios. También queda escrito de dónde viene la IA.',
    en: 'The product plan gains four fronts: company learning paths, automatic application analysis, an upgraded profile with a feed, and services for entrepreneurs and trades. Where the AI comes from is written down too.',
    pt: 'O plano de produto ganha quatro frentes: learning paths de empresa, análise automática de candidaturas, perfil melhorado com feed e serviços de empreendedores e ofícios. Também fica escrito de onde vem a IA.',
  },
  notes: [
    {
      es: 'Solo documentación: el modelo de ingresos no cambia (quien busca trabajo sigue gratis) y las fases nuevas quedan ordenadas en docs/estado-y-expansion.md.',
      en: 'Documentation only: the revenue model does not change (job seekers stay free) and the new phases are ordered in docs/estado-y-expansion.md.',
      pt: 'Só documentação: o modelo de receita não muda (quem procura trabalho continua grátis) e as fases novas ficam ordenadas em docs/estado-y-expansion.md.',
    },
  ],
  issues: [26, 95, 96],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí el changelog y después docs/roadmap.md en el repo: las secciones 5 a 9 son las nuevas.',
      en: 'Open the changelog and then docs/roadmap.md in the repo: sections 5 to 9 are the new ones.',
      pt: 'Abra o changelog e depois docs/roadmap.md no repositório: as seções 5 a 9 são as novas.',
    },
  },
}
