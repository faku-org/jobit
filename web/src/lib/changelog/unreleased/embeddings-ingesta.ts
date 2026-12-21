import type { ChangelogFragment } from '../changelog.ts'

/** Los scrapeos generan sus embeddings solos y el índice semántico queda al día (#329). */
export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'La búsqueda semántica vuelve a tener el tablero entero indexado',
    en: 'Semantic search has the whole board indexed again',
    pt: 'A busca semântica volta a ter o tabuleiro inteiro indexado',
  },
  summary: {
    es: 'Al subir un scrapeo la API genera y guarda los embeddings que falten, y también los sincroniza al arrancar y cada 15 minutos para cubrir el scrapeo programado que escribe `jobs.json` directo en disco. Los textos se recortan a 1000 caracteres y los lotes bajan a 8 para que el embedder no rechace descripciones largas.',
    en: 'When a scrape is uploaded the API generates and stores any missing embeddings, and also syncs them at startup and every 15 minutes to cover the scheduled scrape that writes `jobs.json` straight to disk. Texts are clipped to 1000 characters and batches drop to 8 so the embedder does not reject long descriptions.',
    pt: 'Ao enviar uma coleta a API gera e guarda os embeddings que faltam, e também os sincroniza ao iniciar e a cada 15 minutos para cobrir a coleta programada que escreve `jobs.json` direto no disco. Os textos são recortados a 1000 caracteres e os lotes caem para 8 para que o embedder não rejeite descrições longas.',
  },
  notes: [
    {
      es: 'Interno: `api/src/embed-sync.ts` coordina el backfill en segundo plano con una sola corrida por vez y una vuelta extra si llega otro aviso mientras tanto; `ingest.ts` lo dispara al aceptar el JSON y `index.ts` lo corre al arrancar y cada 15 minutos (sin timers al importar la app en tests). `vectors.ts` suma `MAX_EMBED_CHARS = 1000` y `clipForEmbedder`, aplicado en `offerText` y en `embedTexts`; `EMBEDDER_BATCH` por defecto pasa de 16 a 8.',
      en: 'Internal: `api/src/embed-sync.ts` coordinates the background backfill with a single run at a time and one extra pass if another trigger arrives meanwhile; `ingest.ts` triggers it when it accepts the JSON and `index.ts` runs it at startup and every 15 minutes (no timers when importing the app in tests). `vectors.ts` adds `MAX_EMBED_CHARS = 1000` and `clipForEmbedder`, used in `offerText` and `embedTexts`; default `EMBEDDER_BATCH` goes from 16 to 8.',
      pt: 'Interno: `api/src/embed-sync.ts` coordena o backfill em segundo plano com uma única execução por vez e uma volta extra se outro aviso chegar enquanto isso; `ingest.ts` o dispara ao aceitar o JSON e `index.ts` o executa ao iniciar e a cada 15 minutos (sem timers ao importar o app nos testes). `vectors.ts` soma `MAX_EMBED_CHARS = 1000` e `clipForEmbedder`, aplicado em `offerText` e `embedTexts`; o `EMBEDDER_BATCH` padrão passa de 16 para 8.',
    },
  ],
  issues: [329],
  where: {
    view: 'all',
    check: {
      es: 'Subí un scrapeo con `bun run scrape:push` o esperá el siguiente del timer; en los logs de la API aparece `[jobit] embeddings: ...` y `GET /api/search?q=diseño de producto` devuelve más de las 7 ofertas que había.',
      en: 'Upload a scrape with `bun run scrape:push` or wait for the next timer run; the API logs show `[jobit] embeddings: ...` and `GET /api/search?q=diseño de producto` returns more than the 7 offers it used to.',
      pt: 'Envie uma coleta com `bun run scrape:push` ou espere a próxima execução do timer; os logs da API mostram `[jobit] embeddings: ...` e `GET /api/search?q=diseño de producto` devolve mais do que as 7 ofertas de antes.',
    },
  },
}
