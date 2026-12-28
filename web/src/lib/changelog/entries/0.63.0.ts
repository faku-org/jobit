import type { ChangelogEntry } from '../changelog.ts'

/** v0.63.0 · Claves de API con cuota y planes free/paid */
export const entry: ChangelogEntry = {
  version: '0.63.0',
  date: '2026-12-09',
  audience: 'internal',
  title: {
    es: 'Claves de API con cuota propia y planes free/paid',
    en: 'API keys with their own quota and free/paid plans',
    pt: 'Chaves de API com cota própria e planos free/paid',
  },
  summary: {
    es: 'La API pública acepta claves propias para identificar al cliente, con límites por clave y planes free/paid que se gestionan desde administración. Sin clave, todo sigue funcionando por IP.',
    en: 'The public API accepts its own keys to identify the client, with per-key limits and free/paid plans managed from admin. Without a key, everything still works by IP.',
    pt: 'A API pública aceita chaves próprias para identificar o cliente, com limites por chave e planos free/paid gerenciados pela administração. Sem chave, tudo continua funcionando por IP.',
  },
  notes: [
    {
      es: 'Se usa `X-Api-Key` o `Authorization: Bearer`. Una clave inválida o revocada responde 401 y no cae al presupuesto de la IP. Free: 600 lecturas por minuto y 100 por hora; paid: 6000 por minuto y 1000 por hora. Solo se guarda el sha256 de cada clave.',
      en: 'Use `X-Api-Key` or `Authorization: Bearer`. An invalid or revoked key answers 401 and does not fall back to the IP budget. Free: 600 reads per minute and 100 per hour; paid: 6000 per minute and 1000 per hour. Only each key’s sha256 is stored.',
      pt: 'Usa-se `X-Api-Key` ou `Authorization: Bearer`. Uma chave inválida ou revogada responde 401 e não cai no orçamento do IP. Free: 600 leituras por minuto e 100 por hora; paid: 6000 por minuto e 1000 por hora. Só se guarda o sha256 de cada chave.',
    },
    {
      es: 'Interno: rutas `/api/admin/api-keys` (crear, listar y revocar); la clave en claro se muestra una sola vez. El cobro del plan paid sigue pendiente y las claves paid se activan a mano.',
      en: 'Internal: `/api/admin/api-keys` routes (create, list and revoke); the plain key is shown once. Charging for the paid plan is still pending and paid keys are activated by hand.',
      pt: 'Interno: rotas `/api/admin/api-keys` (criar, listar e revogar); a chave em texto claro aparece uma única vez. A cobrança do plano paid continua pendente e as chaves paid são ativadas manualmente.',
    },
  ],
  issues: [9, 180],
  where: {
    view: 'all',
    check: {
      es: 'Creá una clave en `/api/admin/api-keys` y pedí `/api/jobs` con `X-Api-Key`: la respuesta lleva el plan de la clave.',
      en: 'Create a key in `/api/admin/api-keys` and request `/api/jobs` with `X-Api-Key`: the response carries the key plan.',
      pt: 'Crie uma chave em `/api/admin/api-keys` e peça `/api/jobs` com `X-Api-Key`: a resposta traz o plano da chave.',
    },
  },
}
