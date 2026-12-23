import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Ya no se muestran avisos vencidos',
    en: 'Closed offers are no longer listed',
    pt: 'Vagas encerradas não aparecem mais',
  },
  summary: {
    es: 'Una oferta con fecha de cierre pasada sale del tablero al día siguiente, sin esperar a la próxima actualización.',
    en: 'An offer past its closing date leaves the board the next day, without waiting for the next refresh.',
    pt: 'Uma vaga com data de encerramento passada sai do quadro no dia seguinte, sem esperar a próxima atualização.',
  },
  notes: [
    {
      es: 'Interno: la ficha de avisos anónimos (/empresas/importante-empresa) queda con noindex y fuera del sitemap.',
      en: 'Internal: the page for anonymous offers (/empresas/importante-empresa) is noindex and left out of the sitemap.',
      pt: 'Interno: a página de vagas anônimas (/empresas/importante-empresa) fica com noindex e fora do sitemap.',
    },
  ],
  issues: [372],
  where: {
    view: 'all',
    check: {
      es: 'Buscá una oferta cuya fecha de cierre ya pasó: no aparece.',
      en: 'Look for an offer whose closing date has passed: it is not listed.',
      pt: 'Procure uma vaga com data de encerramento passada: ela não aparece.',
    },
  },
}
