import type { ChangelogEntry } from '../changelog.ts'

/** v0.40.0 · Tu perfil, desde tu GitHub o tu web */
export const entry: ChangelogEntry = {
  version: '0.40.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Tu perfil, desde tu GitHub o tu web',
    en: 'Your profile, from your GitHub or website',
    pt: 'Seu perfil, a partir do seu GitHub ou site',
  },
  summary: {
    es: 'Marcá un link de GitHub o de tu portfolio con “que JobIt lo lea” y proponemos tu nombre, puesto, lugar, links y habilidades. Aceptás o descartás cada dato; nada cambia solo y lo leído no se guarda. LinkedIn sigue por el PDF en Importar CV.',
    en: 'Mark a GitHub or portfolio link with “let JobIt read it” and we suggest your name, role, location, links and skills. You accept or discard each item; nothing changes on its own and what was read is not stored. LinkedIn still goes through the PDF in Import CV.',
    pt: 'Marque um link do GitHub ou do portfólio com “que o JobIt leia” e sugerimos seu nome, cargo, local, links e habilidades. Você aceita ou descarta cada dado; nada muda sozinho e o que foi lido não é guardado. O LinkedIn continua pelo PDF em Importar CV.',
  },
  notes: [
    {
      es: 'GitHub se consulta por su API pública desde tu navegador; tu web se lee a través de un proxy de la API con defensa SSRF (solo http/https públicos, IPs revisadas, redirecciones revisadas, tope de tamaño y de tiempo). Nueva categoría de privacidad “links”, bloqueada con ZDR.',
      en: 'GitHub is queried through its public API from your browser; your site is read through an API proxy with SSRF defences (public http/https only, vetted IPs, vetted redirects, size and time caps). New “links” privacy category, locked by ZDR.',
      pt: 'O GitHub é consultado pela API pública do seu navegador; o seu site é lido por um proxy da API com defesa SSRF (só http/https públicos, IPs e redirecionamentos verificados, limite de tamanho e de tempo). Nova categoria de privacidade “links”, bloqueada pelo ZDR.',
    },
  ],
  issues: [125],
  where: {
    view: 'settings',
    section: 'cv-datos',
    check: {
      es: 'En Perfil → CV → Datos, agregá un link de GitHub marcando la casilla de lectura y tocá “Leer ahora”. Mirá también el interruptor nuevo en Privacidad.',
      en: 'In Profile → CV → Data, add a GitHub link with the read checkbox ticked and tap “Read now”. Also look at the new switch in Privacy.',
      pt: 'Em Perfil → CV → Dados, adicione um link do GitHub marcando a caixa de leitura e toque em “Ler agora”. Veja também o novo interruptor em Privacidade.',
    },
  },
}
