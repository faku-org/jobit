import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'La política de privacidad, al día',
    en: 'The privacy policy, up to date',
    pt: 'A política de privacidade, em dia',
  },
  summary: {
    es: 'Explica quién responde por tus datos, a quién le llega cada cosa, cuánto se guarda y cómo pedir que se borre.',
    en: 'It explains who answers for your data, who receives each thing, how long it is kept and how to ask for its deletion.',
    pt: 'Explica quem responde pelos seus dados, quem recebe cada coisa, por quanto tempo fica guardada e como pedir a exclusão.',
  },
  notes: [
    {
      es: 'Suma el feedback, el calendario, el asistente de las ofertas y los proveedores que procesan datos fuera de Uruguay.',
      en: 'It adds feedback, the calendar, the job offer assistant and the providers that process data outside Uruguay.',
      pt: 'Inclui o feedback, o calendário, o assistente das vagas e os provedores que processam dados fora do Uruguai.',
    },
    {
      es: 'Interno: `docs/brechas.md` tiene los pasos y las plantillas ante una brecha de datos.',
      en: 'Internal: `docs/brechas.md` has the steps and templates for a data breach.',
      pt: 'Interno: `docs/brechas.md` tem os passos e os modelos para um vazamento de dados.',
    },
  ],
  issues: [405],
  where: {
    view: 'settings',
    section: 'privacidad',
    check: {
      es: 'La política de privacidad dice «Última actualización: 26 de diciembre de 2026».',
      en: 'The privacy policy (in Spanish) says “Última actualización: 26 de diciembre de 2026”.',
      pt: 'A política de privacidade (em espanhol) diz «Última actualización: 26 de diciembre de 2026».',
    },
  },
}
