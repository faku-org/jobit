import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Gráficas nuevas',
    en: 'New charts',
    pt: 'Gráficos novos',
  },
  summary: {
    es: 'Las tortas de Mercado y de las métricas del admin usan las gráficas del sistema de diseño: hasta cinco partes, con el total en el centro.',
    en: 'The pie charts in Market and admin metrics now use the design system charts: up to five slices, with the total in the middle.',
    pt: 'Os gráficos de rosca de Mercado e das métricas do admin usam os gráficos do design system: até cinco partes, com o total no centro.',
  },
  notes: [],
  issues: [379],
  where: {
    view: 'market',
    check: {
      es: 'En Mercado, elegí «Torta» en una tarjeta y pasá por la leyenda: el centro muestra la parte y su porcentaje.',
      en: 'In Market, pick “Pie” on a card and hover the legend: the middle shows the slice and its share.',
      pt: 'Em Mercado, escolha «Rosca» num cartão e passe pela legenda: o centro mostra a parte e sua porcentagem.',
    },
  },
}
