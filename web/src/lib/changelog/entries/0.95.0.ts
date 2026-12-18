import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Copiar para BuscoJobs desde el perfil y mensaje de presentación */
export const entry: ChangelogEntry = {
  version: '0.95.0',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'Tu perfil listo para pegar en BuscoJobs',
    en: 'Your profile ready to paste into BuscoJobs',
    pt: 'Seu perfil pronto para colar no BuscoJobs',
  },
  summary: {
    es: 'Nueva tarjeta «Copiar para BuscoJobs» en Configuración → Sobre vos: ordena tu perfil como los formularios de BuscoJobs y te deja copiar cada campo o todo de una vez. También arma un mensaje de presentación corto listo para copiar.',
    en: 'New “Copy for BuscoJobs” card in Settings → About you: it orders your profile like BuscoJobs forms and lets you copy each field or everything at once. It also builds a short presentation message ready to copy.',
    pt: 'Novo cartão “Copiar para o BuscoJobs” em Configurações → Sobre você: organiza seu perfil como os formulários do BuscoJobs e deixa copiar cada campo ou tudo de uma vez. Também monta uma mensagem curta de apresentação pronta para copiar.',
  },
  notes: [
    {
      es: 'Interno: `BuscoJobsCopy` + `lib/buscojobs.ts` (campos en orden de formularios, copiar toda/por campo, discapacidad solo si está declarada). `presentationMessage` en `lib/message.ts` reusa idiomas y links de #71. El nombre se edita en la tarjeta y guarda en `resume.name`. Claves nuevas `buscojobs.*` y `settings.card.buscojobs*` en los tres diccionarios. Pendiente: verificar con una cuenta real la exportación del CV y el orden de los formularios, y el contacto con BuscoJobs.',
      en: 'Internal: `BuscoJobsCopy` + `lib/buscojobs.ts` (fields in form order, copy all/field by field, disability only when declared). `presentationMessage` in `lib/message.ts` reuses languages and links from #71. Name is edited in the card and stored in `resume.name`. New keys `buscojobs.*` and `settings.card.buscojobs*` in all three dictionaries. Pending: verify CV export and form order with a real account, and contact BuscoJobs.',
      pt: 'Interno: `BuscoJobsCopy` + `lib/buscojobs.ts` (campos na ordem dos formulários, copiar tudo/campo a campo, deficiência só se declarada). `presentationMessage` em `lib/message.ts` reusa idiomas e links de #71. O nome é editado no cartão e salvo em `resume.name`. Chaves novas `buscojobs.*` e `settings.card.buscojobs*` nos três dicionários. Pendente: verificar com uma conta real a exportação do CV e a ordem dos formulários, e o contato com o BuscoJobs.',
    },
  ],
  issues: [76],
  where: {
    view: 'settings',
    section: 'cv-buscojobs',
    check: {
      es: 'Abrí Configuración → Sobre vos → Copiar para BuscoJobs: completá tu nombre, copiá un campo o todo, y probá el mensaje de presentación.',
      en: 'Open Settings → About you → Copy for BuscoJobs: fill in your name, copy one field or all, and try the presentation message.',
      pt: 'Abra Configurações → Sobre você → Copiar para o BuscoJobs: preencha seu nome, copie um campo ou tudo, e teste a mensagem de apresentação.',
    },
  },
}
