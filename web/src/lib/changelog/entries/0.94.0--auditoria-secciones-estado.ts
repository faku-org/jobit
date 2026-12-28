import type { ChangelogEntry } from '../changelog.ts'

/** La auditoría de secciones anota qué sigue abierto en develop. */
export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'La auditoría de secciones queda al día con develop',
    en: 'The sections audit is brought up to date with develop',
    pt: 'A auditoria de seções fica alinhada com o develop',
  },
  summary: {
    es: 'El documento de secciones y guardado saca las rayas largas y anota qué hallazgos de v0.87.0 siguen abiertos en v0.93.0.',
    en: 'The sections and saving document drops the long dashes and notes which v0.87.0 findings are still open in v0.93.0.',
    pt: 'O documento de seções e salvamento tira os travessões e anota quais achados da v0.87.0 seguem abertos na v0.93.0.',
  },
  notes: [
    {
      es: 'Interno: se contrastó docs/auditoria-secciones.md con el código de origin/develop v0.93.0. Quedaron hechos el diálogo de cuenta, useAutosave, el autoguardado de Redes, Privacidad, Correos, Identidad y la nota de admin. Siguen abiertos el menú a la izquierda, el pie compacto, Configuración en una sección, la IA con proveedor libre y varios Guardar del buscador y de las ofertas.',
      en: 'Internal: docs/auditoria-secciones.md was checked against origin/develop v0.93.0. Done: account dialog, useAutosave, autosave for Socials, Privacy, Emails, Identity and the admin note. Still open: left-hand menu, compact footer, Settings one section at a time, free AI provider choice, and several Save buttons in the seeker app and offers.',
      pt: 'Interno: docs/auditoria-secciones.md foi conferido com o código de origin/develop v0.93.0. Ficaram feitos o diálogo de conta, useAutosave, o salvamento automático de Redes, Privacidade, E-mails, Identidade e a nota do admin. Seguem abertos o menu à esquerda, o rodapé compacto, Configurações em uma seção, a IA com provedor livre e vários Salvar do buscador e das ofertas.',
    },
  ],
  issues: [231],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí docs/auditoria-secciones.md: arriba está el estado frente a v0.93.0 y cada PR del plan dice si sigue abierto.',
      en: 'Open docs/auditoria-secciones.md: the top notes status against v0.93.0 and each plan PR says whether it is still open.',
      pt: 'Abra docs/auditoria-secciones.md: no topo está o estado frente à v0.93.0 e cada PR do plano diz se segue aberto.',
    },
  },
}
