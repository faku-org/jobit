import type { ChangelogEntry } from '../changelog.ts'

/** v0.69.0 · Mercado: rubro en un desplegable, sueldo mediano rotulado y carga con forma de gráfico */
export const entry: ChangelogEntry = {
  version: '0.69.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Mercado: el rubro se elige en un desplegable',
    en: 'Market: pick a sector from a dropdown',
    pt: 'Mercado: o setor se escolhe num menu suspenso',
  },
  summary: {
    es: 'La sección Mercado ya no muestra todos los rubros como botones antes de cargar: ahora se eligen en un solo desplegable, como en los filtros del tablero. El monto que acompaña a la cantidad de ofertas en cada gráfico ahora dice que es el sueldo mediano, la carga muestra cifras y barras en vez de tarjetas de ofertas, y el pie ya no duplica el punto después de la hora.',
    en: 'The Market section no longer shows every sector as a button before loading: sectors are now chosen from a single dropdown, like the board filters. The amount shown next to the offer count in each chart is now labelled as the median salary, loading shows figures and bars instead of job cards, and the footer no longer doubles the period after the time.',
    pt: 'A seção Mercado não mostra mais todos os setores como botões antes de carregar: agora são escolhidos num único menu suspenso, como nos filtros do painel. O valor que acompanha a quantidade de vagas em cada gráfico agora diz que é o salário mediano, o carregamento mostra números e barras em vez de cartões de vagas, e o rodapé não duplica mais o ponto depois da hora.',
  },
  notes: [
    {
      es: 'Interno: el selector reutiliza el `Select` de la barra de filtros; el rótulo del sueldo mediano va por el diccionario (`market.salary.median`) en es, en y pt, y el punto final del pie lo garantiza `withFinalPeriod` en `lib/format.ts`, con su prueba.',
      en: 'Internal: the picker reuses the filter bar\u2019s `Select`; the median-salary label goes through the dictionary (`market.salary.median`) in es, en and pt, and the footer\u2019s final period is guaranteed by `withFinalPeriod` in `lib/format.ts`, with its test.',
      pt: 'Interno: o seletor reutiliza o `Select` da barra de filtros; o rótulo do salário mediano passa pelo dicionário (`market.salary.median`) em es, en e pt, e o ponto final do rodapé é garantido por `withFinalPeriod` em `lib/format.ts`, com seu teste.',
    },
  ],
  issues: [7, 186],
  where: {
    view: 'market',
    check: {
      es: 'En Mercado, arriba de todo hay un solo desplegable de rubro en vez de una fila de botones. En el Resumen, cada monto junto a la cantidad de ofertas dice "Sueldo mediano", y al pie la fecha termina en un solo punto.',
      en: 'In Market, at the top there is a single sector dropdown instead of a row of buttons. In the Summary, each amount next to the offer count says “Median salary”, and the footer date ends in a single period.',
      pt: 'Em Mercado, no topo há um único menu suspenso de setor em vez de uma fileira de botões. No Resumo, cada valor junto à quantidade de vagas diz “Salário mediano”, e a data do rodapé termina com um único ponto.',
    },
  },
}
