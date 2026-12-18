import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Clave propia de IA en el navegador, asistente sin consumir la de JobIt y respuestas reutilizables */
export const entry: ChangelogEntry = {
  version: '0.94.0',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'Usá tu propia clave de IA para preguntarle a las ofertas',
    en: 'Use your own AI key to ask questions about offers',
    pt: 'Use sua própria chave de IA para perguntar às vagas',
  },
  summary: {
    es: 'En Configuración › Claves de IA podés guardar tu clave de Anthropic (texto) y de ElevenLabs (voz) en este navegador, sin cuenta y sin que JobIt la guarde. El asistente de preguntas de una oferta la usa en esa llamada en vez de la de JobIt, y las preguntas generales repetidas se responden más rápido sin volver a llamar al modelo.',
    en: 'In Settings › AI keys you can save your Anthropic (text) and ElevenLabs (voice) keys in this browser, without an account and without JobIt storing them. The offer question assistant uses it for that call instead of JobIt’s, and repeated general questions are answered faster without calling the model again.',
    pt: 'Em Configurações › Chaves de IA você pode guardar sua chave da Anthropic (texto) e da ElevenLabs (voz) neste navegador, sem conta e sem que o JobIt a guarde. O assistente de perguntas de uma vaga usa essa chave naquela chamada em vez da do JobIt, e perguntas gerais repetidas são respondidas mais rápido sem chamar o modelo de novo.',
  },
  notes: [
    {
      es: 'Interno: La clave queda solo en `localStorage` (`jobit.byok.v1`), se guarda sola con estado visible y no se sincroniza. Viaja en el header `x-ai-key` del pedido de la FAQ; la API no la guarda, no la loguea y no la repite en errores. Con clave propia la FAQ no exige plan ni tope diario de la empresa (el tope por IP sigue); `GET /api/ai/offers/:id/faq` suma `own` con proveedor y modelo. Para respuestas reutilizables, el servidor agrupa pedidos idénticos en vuelo y cachea la FAQ por hash de pregunta normalizada y fuentes solo si la pregunta no parece traer datos personales; en el navegador se agrupan y cachean los datos públicos de la oferta.',
      en: 'Internal: The key stays only in `localStorage` (`jobit.byok.v1`), autosaves with a visible state and is not synced. It travels in the FAQ request’s `x-ai-key` header; the API does not store it, log it or repeat it in errors. With an own key the FAQ does not require the company’s plan or daily quota (the IP limit stays); `GET /api/ai/offers/:id/faq` adds `own` with provider and model. For reusable answers, the server groups identical in-flight requests and caches the FAQ by a hash of normalized question and sources only when the question does not look like personal data; in the browser the public offer data is grouped and cached.',
      pt: 'Interno: A chave fica só no `localStorage` (`jobit.byok.v1`), é salva sozinha com estado visível e não é sincronizada. Viaja no header `x-ai-key` do pedido da FAQ; a API não a guarda, não a registra em logs nem a repete em erros. Com chave própria a FAQ não exige plano nem tope diário da empresa (o limite por IP continua); `GET /api/ai/offers/:id/faq` soma `own` com provedor e modelo. Para respostas reutilizáveis, o servidor junta pedidos idênticos em voo e cacheia a FAQ por hash de pergunta normalizada e fontes só se a pergunta não parecer trazer dados pessoais; no navegador os dados públicos da vaga são agrupados e cacheados.',
    },
  ],
  issues: [10],
  where: {
    view: 'settings',
    section: 'ia',
    check: {
      es: 'Abrí Configuración › Claves de IA, pegá una clave de Anthropic y mirá que se guarda sola; después abrí una oferta y preguntá con el asistente: el aviso dice que usás tu propia clave.',
      en: 'Open Settings › AI keys, paste an Anthropic key and watch it save on its own; then open an offer and ask with the assistant: the notice says you are using your own key.',
      pt: 'Abra Configurações › Chaves de IA, cole uma chave da Anthropic e veja que ela é salva sozinha; depois abra uma vaga e pergunte com o assistente: o aviso diz que você está usando sua própria chave.',
    },
  },
}
