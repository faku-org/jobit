import type { ChangelogEntry } from '../changelog.ts'

/** v0.41.0 · Términos y privacidad al día */
export const entry: ChangelogEntry = {
  version: '0.41.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Términos y privacidad al día',
    en: 'Terms and privacy, up to date',
    pt: 'Termos e privacidade em dia',
  },
  summary: {
    es: 'Los términos y la política de privacidad ahora dicen lo que la app hace de verdad: qué queda en tu navegador, qué sale y con qué interruptor, el modo ZDR, la sincronización por cuenta y por QR, las cuentas de empresa, las cookies y los terceros.',
    en: 'The terms and the privacy policy now say what the app really does: what stays in your browser, what leaves and behind which switch, ZDR mode, account and QR sync, company accounts, cookies and third parties.',
    pt: 'Os termos e a política de privacidade agora dizem o que o app realmente faz: o que fica no seu navegador, o que sai e com qual interruptor, o modo ZDR, a sincronização por conta e por QR, as contas de empresa, os cookies e os terceiros.',
  },
  notes: [
    {
      es: 'Cada afirmación se revisó contra el código y quedó anotada en docs/legal.md. Se corrigió lo que ya no era cierto, como que nada se guarda en un servidor. Las dos páginas siguen solo en español.',
      en: 'Every claim was checked against the code and listed in docs/legal.md. What was no longer true was corrected, such as nothing ever being stored on a server. Both pages are still Spanish only.',
      pt: 'Cada afirmação foi conferida com o código e anotada em docs/legal.md. Foi corrigido o que já não era verdade, como nada ser guardado em um servidor. As duas páginas continuam só em espanhol.',
    },
  ],
  issues: [132],
  where: {
    view: 'settings',
    section: 'privacidad',
    check: {
      es: 'Abrí Privacidad y entrá a la política de privacidad y a los términos: mirá la fecha de arriba y el punto 5.',
      en: 'Open Privacy and follow the links to the privacy policy and the terms: look at the date at the top and at section 5.',
      pt: 'Abra Privacidade e entre na política de privacidade e nos termos: veja a data no topo e o ponto 5.',
    },
  },
}
