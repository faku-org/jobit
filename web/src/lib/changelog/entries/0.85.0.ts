import type { ChangelogEntry } from '../changelog.ts'

/** v0.85.0 · Panel de métricas en /admin y resumen para inversores */
export const entry: ChangelogEntry = {
  version: '0.85.0',
  audience: 'internal',
  date: '2026-12-13',
  title: {
    es: 'Panel de métricas en /admin: oferta, empresas, demanda y salud en un solo corte',
    en: 'Metrics panel in /admin: offers, companies, demand and health in one cut',
    pt: 'Painel de métricas em /admin: vagas, empresas, demanda e saúde em um só corte',
  },
  summary: {
    es: 'La pestaña Métricas de /admin suma las fuentes que ya existían (tablero, contadores por oferta y los dos registros anónimos por día) en oferta, empresas, demanda y salud, con selector 7/30/90/todo, crecimiento semanal y mensual, CSV descargable y resumen imprimible de una página. Sin medición nueva: las cifras de uso siguen siendo eventos por día, sin usuarios únicos.',
    en: 'The Metrics tab in /admin combines the sources that already existed (the board, per-offer counters and the two anonymous per-day logs) into offers, companies, demand and health, with a 7/30/90/all range selector, week- and month-over-month growth, a downloadable CSV and a one-page printable summary. No new tracking: usage figures remain events per day, with no unique users.',
    pt: 'A aba Métricas em /admin combina as fontes que já existiam (o quadro, contadores por vaga e os dois registros anônimos por dia) em vagas, empresas, demanda e saúde, com seletor 7/30/90/tudo, crescimento semanal e mensal, CSV para baixar e resumo imprimível de uma página. Nenhuma medição nova: os números de uso continuam sendo eventos por dia, sem usuários únicos.',
  },
  notes: [
    {
      es: 'Interno: `GET /api/admin/metrics` (+ `metrics.csv`) detrás de Cloudflare Access y de la sesión del admin, con la agregación cacheada 60 s. Cada número está definido en `docs/metricas-admin.md`, con sus caveats: el sueldo mediano es el del punto medio del rango publicado, el uptime es el del proceso actual y el éxito por fuente es la foto del tablero vigente. La mediana y el crecimiento sin período anterior salen `null`, nunca un porcentaje inventado. No hay endpoints públicos nuevos y el export no incluye correos ni datos de empresas (#186).',
      en: 'Internal: `GET /api/admin/metrics` (+ `metrics.csv`) behind Cloudflare Access and the admin session, with aggregation cached for 60 s. Every figure is defined in `docs/metricas-admin.md` with its caveats: the median salary is the midpoint of the published range, uptime is the current process’s, and per-source success is a snapshot of the current board. The median and growth with no previous period come out `null`, never an invented percentage. No new public endpoints, and the export includes no emails or company data (#186).',
      pt: 'Interno: `GET /api/admin/metrics` (+ `metrics.csv`) atrás do Cloudflare Access e da sessão do admin, com a agregação em cache por 60 s. Cada número está definido em `docs/metricas-admin.md`, com suas ressalvas: o salário mediano é o do ponto médio da faixa publicada, o uptime é o do processo atual e o sucesso por fonte é a foto do quadro vigente. A mediana e o crescimento sem período anterior saem `null`, nunca uma porcentagem inventada. Nenhum endpoint público novo, e a exportação não inclui e-mails nem dados de empresas (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En /admin, la pestaña Métricas carga el corte del rango elegido; el CSV baja como archivo y «Resumen imprimible» deja una sola hoja al imprimir.',
      en: 'In /admin, the Metrics tab loads the chosen range cut; the CSV downloads as a file and “Printable summary” leaves a single sheet when printing.',
      pt: 'Em /admin, a aba Métricas carrega o corte do intervalo escolhido; o CSV baixa como arquivo e “Resumo imprimível” deixa uma única folha ao imprimir.',
    },
  },
}
