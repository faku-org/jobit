import type { ChangelogEntry } from '../changelog.ts'

/** Los scrapeos generan sus embeddings en la PC con GPU y los suben; la API completa lo que falte (#329). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'internal',
  title: {
    es: 'La búsqueda semántica vuelve a tener el tablero entero indexado',
    en: 'Semantic search has the whole board indexed again',
    pt: 'A busca semântica volta a ter o tabuleiro inteiro indexado',
  },
  summary: {
    es: 'Al subir un scrapeo, el worker genera en la PC con GPU los embeddings de las ofertas nuevas o cambiadas con su EmbeddingGemma 2 local y los manda junto con `jobs.json`; la API los guarda y completa en segundo plano lo que falte. También sincroniza al arrancar y cada 15 minutos para cubrir el scrapeo que escribe `jobs.json` directo en disco. Los textos se recortan a 1000 caracteres y los lotes bajan a 8 del lado de la API para que el embedder del VPS no rechace descripciones largas.',
    en: 'When a scrape is uploaded, the worker generates embeddings for new or changed offers on the GPU PC with its local EmbeddingGemma 2 and sends them alongside `jobs.json`; the API stores them and fills in anything missing in the background. It also syncs at startup and every 15 minutes to cover the scrape that writes `jobs.json` straight to disk. Texts are clipped to 1000 characters and API-side batches drop to 8 so the VPS embedder does not reject long descriptions.',
    pt: 'Ao enviar uma coleta, o worker gera na PC com GPU os embeddings das ofertas novas ou alteradas com seu EmbeddingGemma 2 local e os envia junto com `jobs.json`; a API os guarda e completa em segundo plano o que faltar. Também sincroniza ao iniciar e a cada 15 minutos para cobrir a coleta que escreve `jobs.json` direto no disco. Os textos são recortados a 1000 caracteres e os lotes da API caem para 8 para que o embedder do VPS não rejeite descrições longas.',
  },
  notes: [
    {
      es: 'Interno: `api/src/ingest.ts` acepta el campo opcional `embeddings` (`api/src/ingest-embeddings.ts`: modelo igual al de la API, `dim: 768`, base64 float32 little-endian, ids del archivo) y lo guarda en `offer_embeddings` por transacción; `api/src/embed-sync.ts` coordina el backfill en segundo plano con una sola corrida por vez y una vuelta extra si llega otro aviso mientras tanto, disparado por la ingesta, al arrancar y cada 15 minutos (sin timers al importar la app en tests). `worker/src/push-embeddings.ts` usa el embedder local (`EMBEDDER_URL`, por defecto `http://127.0.0.1:8891/v1/embeddings`, lote 32), cachea en `worker/output/embeddings-cache.json` por hash del texto y solo manda lo no confirmado; `worker/src/push.ts` adjunta los vectores al mismo JSON y, si el embedder local falla, sube solo `jobs.json`. `vectors.ts` suma `MAX_EMBED_CHARS = 1000` y `clipForEmbedder`, aplicado en `offerText` y en `embedTexts`; `EMBEDDER_BATCH` de la API pasa de 16 a 8. Nginx sube `/api/ingest/jobs` a `client_max_body_size 16m`.',
      en: 'Internal: `api/src/ingest.ts` accepts the optional `embeddings` field (`api/src/ingest-embeddings.ts`: model matching the API, `dim: 768`, little-endian float32 base64, ids from the file) and stores it in `offer_embeddings` per transaction; `api/src/embed-sync.ts` coordinates the background backfill with a single run at a time and one extra pass if another trigger arrives meanwhile, fired by ingest, at startup and every 15 minutes (no timers when importing the app in tests). `worker/src/push-embeddings.ts` uses the local embedder (`EMBEDDER_URL`, default `http://127.0.0.1:8891/v1/embeddings`, batch 32), caches in `worker/output/embeddings-cache.json` by text hash and only sends unconfirmed vectors; `worker/src/push.ts` attaches them to the same JSON and, if the local embedder fails, uploads `jobs.json` alone. `vectors.ts` adds `MAX_EMBED_CHARS = 1000` and `clipForEmbedder`, used in `offerText` and `embedTexts`; API `EMBEDDER_BATCH` goes from 16 to 8. Nginx raises `/api/ingest/jobs` to `client_max_body_size 16m`.',
      pt: 'Interno: `api/src/ingest.ts` aceita o campo opcional `embeddings` (`api/src/ingest-embeddings.ts`: modelo igual ao da API, `dim: 768`, base64 float32 little-endian, ids do arquivo) e guarda em `offer_embeddings` por transação; `api/src/embed-sync.ts` coordena o backfill em segundo plano com uma única execução por vez e uma volta extra se outro aviso chegar enquanto isso, disparado pela ingestão, ao iniciar e a cada 15 minutos (sem timers ao importar o app nos testes). `worker/src/push-embeddings.ts` usa o embedder local (`EMBEDDER_URL`, padrão `http://127.0.0.1:8891/v1/embeddings`, lote 32), faz cache em `worker/output/embeddings-cache.json` por hash do texto e só envia o não confirmado; `worker/src/push.ts` anexa os vetores ao mesmo JSON e, se o embedder local falhar, envia só `jobs.json`. `vectors.ts` soma `MAX_EMBED_CHARS = 1000` e `clipForEmbedder`, aplicado em `offerText` e `embedTexts`; o `EMBEDDER_BATCH` da API passa de 16 para 8. Nginx sobe `/api/ingest/jobs` para `client_max_body_size 16m`.',
    },
  ],
  issues: [329],
  where: {
    view: 'all',
    check: {
      es: 'Corré `bun run scrape:push` en la PC con el EmbeddingGemma 2 local arriba: el log dice cuántos embeddings suben y `GET /api/search?q=diseño de producto` devuelve más de las 7 ofertas que había. Si el embedder local está apagado, sube `jobs.json` igual y los logs de la API muestran `[jobit] embeddings: ...`.',
      en: 'Run `bun run scrape:push` on the PC with the local EmbeddingGemma 2 up: the log shows how many embeddings are uploaded and `GET /api/search?q=diseño de producto` returns more than the 7 offers it used to. If the local embedder is off, `jobs.json` is uploaded anyway and the API logs show `[jobit] embeddings: ...`.',
      pt: 'Execute `bun run scrape:push` na PC com o EmbeddingGemma 2 local ligado: o log mostra quantos embeddings sobem e `GET /api/search?q=diseño de producto` devolve mais do que as 7 ofertas de antes. Se o embedder local estiver desligado, `jobs.json` sobe igual e os logs da API mostram `[jobit] embeddings: ...`.',
    },
  },
}
