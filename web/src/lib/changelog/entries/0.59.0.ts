import type { ChangelogEntry } from '../changelog.ts'

/** v0.59.0 · Empresas: video por puesto y clave IA propia */
export const entry: ChangelogEntry = {
  version: '0.59.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Video de presentación por puesto, y tu propia clave de IA',
    en: 'Presentation video per job, and your own AI key',
    pt: 'Vídeo de apresentação por vaga, e sua própria chave de IA',
  },
  summary: {
    es: 'El panel de empresa suma el video de presentación por oferta: borrador de guion, revisión escena por escena, voz y publicación a la ficha (sin publicar, no se ve). Si editás el guion ya grabado, el audio se invalida y hay que regenerarlo. Y en Configuración → IA cada empresa puede cargar su propia clave de Anthropic o ElevenLabs (BYOK): queda cifrada en el servidor, nunca se vuelve a mostrar, y tiene prioridad sobre la clave de JobIt cuando está esa función habilitada (#96, #10).',
    en: 'The company panel adds a presentation video per offer: script draft, scene-by-scene review, voice and publishing to the job page (unpublished videos are not shown). Editing an already recorded script invalidates the audio, which must be regenerated. And in Settings → AI each company can add its own Anthropic or ElevenLabs key (BYOK): it is stored encrypted on the server, never shown again, and takes priority over the JobIt key when the feature is enabled (#96, #10).',
    pt: 'O painel da empresa ganha um vídeo de apresentação por vaga: rascunho de roteiro, revisão cena a cena, voz e publicação na ficha (sem publicar, não aparece). Editar um roteiro já gravado invalida o áudio, que precisa ser regenerado. E em Configurações → IA cada empresa pode cadastrar sua própria chave Anthropic ou ElevenLabs (BYOK): fica criptografada no servidor, nunca é mostrada de novo, e tem prioridade sobre a chave da JobIt quando o recurso está habilitado (#96, #10).',
  },
  notes: [
    {
      es: 'El backend de video e IA ya estaba en develop (#96); faltaba toda la interfaz. Se creó `docs/ia-empresas.md` (citado desde el código pero inexistente) y se completó `api/.env.example` con las variables `AI_*` y de proveedores. Decisión pendiente de Faku, sin cambio: con clave propia la función sigue exigiendo plan vigente; BYOK reemplaza la clave consumida, no el plan. El cobro del plan sigue bloqueado por precio/procesador (ver `docs/pricing.md`).',
      en: 'The video and AI backend was already in develop (#96); the entire interface was missing. `docs/ia-empresas.md` was created (cited from the code but nonexistent) and `api/.env.example` completed with the `AI_*` and provider variables. Pending Faku decision, unchanged: with your own key the feature still requires an active plan; BYOK replaces the consumed key, not the plan. Plan billing remains blocked on pricing/processor (see `docs/pricing.md`).',
      pt: 'O backend de vídeo e IA já estava no develop (#96); faltava toda a interface. Foi criado `docs/ia-empresas.md` (citado no código, mas inexistente) e completado `api/.env.example` com as variáveis `AI_*` e dos provedores. Decisão pendente de Faku, sem mudança: com chave própria o recurso continua exigindo plano vigente; o BYOK substitui a chave consumida, não o plano. A cobrança do plano segue bloqueada por preço/processador (ver `docs/pricing.md`).',
    },
  ],
  issues: [96, 10],
  where: {
    view: 'settings',
    check: {
      es: 'Con una cuenta de empresa: en una oferta, el botón Video abre el panel de guion/voz/publicación; si la IA está apagada, muestra el motivo. En Configuración → IA se carga una clave propia y su estado queda indicado sin mostrarla nunca.',
      en: 'With a company account: on an offer, the Video button opens the script/voice/publish panel; if AI is off, it shows the reason. In Settings → AI you can add your own key and its status is shown without ever displaying it.',
      pt: 'Com uma conta de empresa: numa vaga, o botão Vídeo abre o painel de roteiro/voz/publicação; se a IA estiver desligada, mostra o motivo. Em Configurações → IA você cadastra uma chave própria e o estado aparece sem nunca mostrá-la.',
    },
  },
}
