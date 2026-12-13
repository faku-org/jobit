import type { ChangelogEntry } from '../changelog.ts'

/** v0.37.0 · Borradores y FAQ con IA, detrás del plan de pago */
export const entry: ChangelogEntry = {
  version: '0.37.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Borradores y FAQ con IA',
    en: 'AI drafts and FAQ',
    pt: 'Rascunhos e FAQ com IA',
  },
  summary: {
    es: 'La empresa que publica puede pedir un borrador de la descripción y los requisitos, y una FAQ armada con sus propias publicaciones, citando de dónde sale cada respuesta. Está apagado hasta que haya clave del proveedor.',
    en: 'A company posting a job can ask for a draft of the description and requirements, plus an FAQ built from its own postings, quoting where each answer comes from. It stays off until the provider key is there.',
    pt: 'A empresa que publica pode pedir um rascunho da descrição e dos requisitos, e uma FAQ montada com as suas próprias publicações, citando de onde vem cada resposta. Fica desligado até haver chave do provedor.',
  },
  notes: [
    {
      es: 'Una capa de proveedor con Anthropic para el texto y ElevenLabs para la voz, con tope diario por empresa y caché: lo que sale de la caché no gasta. Ningún dato de quien busca trabajo va a un tercero.',
      en: 'One provider layer with Anthropic for text and ElevenLabs for voice, with a daily cap per company and a cache: whatever comes from the cache costs nothing. No job seeker data goes to a third party.',
      pt: 'Uma camada de provedor com Anthropic para texto e ElevenLabs para voz, com teto diário por empresa e cache: o que vem da cache não gasta. Nenhum dado de quem procura trabalho vai para um terceiro.',
    },
  ],
  issues: [96],
  where: {
    view: 'settings',
    check: {
      es: 'En el panel de empresa, abrí una oferta: el botón de borrador con IA aparece solo si el servidor tiene la clave.',
      en: 'In the company panel, open a job: the AI draft button only shows up when the server holds the key.',
      pt: 'No painel da empresa, abra uma oferta: o botão de rascunho com IA só aparece se o servidor tem a chave.',
    },
  },
}
