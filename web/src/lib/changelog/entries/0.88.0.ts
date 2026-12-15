import type { ChangelogEntry } from '../changelog.ts'

/** v0.88.0 · Postular por correo en ofertas scrapeadas, con las preguntas de la empresa */
export const entry: ChangelogEntry = {
  version: '0.88.0',
  audience: 'public',
  date: '2026-12-14',
  title: {
    es: 'Postular por correo en ofertas de portales',
    en: 'Apply by email on portal offers',
    pt: 'Candidatar-se por e-mail em vagas de portais',
  },
  summary: {
    es: 'Cuando una oferta trae el correo de la empresa o el sitio web de la empresa permite encontrar uno, «Postularme» abre el mensaje en JobIt con el destinatario ya cargado en lugar de mandarte al portal original. Si la empresa pide preguntas de filtro, se responden dentro del mensaje y se agregan al final del correo. Sin un correo verificado se mantiene el enlace al aviso original.',
    en: 'When an offer includes the company email or the company website lets us find one, “Apply” opens the message inside JobIt with the recipient already filled in instead of sending you to the original portal. If the company asks screening questions, you answer them inside the message and they are appended to the email. Without a verified email, the link to the original listing stays.',
    pt: 'Quando a vaga traz o e-mail da empresa ou o site da empresa permite encontrar um, “Candidatar-me” abre a mensagem no JobIt com o destinatário já preenchido em vez de levar você ao portal original. Se a empresa fizer perguntas de triagem, elas são respondidas dentro da mensagem e adicionadas ao final do e-mail. Sem um e-mail verificado, o link para o anúncio original continua.',
  },
  notes: [
    {
      es: 'Interno: BuscoJobs ahora mapea `Empresa.PaginaWeb`, `IdModoPostulacion` y `PreguntasPreFiltrado`; un sidecar Python con Scrapling busca el correo de contacto en el sitio de la empresa y el worker lo guarda en `contact_email` con caché en `worker/cache/contact-email.json` (`JOBIT_CONTACT_MAX`). Sin Python/Scrapling instalado el scrapeo sigue igual, sin correos nuevos.',
      en: 'Internal: BuscoJobs now maps `Empresa.PaginaWeb`, `IdModoPostulacion` and `PreguntasPreFiltrado`; a Python Scrapling sidecar looks up the company contact email on its website and the worker stores it in `contact_email` with a cache in `worker/cache/contact-email.json` (`JOBIT_CONTACT_MAX`). Without Python/Scrapling installed the scrape still runs, just without new emails.',
      pt: 'Interno: o BuscoJobs agora mapeia `Empresa.PaginaWeb`, `IdModoPostulacion` e `PreguntasPreFiltrado`; um sidecar Python com Scrapling busca o e-mail de contato no site da empresa e o worker o guarda em `contact_email` com cache em `worker/cache/contact-email.json` (`JOBIT_CONTACT_MAX`). Sem Python/Scrapling instalado o scrape continua igual, sem novos e-mails.',
    },
  ],
  issues: [236],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta que tenga correo de la empresa: al pie aparece el mail y «Postularme» abre «Armar mensaje» con el destinatario cargado. Si tiene preguntas de la empresa, respondelas y mirá la vista previa: quedan al final del correo.',
      en: 'Open an offer that has a company email: the email shows at the bottom and “Apply” opens the message composer with the recipient filled in. If it has company questions, answer them and check the preview: they appear at the end of the email.',
      pt: 'Abra uma vaga que tenha e-mail da empresa: o endereço aparece no rodapé e “Candidatar-me” abre a mensagem com o destinatário preenchido. Se houver perguntas da empresa, responda e veja a prévia: elas ficam no final do e-mail.',
    },
  },
}
