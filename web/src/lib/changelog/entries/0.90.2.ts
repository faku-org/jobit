import type { ChangelogEntry } from '../changelog.ts'

/** v0.90.2 · Textos traducidos en la foto, las fuentes propias, las notas, las entrevistas y el modal de empresa */
export const entry: ChangelogEntry = {
  version: '0.90.2',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'La foto, las notas, las entrevistas y la empresa hablan tu idioma',
    en: 'Your photo, notes, interviews and company cards speak your language',
    pt: 'Sua foto, notas, entrevistas e cartão da empresa falam o seu idioma',
  },
  summary: {
    es: 'Terminamos de pasar al diccionario la foto y las fuentes propias del perfil, las notas y entrevistas del seguimiento y el modal de cada empresa. Ahora las etiquetas, las ayudas, los avisos de error y lo que lee el lector de pantalla también cambian con el idioma elegido, y las fechas de notas y entrevistas se formatean en ese idioma.',
    en: 'We finished moving the profile photo and custom sources, the follow-up notes and interviews and the company modal into the dictionary. Labels, hints, error messages and what the screen reader announces now follow the selected language too, and note and interview dates are formatted in that language.',
    pt: 'Terminamos de passar para o dicionário a foto e as fontes próprias do perfil, as notas e entrevistas do acompanhamento e o modal de cada empresa. Agora os rótulos, as ajudas, os avisos de erro e o que o leitor de tela lê também mudam com o idioma escolhido, e as datas de notas e entrevistas são formatadas nesse idioma.',
  },
  notes: [
    {
      es: 'Interno: `PhotoField`, `CustomSources`, `NotesArea`, `EmployerModal` e `InterviewForm` usan `useT`; `photoError` y `fetchFeed` devuelven códigos (`PhotoError`, `FeedError`) y los componentes los traducen. Claves nuevas en `profile.photo.*`, `profile.sources.*`, `employer.*`, `followup.notes.*` y `followup.interview.*`, en los tres idiomas. Los cinco componentes entran a la lista de migrados de `i18n.test.ts`.',
      en: 'Internal: `PhotoField`, `CustomSources`, `NotesArea`, `EmployerModal` and `InterviewForm` use `useT`; `photoError` and `fetchFeed` return codes (`PhotoError`, `FeedError`) and the components translate them. New keys in `profile.photo.*`, `profile.sources.*`, `employer.*`, `followup.notes.*` and `followup.interview.*`, in all three languages. The five components join the migrated list in `i18n.test.ts`.',
      pt: 'Interno: `PhotoField`, `CustomSources`, `NotesArea`, `EmployerModal` e `InterviewForm` usam `useT`; `photoError` e `fetchFeed` devolvem códigos (`PhotoError`, `FeedError`) e os componentes os traduzem. Chaves novas em `profile.photo.*`, `profile.sources.*`, `employer.*`, `followup.notes.*` e `followup.interview.*`, nos três idiomas. Os cinco componentes entram na lista de migrados de `i18n.test.ts`.',
    },
  ],
  issues: [241],
  where: {
    view: 'changelog',
    check: {
      es: 'Cambiá el idioma en Preferencias y abrí el perfil (foto y fuentes propias), una postulación con notas y entrevistas y el modal de una empresa: todo el texto, incluidas las etiquetas de lector de pantalla, sigue el idioma elegido.',
      en: 'Switch the language in Preferences and open the profile (photo and custom sources), an application with notes and interviews and a company modal: all text, including screen-reader labels, follows the chosen language.',
      pt: 'Troque o idioma em Preferências e abra o perfil (foto e fontes próprias), uma candidatura com notas e entrevistas e o modal de uma empresa: todo o texto, incluindo os rótulos do leitor de tela, segue o idioma escolhido.',
    },
  },
}
