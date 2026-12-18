import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Áreas más vistas en el panel de uso y el vocabulario de secciones completo */
export const entry: ChangelogEntry = {
  version: '0.96.0',
  audience: 'internal',
  date: '2026-12-18',
  title: {
    es: 'El panel de uso muestra las áreas más vistas',
    en: 'The usage panel shows the most viewed sections',
    pt: 'O painel de uso mostra as áreas mais vistas',
  },
  summary: {
    es: '`/admin` > Uso suma el corte de áreas más vistas con los eventos `section_view` que ya se mandaban, y `postulaciones` entra al vocabulario de secciones de la API para que sus vistas no se descarten. La analítica propia y Search Console siguen sin PostHog ni datos por persona; la conexión de Search Console está documentada en `docs/search-console.md` y depende solo de credenciales externas.',
    en: '`/admin` > Usage adds the most viewed sections breakdown from the `section_view` events already being sent, and `postulaciones` joins the API section vocabulary so its views are no longer dropped. In-house analytics and Search Console stay free of PostHog and per-person data; connecting Search Console is documented in `docs/search-console.md` and only depends on external credentials.',
    pt: '`/admin` > Uso ganha o corte das áreas mais vistas com os eventos `section_view` que já eram enviados, e `postulaciones` entra no vocabulário de seções da API para que suas visualizações não sejam descartadas. A analítica própria e o Search Console continuam sem PostHog nem dados por pessoa; a conexão do Search Console está documentada em `docs/search-console.md` e depende só de credenciais externas.',
  },
  notes: [
    {
      es: 'Interno: `UsageReport.sections` sale de `api/src/usage.ts` (mesmo corte que el export), `web/src/admin/Usage.tsx` lo dibuja con las etiquetas de las vistas y `SECTION_VIEWS` agrega `postulaciones`. `docs/analytics.md` documenta por qué PostHog no es compatible con la Zero Data Policy.',
      en: 'Internal: `UsageReport.sections` comes from `api/src/usage.ts` (same breakdown as the export), `web/src/admin/Usage.tsx` renders it with the view labels, and `SECTION_VIEWS` adds `postulaciones`. `docs/analytics.md` documents why PostHog is not compatible with the Zero Data Policy.',
      pt: 'Interno: `UsageReport.sections` sai de `api/src/usage.ts` (mesmo corte que o export), `web/src/admin/Usage.tsx` o desenha com os rótulos das vistas e `SECTION_VIEWS` adiciona `postulaciones`. `docs/analytics.md` documenta por que o PostHog não é compatível com a Zero Data Policy.',
    },
  ],
  issues: [8],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí `/admin` > Uso y mirá la tarjeta «Áreas más vistas»: cuenta las secciones abiertas de la ventana, sin URL ni filtros.',
      en: 'Open `/admin` > Usage and check the "Most viewed sections" card: it counts opened sections in the range, with no URL or filters.',
      pt: 'Abra `/admin` > Uso e veja o cartão "Áreas mais vistas": conta as seções abertas na janela, sem URL nem filtros.',
    },
  },
}
