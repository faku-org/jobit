import type { ChangelogEntry } from '../changelog.ts'

/** v0.87.2 · Feedback de usuarios, líquido en la ficha y ajustes de Novedades */
export const entry: ChangelogEntry = {
  version: '0.87.2',
  audience: 'public',
  date: '2026-12-14',
  title: {
    es: 'Feedback de usuarios, líquido en la ficha y Novedades con filtros',
    en: 'User feedback, take-home pay on offers and filtered news',
    pt: 'Feedback de usuários, salário líquido na vaga e novidades com filtros',
  },
  summary: {
    es: 'En cualquier pantalla hay un botón Feedback para reportar un problema, una idea u otra cosa, marcando el elemento de la página si hace falta; los envíos llegan al panel de administración. La ficha muestra el sueldo líquido estimado al lado de «Ver cuánto te queda» con la última configuración de la calculadora, «Para prepararte» se alinea al puesto real y Novedades suma búsqueda, tipo, fecha y orden. Además se fueron los scrollbars visibles y «Volver a la ficha» quedó centrado.',
    en: 'On every screen there is a Feedback button to report a problem, an idea or anything else, marking the page element if needed; submissions reach the admin panel. Offers show the estimated take-home pay next to “See what you keep” using the calculator’s last settings, “Get ready” matches the actual role, and News adds search, type, date and sort. Visible scrollbars are gone and “Back to the offer” is centred.',
    pt: 'Em qualquer tela há um botão Feedback para relatar um problema, uma ideia ou outra coisa, marcando o elemento da página se preciso; os envios chegam ao painel de administração. A vaga mostra o salário líquido estimado ao lado de “Ver quanto sobra” com a última configuração da calculadora, “Prepare-se” segue o cargo real e Novidades ganha busca, tipo, data e ordem. Os scrollbars visíveis sumiram e “Voltar à ficha” ficou centralizado.',
  },
  notes: [
    {
      es: 'Interno: los reportes van a `POST /api/feedback` y a la tabla `feedback` de SQLite (sin IP ni user agent); se leen y resuelven en `/admin` → Feedback. La configuración de la calculadora de sueldo se recuerda en `jobit.salary.v1` y se borra con «Borrar todos mis datos».',
      en: 'Internal: reports go to `POST /api/feedback` and the SQLite `feedback` table (no IP or user agent); they are read and resolved in `/admin` → Feedback. The salary calculator settings are remembered in `jobit.salary.v1` and cleared with “Erase all my data”.',
      pt: 'Interno: os relatos vão para `POST /api/feedback` e para a tabela `feedback` do SQLite (sem IP nem user agent); são lidos e resolvidos em `/admin` → Feedback. As configurações da calculadora de salário ficam em `jobit.salary.v1` e são apagadas com “Apagar todos os meus dados”.',
    },
  ],
  issues: [233],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta con sueldo en pesos: al lado de «Ver cuánto te queda» aparece el líquido estimado. Tocá Feedback abajo a la derecha y enviá un problema marcando un elemento: aparece en `/admin` → Feedback.',
      en: 'Open an offer with pay in pesos: the estimated take-home shows next to “See what you keep”. Tap Feedback at the bottom right and send a problem marking an element: it shows up in `/admin` → Feedback.',
      pt: 'Abra uma vaga com salário em pesos: o líquido estimado aparece ao lado de “Ver quanto sobra”. Toque em Feedback no canto inferior direito e envie um problema marcando um elemento: aparece em `/admin` → Feedback.',
    },
  },
}
