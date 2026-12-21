import type { ChangelogEntry } from '../changelog.ts'

/** Clave de Treg compartida con cupo diario y gancho premium (#265). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Usá Treg sin clave propia, con cupo diario y opción Premium',
    en: 'Use Treg without your own key, with a daily quota and a Premium option',
    pt: 'Use o Treg sem chave própria, com cota diária e opção Premium',
  },
  summary: {
    es: 'Si tenés cuenta iniciada, Configuración › Fuentes ya puede consultar Treg con la clave de JobIt: 3 búsquedas por día en el plan gratuito y 50 con Premium. Tu clave propia sigue siendo opcional, tiene prioridad y no gasta cupo. El panel muestra cuántas te quedan y avisa si te quedaste sin cupo o te falta iniciar sesión.',
    en: 'With a signed-in account, Settings › Sources can now query Treg using JobIt’s key: 3 searches per day on the free plan and 50 with Premium. Your own key is still optional, takes precedence and does not use the quota. The panel shows how many you have left and tells you if you ran out or need to sign in.',
    pt: 'Com a conta iniciada, Configurações › Fontes já pode consultar o Treg com a chave do JobIt: 3 buscas por dia no plano gratuito e 50 com Premium. Sua chave própria continua opcional, tem prioridade e não gasta cota. O painel mostra quantas restam e avisa se a cota acabou ou se falta entrar na conta.',
  },
  notes: [
    {
      es: 'Interno: La API usa `TREG_DEFAULT_TOKEN` (o `JOBIT_TREG_TOKEN` como alias) y nunca lo expone. Sin clave propia, `POST /api/fuentes/treg` exige cookie `jobit_session`, aplica cupo diario por cuenta en `treg_usage` (`TREG_DEFAULT_DAILY_LIMIT`, default 3; `TREG_PREMIUM_DAILY_LIMIT`, default 50) y devuelve 429 `sin_cupo` al agotarlo. Solo cuentan las búsquedas que el gateway respondió usable; los fallos devuelven el cupo. `GET /api/fuentes/treg/status` informa cupo y plan; el admin otorga o revoca el plan premium en `user_plans` desde `/api/admin/users/:id/plan` y `/api/admin/user-plans` (pestaña Treg del panel).',
      en: 'Internal: The API uses `TREG_DEFAULT_TOKEN` (or `JOBIT_TREG_TOKEN` as an alias) and never exposes it. Without an own key, `POST /api/fuentes/treg` requires the `jobit_session` cookie, applies a per-account daily quota in `treg_usage` (`TREG_DEFAULT_DAILY_LIMIT`, default 3; `TREG_PREMIUM_DAILY_LIMIT`, default 50) and returns 429 `sin_cupo` when exhausted. Only searches the gateway answered usably count; failures refund the quota. `GET /api/fuentes/treg/status` reports quota and plan; the admin grants or revokes the premium plan in `user_plans` from `/api/admin/users/:id/plan` and `/api/admin/user-plans` (Treg tab in the panel).',
      pt: 'Interno: A API usa `TREG_DEFAULT_TOKEN` (ou `JOBIT_TREG_TOKEN` como alias) e nunca o expõe. Sem chave própria, `POST /api/fuentes/treg` exige o cookie `jobit_session`, aplica cota diária por conta em `treg_usage` (`TREG_DEFAULT_DAILY_LIMIT`, padrão 3; `TREG_PREMIUM_DAILY_LIMIT`, padrão 50) e devolve 429 `sin_cupo` ao esgotá-la. Só contam as buscas que o gateway respondeu de forma utilizável; as falhas devolvem a cota. `GET /api/fuentes/treg/status` informa cota e plano; o admin concede ou revoga o plano premium em `user_plans` por `/api/admin/users/:id/plan` e `/api/admin/user-plans` (aba Treg do painel).',
    },
  ],
  issues: [265],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración › Fuentes con la sesión iniciada y sin clave propia: activá Treg, mirá el cupo restante y probá una búsqueda.',
      en: 'Open Settings › Sources signed in and without your own key: enable Treg, check the remaining quota and try a search.',
      pt: 'Abra Configurações › Fontes com a conta iniciada e sem chave própria: ative o Treg, veja a cota restante e faça uma busca.',
    },
  },
}
