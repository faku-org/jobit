import type { ChangelogEntry } from '../changelog.ts'

/** v0.61.0 · Calendario conectado y respuestas de mail pegadas */
export const entry: ChangelogEntry = {
  version: '0.61.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Tus entrevistas directo en tu calendario',
    en: 'Your interviews straight into your calendar',
    pt: 'Suas entrevistas direto no seu calendário',
  },
  summary: {
    es: 'Cuando el sitio está configurado con las apps de calendario, en una entrevista podés crear el evento directo en Google Calendar u Outlook, sin bajar el .ics: la conexión es tuya, el token vive solo en la pestaña del navegador y se revoca desde el seguimiento. Queda bajo la nueva categoría de privacidad «Calendario», y el modo ZDR la bloquea. Además, en el seguimiento ahora podés pegar la respuesta que te llegó por mail: se asocia a la postulación, sugiere si es rechazo o invitación con su resumen, y todo el análisis corre en tu navegador, sin enviar el texto a ningún lado (#73 paso 2, #74 etapa 2).',
    en: 'When the site is configured with the calendar apps, you can create an interview event directly in Google Calendar or Outlook instead of downloading the .ics: the connection is yours, the token lives only in the browser tab and can be revoked from follow-up. It sits under the new «Calendar» privacy category, and ZDR mode blocks it. Follow-up also lets you paste an email reply you received: it is attached to the application and suggests rejection vs invitation with a summary, with all analysis running in your browser and the text never sent anywhere (#73 step 2, #74 stage 2).',
    pt: 'Quando o site está configurado com os apps de calendário, você pode criar o evento da entrevista direto no Google Calendar ou Outlook, sem baixar o .ics: a conexão é sua, o token vive só na aba do navegador e pode ser revogado no acompanhamento. Fica sob a nova categoria de privacidade «Calendário», e o modo ZDR a bloqueia. O acompanhamento também aceita colar a resposta recebida por e-mail: é associada à candidatura e sugere rejeição ou convite com um resumo, com toda a análise no seu navegador e o texto nunca enviado a lugar algum (#73 etapa 2, #74 etapa 2).',
  },
  notes: [
    {
      es: 'La conexión usa OAuth con PKCE 100% en el navegador (ningún token pasa por JobIt) y solo aparece si están configurados VITE_GOOGLE_CLIENT_ID / VITE_MICROSOFT_CLIENT_ID; el .ics sigue siempre como respaldo. El resumen de la respuesta pegada es extracción local heurística (sin modelo generativo descargado): la UI lo dice y el texto pegado no se guarda, solo estado, fecha y resumen en el dispositivo. Enviar postulaciones desde Gmail/Outlook (#74 etapa 1) y leer la casilla (etapa 3) siguen bloqueados: requieren las apps OAuth de Faku, verificación de Google y, para leer, la auditoría CASA paga.',
      en: 'The connection uses OAuth with PKCE entirely in the browser (no token passes through JobIt) and only appears when VITE_GOOGLE_CLIENT_ID / VITE_MICROSOFT_CLIENT_ID are configured; the .ics always remains as a fallback. The pasted-reply summary is local heuristic extraction (no downloaded generative model): the UI says so and the pasted text is not stored, only status, date and summary on the device. Sending applications from Gmail/Outlook (#74 stage 1) and reading the inbox (stage 3) remain blocked: they require Faku\u2019s OAuth apps, Google verification and, for reading, the paid CASA audit.',
      pt: 'A conexão usa OAuth com PKCE totalmente no navegador (nenhum token passa pela JobIt) e só aparece quando VITE_GOOGLE_CLIENT_ID / VITE_MICROSOFT_CLIENT_ID estão configurados; o .ics continua sempre como alternativa. O resumo da resposta colada é extração heurística local (sem modelo generativo baixado): a interface avisa e o texto colado não é salvo, apenas estado, data e resumo no dispositivo. Enviar candidaturas do Gmail/Outlook (#74 etapa 1) e ler a caixa de entrada (etapa 3) continuam bloqueados: exigem os apps OAuth de Faku, verificação do Google e, para leitura, a auditoria CASA paga.',
    },
  ],
  issues: [73, 74],
  where: {
    view: 'all',
    check: {
      es: 'En una postulación guardada, abrí el seguimiento: la pestaña Entrevistas muestra Crear en Google/Outlook solo si el sitio tiene configuradas esas apps (si no, sigue el .ics de siempre); la pestaña Respuestas pega un mail y propone su resumen sin salir del navegador.',
      en: 'On a saved application, open follow-up: the Interviews tab shows Create in Google/Outlook only if the site has those apps configured (otherwise the usual .ics remains); the Replies tab pastes an email and proposes its summary without leaving the browser.',
      pt: 'Numa candidatura salva, abra o acompanhamento: a aba Entrevistas mostra Criar no Google/Outlook só se o site tiver esses apps configurados (senão continua o .ics de sempre); a aba Respostas cola um e-mail e propõe seu resumo sem sair do navegador.',
    },
  },
}
