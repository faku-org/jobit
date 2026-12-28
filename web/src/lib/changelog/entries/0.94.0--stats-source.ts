import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Fuente de estadísticas para mcp.wefaber.net',
    en: 'Stats source for mcp.wefaber.net',
    pt: 'Fonte de estatísticas para mcp.wefaber.net',
  },
  summary: {
    es: 'Una ruta con token propio que da cuentas creadas y feedback por día, más las versiones publicadas, para comparar una versión con otra desde el MCP de WeFaber.',
    en: 'A route with its own token that returns accounts created and feedback per day, plus the published versions, so the WeFaber MCP can compare one version with another.',
    pt: 'Uma rota com token próprio que devolve contas criadas e feedback por dia, mais as versões publicadas, para comparar uma versão com outra pelo MCP da WeFaber.',
  },
  notes: [
    {
      es: '`GET /api/stats-source?from&to` (`api/src/stats-source.ts`): solo totales, sin correos, nombres ni mensajes. Cuentas = `users` + `company_accounts` por día de alta; feedback abierto = `open` o `in_progress`; versiones = entradas públicas de `changelog/entries`, con la fecha más temprana de cada versión. Token en `STATS_SOURCE_TOKEN_FILE`; sin él, 404. Queda fuera de la clave de API, como la ingesta.',
      en: '`GET /api/stats-source?from&to` (`api/src/stats-source.ts`): totals only, no emails, names or messages. Accounts = `users` + `company_accounts` by creation day; open feedback = `open` or `in_progress`; versions = public entries in `changelog/entries`, with each version’s earliest date. Token in `STATS_SOURCE_TOKEN_FILE`; without it, 404. Excluded from API keys, like ingestion.',
      pt: '`GET /api/stats-source?from&to` (`api/src/stats-source.ts`): só totais, sem e-mails, nomes ou mensagens. Contas = `users` + `company_accounts` por dia de criação; feedback aberto = `open` ou `in_progress`; versões = entradas públicas de `changelog/entries`, com a data mais antiga de cada versão. Token em `STATS_SOURCE_TOKEN_FILE`; sem ele, 404. Fica fora das chaves de API, como a ingestão.',
    },
  ],
  issues: [401],
  where: {
    view: 'changelog',
    check: {
      es: 'Con el token configurado, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` devuelve los totales; sin token, 401.',
      en: 'With the token set, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` returns the totals; without it, 401.',
      pt: 'Com o token configurado, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` devolve os totais; sem ele, 401.',
    },
  },
}
