import type { ChangelogEntry } from '../changelog.ts'

/** v0.60.0 · Preguntas por oferta, descarte en bloque y conversación */
export const entry: ChangelogEntry = {
  version: '0.60.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Postulate desde JobIt, con las preguntas de la empresa a la vista',
    en: 'Apply from JobIt, with the company\u2019s questions in sight',
    pt: 'Candidate-se pelo JobIt, com as perguntas da empresa à vista',
  },
  summary: {
    es: 'Una empresa puede agregar preguntas a su oferta. Se ven antes de postularte, sin cuenta; postularse pide cuenta y guarda tus respuestas cifradas, que se borran 30 días después de que la oferta cierra. La empresa las lee marcadas, filtra por respuesta y descarta en bloque. Y cada postulación puede abrir una conversación cifrada con la empresa.',
    en: 'A company can add questions to its offer. You see them before applying, with no account; applying needs an account and stores your answers encrypted, deleted 30 days after the offer closes. The company reads them marked, filters by answer and discards in bulk. And each application can open an encrypted conversation with the company.',
    pt: 'Uma empresa pode adicionar perguntas à sua vaga. Você as vê antes de se candidatar, sem conta; candidatar-se pede uma conta e guarda suas respostas criptografadas, apagadas 30 dias depois do encerramento da vaga. A empresa as lê marcadas, filtra por resposta e descarta em bloco. E cada candidatura pode abrir uma conversa criptografada com a empresa.',
  },
  notes: [
    {
      es: 'Preguntas y requisitos: hasta 10 preguntas por oferta (sí o no, opciones o texto corto). Una respuesta puede ser requisito descartable, y quien se postula lo sabe antes de empezar.',
      en: 'Questions and requirements: up to 10 questions per offer (yes or no, choices or short text). An answer can be a discarding requirement, and applicants know it before they start.',
      pt: 'Perguntas e requisitos: até 10 perguntas por vaga (sim ou não, opções ou texto curto). Uma resposta pode ser requisito descartável, e quem se candidata sabe disso antes de começar.',
    },
    {
      es: 'Tus respuestas viajan cifradas y se borran solas: mientras la oferta está abierta y 30 días después de que cierra, o antes si la empresa te descarta (te avisa) o vos retirás la postulación. Desde «Mis postulaciones» podés bajarlas en Markdown, imprimirlas o guardar una copia en este dispositivo cifrada con una frase tuya.',
      en: 'Your answers travel encrypted and delete themselves: while the offer is open and 30 days after it closes, or sooner if the company discards you (it notifies you) or you withdraw. From «My applications» you can download them as Markdown, print them or save a copy on this device encrypted with your own passphrase.',
      pt: 'Suas respostas viajam criptografadas e se apagam sozinhas: enquanto a vaga está aberta e 30 dias depois do encerramento, ou antes se a empresa descartar você (ela avisa) ou você retirar a candidatura. Em «Minhas candidaturas» você pode baixá-las em Markdown, imprimi-las ou salvar uma cópia neste dispositivo criptografada com sua própria frase.',
    },
    {
      es: 'Conversación: cada postulación puede hablar con la empresa en un hilo cifrado. Conservarlo más allá de la purga de 30 días pide propuesta de una parte y aceptación de la otra; cualquiera puede cortarlo y borrarlo.',
      en: 'Conversation: each application can talk with the company in an encrypted thread. Keeping it beyond the 30-day purge needs a proposal from one side and acceptance from the other; either side can cut it and delete it.',
      pt: 'Conversa: cada candidatura pode falar com a empresa num fio criptografado. Guardá-la além do expurgo de 30 dias pede proposta de uma parte e aceitação da outra; qualquer uma pode cortá-la e apagá-la.',
    },
  ],
  issues: [95],
  where: {
    view: 'postulaciones',
    check: {
      es: 'Abrí una oferta de una empresa con preguntas: se ven antes de postularte. Postulate con tu cuenta y mirá la postulación en «Mis postulaciones»: exportala, abrila y mandá un mensaje.',
      en: 'Open an offer from a company with questions: they show before you apply. Apply with your account and see the application in «My applications»: export it, open it and send a message.',
      pt: 'Abra uma vaga de uma empresa com perguntas: elas aparecem antes de se candidatar. Candidate-se com sua conta e veja a candidatura em «Minhas candidaturas»: exporte-a, abra-a e envie uma mensagem.',
    },
  },
}
