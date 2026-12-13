import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.3 · Dev: un Ctrl+C detiene todo y la consola no grita */
export const entry: ChangelogEntry = {
  version: '0.64.3',
  audience: 'internal',
  date: '2026-12-12',
  title: {
    es: 'En desarrollo, un Ctrl+C detiene todo',
    en: 'In development, one Ctrl+C stops everything',
    pt: 'Em desenvolvimento, um Ctrl+C detém tudo',
  },
  summary: {
    es: 'El comando de desarrollo ya no deja procesos huérfanos con el puerto tomado: un solo Ctrl+C para la API y la web, y la salida queda en las URLs y los errores.',
    en: 'The dev command no longer leaves orphan processes holding the port: a single Ctrl+C stops the API and the web, and the output is just the URLs and errors.',
    pt: 'O comando de desenvolvimento não deixa mais processos órfãos com a porta ocupada: um único Ctrl+C para a API e a web, e a saída fica só nos URLs e nos erros.',
  },
  notes: [
    {
      es: 'Interno: `bun run dev` corre ahora con `scripts/dev.ts`, que spawnea la API y la web, mata el árbol completo ante SIGINT/SIGTERM y baja el detalle a `LOG_LEVEL=warn` (con `LOG_LEVEL=info` vuelve todo).',
      en: 'Internal: `bun run dev` now runs through `scripts/dev.ts`, which spawns the API and the web, kills the whole process tree on SIGINT/SIGTERM, and lowers detail to `LOG_LEVEL=warn` (`LOG_LEVEL=info` brings it all back).',
      pt: 'Interno: `bun run dev` roda agora com `scripts/dev.ts`, que sobe a API e a web, mata toda a árvore de processos em SIGINT/SIGTERM e baixa o detalhe para `LOG_LEVEL=warn` (com `LOG_LEVEL=info` volta tudo).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Con `bun run dev` corriendo, Ctrl+C detiene la API y la web y los puertos 3000 y 5173 quedan libres.',
      en: 'With `bun run dev` running, Ctrl+C stops the API and the web and ports 3000 and 5173 are free.',
      pt: 'Com `bun run dev` rodando, Ctrl+C detém a API e a web e as portas 3000 e 5173 ficam livres.',
    },
  },
}
