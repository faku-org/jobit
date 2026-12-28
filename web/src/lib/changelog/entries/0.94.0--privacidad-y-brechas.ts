import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'La política de privacidad, al día',
    en: 'The privacy policy, up to date',
    pt: 'A política de privacidade, em dia',
  },
  summary: {
    es: 'Explica quién responde por tus datos, para qué se usa cada uno, a quién le llega, cuánto se guarda y cómo pedir que se borre.',
    en: 'It explains who answers for your data, what each piece is used for, who receives it, how long it is kept and how to ask for its deletion.',
    pt: 'Explica quem responde pelos seus dados, para que cada um é usado, quem o recebe, por quanto tempo fica guardado e como pedir a exclusão.',
  },
  notes: [
    {
      es: 'Los términos dicen qué puede hacer una empresa con los datos de quien se postula y qué pasa si no cumple.',
      en: 'The terms say what a company may do with the data of the people who apply, and what happens if it does not comply.',
      pt: 'Os termos dizem o que uma empresa pode fazer com os dados de quem se candidata e o que acontece se ela não cumprir.',
    },
    {
      es: 'Suma el feedback, el calendario, el asistente de las ofertas y los proveedores que procesan datos fuera de Uruguay.',
      en: 'It adds feedback, the calendar, the job offer assistant and the providers that process data outside Uruguay.',
      pt: 'Inclui o feedback, o calendário, o assistente das vagas e os provedores que processam dados fora do Uruguai.',
    },
  ],
  issues: [405, 408, 409],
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
