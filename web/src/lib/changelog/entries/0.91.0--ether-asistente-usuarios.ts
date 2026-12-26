import type { ChangelogEntry } from '../changelog.ts'

/** Mitad servidor de Ether como asistente para cuentas con plan premium (#270). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Ether empieza a estar disponible como asistente para cuentas premium',
    en: 'Ether starts becoming available as an assistant for premium accounts',
    pt: 'O Ether começa a ficar disponível como assistente para contas premium',
  },
  summary: {
    es: 'La API ya tiene las rutas del asistente Ether para cuentas con plan premium: estado del cupo diario y preguntas sobre búsqueda laboral, CV, entrevistas y cómo usar JobIt. Las respuestas son efímeras: la API no guarda lo que escribís ni lo que contesta. La interfaz de la paleta Ctrl+K llega en un cambio aparte.',
    en: 'The API now has the Ether assistant routes for premium-plan accounts: daily quota status and questions about job searching, CVs, interviews and how to use JobIt. Answers are ephemeral: the API stores neither what you write nor its reply. The Ctrl+K palette interface arrives in a separate change.',
    pt: 'A API já tem as rotas do assistente Ether para contas com plano premium: status da cota diária e perguntas sobre busca de emprego, currículo, entrevistas e como usar o JobIt. As respostas são efêmeras: a API não guarda o que você escreve nem o que responde. A interface da paleta Ctrl+K chega em outra mudança.',
  },
  notes: [
    {
      es: 'Interno: `GET /api/ether/status` devuelve `{ signedIn, premium, available, dailyLimit, used, remaining }`. `POST /api/ether/ask` (`{ message }`, 1 a 1000 letras) exige sesión `jobit_session` y plan vigente (`user-plan.ts`); orden: 503 sin proveedor, 401 sin sesión, 403 `sin_plan_premium`, 422 por mensaje inválido, 429 al agotar `AI_DAILY_ETHER` (default 20 por cuenta, en memoria con `take()`). Usa `platformTextProvider()` (clave de plataforma, sin BYOK) y `describeFailure`. No persiste mensaje ni respuesta. Ver `docs/ether.md`.',
      en: 'Internal: `GET /api/ether/status` returns `{ signedIn, premium, available, dailyLimit, used, remaining }`. `POST /api/ether/ask` (`{ message }`, 1 to 1000 chars) requires the `jobit_session` cookie and an active plan (`user-plan.ts`); gate order: 503 without provider, 401 without session, 403 `sin_plan_premium`, 422 for invalid message, 429 when `AI_DAILY_ETHER` is exhausted (default 20 per account, in memory via `take()`). It uses `platformTextProvider()` (platform key, no BYOK) and `describeFailure`. Neither message nor answer is persisted. See `docs/ether.md`.',
      pt: 'Interno: `GET /api/ether/status` devolve `{ signedIn, premium, available, dailyLimit, used, remaining }`. `POST /api/ether/ask` (`{ message }`, 1 a 1000 caracteres) exige o cookie `jobit_session` e plano vigente (`user-plan.ts`); ordem: 503 sem provedor, 401 sem sessão, 403 `sin_plan_premium`, 422 por mensagem inválida, 429 ao esgotar `AI_DAILY_ETHER` (padrão 20 por conta, em memória com `take()`). Usa `platformTextProvider()` (chave de plataforma, sem BYOK) e `describeFailure`. Não persiste mensagem nem resposta. Ver `docs/ether.md`.',
    },
  ],
  issues: [270],
  where: {
    view: 'changelog',
    check: {
      es: 'Mirá la entrada en Novedades; la interfaz de Ether llega con la paleta Ctrl+K.',
      en: 'Check the entry in What’s new; the Ether interface arrives with the Ctrl+K palette.',
      pt: 'Veja a entrada em Novidades; a interface do Ether chega com a paleta Ctrl+K.',
    },
  },
}
