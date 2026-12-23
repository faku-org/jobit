import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'internal',
  title: {
    es: 'Mercado y economía unitaria en las métricas del admin',
    en: 'Market size and unit economics in admin metrics',
    pt: 'Mercado e economia unitária nas métricas do admin',
  },
  summary: {
    es: 'Métricas se divide en secciones y suma TAM, SAM, SOM, LTV y CAC en vivo (dato real cuando hay pagos, supuesto si no), qué mejorar y un glosario.',
    en: 'Metrics is split into sections and adds TAM, SAM, SOM, live LTV and CAC (real data once there are payments, assumptions until then), what to improve and a glossary.',
    pt: 'Métricas passa a ter seções e ganha TAM, SAM, SOM, LTV e CAC ao vivo (dado real quando há pagamentos, premissa até lá), o que melhorar e um glossário.',
  },
  notes: [],
  issues: [374],
  where: {
    view: 'all',
    check: {
      es: 'En /admin, Métricas → Mercado: cambiá el precio y mirá que diga Guardado y cambie el TAM.',
      en: 'In /admin, Metrics → Market: change the price and check it says Saved and the TAM changes.',
      pt: 'Em /admin, Métricas → Mercado: mude o preço e veja Salvo e o TAM mudar.',
    },
  },
}
