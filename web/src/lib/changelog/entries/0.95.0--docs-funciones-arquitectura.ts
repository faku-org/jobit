import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.95.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Documentación al día',
    en: 'Documentation brought up to date',
    pt: 'Documentação em dia',
  },
  summary: {
    es: 'El README muestra lo que JobIt hace hoy, hay una guía con todas las funciones y la arquitectura cuenta cómo llegan las ofertas y qué guarda el servidor.',
    en: 'The README shows what JobIt does today, there is a guide to every feature, and the architecture document covers how listings arrive and what the server stores.',
    pt: 'O README mostra o que o JobIt faz hoje, há um guia com todas as funções e a arquitetura explica como as vagas chegam e o que o servidor guarda.',
  },
  notes: [
    {
      es: 'Nuevo `docs/funciones.md`, agrupado por quién usa cada función, con lo que depende de una clave o está apagado.',
      en: 'New `docs/funciones.md`, grouped by who uses each feature, with what depends on a key or is turned off.',
      pt: 'Novo `docs/funciones.md`, agrupado por quem usa cada função, com o que depende de uma chave ou está desligado.',
    },
    {
      es: '`Architecture.md` suma la ingesta, la búsqueda, el MCP, las tareas programadas y los servicios externos. El índice de `docs/` ya no deja documentos afuera.',
      en: '`Architecture.md` adds ingestion, search, the MCP server, scheduled jobs and external services. The `docs/` index no longer leaves documents out.',
      pt: '`Architecture.md` soma a ingestão, a busca, o MCP, as tarefas agendadas e os serviços externos. O índice de `docs/` não deixa mais documentos de fora.',
    },
  ],
  issues: [439],
  where: {
    view: 'all',
    check: {
      es: 'Abrir el README del repositorio y seguir el enlace a la lista de funciones.',
      en: 'Open the repository README and follow the link to the feature list.',
      pt: 'Abrir o README do repositório e seguir o link para a lista de funções.',
    },
  },
}
