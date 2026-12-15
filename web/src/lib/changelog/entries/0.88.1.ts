import type { ChangelogEntry } from '../changelog.ts'

/** v0.88.1 · Feedback con límite propio, sin duplicados abiertos y agrupado en admin */
export const entry: ChangelogEntry = {
  version: '0.88.1',
  audience: 'internal',
  date: '2026-12-15',
  title: {
    es: 'Feedback: límite propio, deduplicación y agrupación en el panel',
    en: 'Feedback: dedicated limit, deduplication and dashboard grouping',
    pt: 'Feedback: limite próprio, deduplicação e agrupamento no painel',
  },
  summary: {
    es: 'El envío de feedback tiene su propio límite de 5 por hora por cliente, un reporte abierto con el mismo mensaje y página no se duplica y la pestaña Feedback de /admin agrupa los reportes repetidos en una tarjeta con su conteo.',
    en: 'Feedback submissions have their own limit of 5 per hour per client, an open report with the same message and page is not duplicated, and the Feedback tab in /admin groups repeated reports into one card with a count.',
    pt: 'O envio de feedback tem seu próprio limite de 5 por hora por cliente, um relato aberto com a mesma mensagem e página não é duplicado, e a aba Feedback do /admin agrupa os relatos repetidos em um cartão com a contagem.',
  },
  notes: [
    {
      es: 'Interno: `POST /api/feedback` usa el balde `fb` con `FEEDBACK_LIMIT` (5/hora, separado de `WRITE_LIMIT`); `openDuplicate()` devuelve el reporte abierto con el mismo `message` y `url` (`200`, `duplicate: true`). El panel agrupa por mensaje y página normalizados (`feedbackGroups.ts`), muestra «N veces» y resuelve o reabre todo el grupo.',
      en: 'Internal: `POST /api/feedback` uses the `fb` bucket with `FEEDBACK_LIMIT` (5/hour, separate from `WRITE_LIMIT`); `openDuplicate()` returns the open report with the same `message` and `url` (`200`, `duplicate: true`). The dashboard groups by normalized message and page (`feedbackGroups.ts`), shows “N times” and resolves or reopens the whole group.',
      pt: 'Interno: `POST /api/feedback` usa o balde `fb` com `FEEDBACK_LIMIT` (5/hora, separado de `WRITE_LIMIT`); `openDuplicate()` devolve o relato aberto com o mesmo `message` e `url` (`200`, `duplicate: true`). O painel agrupa por mensagem e página normalizadas (`feedbackGroups.ts`), mostra “N vezes” e resolve ou reabre todo o grupo.',
    },
  ],
  issues: [238],
  where: {
    view: 'changelog',
    check: {
      es: 'En /admin → Feedback, los reportes iguales aparecen en una sola tarjeta con «N veces» y el detalle desplegable; marcar resuelto afecta a todo el grupo.',
      en: 'In /admin → Feedback, identical reports appear in a single card with “N times” and an expandable detail; marking resolved affects the whole group.',
      pt: 'Em /admin → Feedback, os relatos iguais aparecem em um único cartão com “N vezes” e o detalhe expansível; marcar resolvido afeta todo o grupo.',
    },
  },
}
