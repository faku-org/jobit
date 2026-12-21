import type { ChangelogEntry } from '../changelog.ts'
/** La prueba de requisitos sugeridos ya no llama al embedder real si está levantado. */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'internal',
  title: {
    es: 'Prueba de sugerencia de requisitos aislada del embedder del host',
    en: 'Suggested-requirements test isolated from the host embedder',
    pt: 'Teste de sugestão de requisitos isolado do embedder do host',
  },
  summary: {
    es: 'La prueba de `suggestRequirements` apunta a un embedder caído en vez de al default de `127.0.0.1:8891`, así no se cuelga si algo escucha en ese puerto.',
    en: 'The `suggestRequirements` test points at a dead embedder instead of the `127.0.0.1:8891` default, so it does not hang when something listens on that port.',
    pt: 'O teste de `suggestRequirements` aponta para um embedder caído em vez do padrão `127.0.0.1:8891`, então não trava se algo escuta nessa porta.',
  },
  notes: [
    {
      es: 'Interno: en el runner de CI el embedder real responde en el puerto default y la llamada superaba el timeout de 5 s de `bun test`. El `beforeEach` ahora fija `EMBEDDER_URL` a un puerto que se abrió y cerró, y limpia `EMBEDDER_BATCH`, `EMBEDDER_MODEL` y `EMBEDDER_TIMEOUT_MS`.',
      en: 'Internal: on the CI runner the real embedder answers on the default port and the call exceeded `bun test`’s 5 s timeout. `beforeEach` now sets `EMBEDDER_URL` to a port that was opened and closed, and clears `EMBEDDER_BATCH`, `EMBEDDER_MODEL` and `EMBEDDER_TIMEOUT_MS`.',
      pt: 'Interno: no runner de CI o embedder real responde na porta padrão e a chamada passava do timeout de 5 s do `bun test`. O `beforeEach` agora fixa `EMBEDDER_URL` numa porta que foi aberta e fechada, e limpa `EMBEDDER_BATCH`, `EMBEDDER_MODEL` e `EMBEDDER_TIMEOUT_MS`.',
    },
  ],
  issues: [337],
  where: {
    view: 'changelog',
    check: {
      es: 'En `api/`, corré `bun test src/ai/drafts.test.ts` y mirá que «requisitos» pasa aunque el embedder esté levantado.',
      en: 'In `api/`, run `bun test src/ai/drafts.test.ts` and check that “requisitos” passes even with the embedder running.',
      pt: 'Em `api/`, rode `bun test src/ai/drafts.test.ts` e veja que «requisitos» passa mesmo com o embedder rodando.',
    },
  },
}
