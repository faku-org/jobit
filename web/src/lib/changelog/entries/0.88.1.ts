import type { ChangelogEntry } from '../changelog.ts'

/** v0.88.1 · Feedback con límite, agrupación, perfil, contexto, captura y comentarios */
export const entry: ChangelogEntry = {
  version: '0.88.1',
  audience: 'internal',
  date: '2026-12-15',
  title: {
    es: 'Feedback: límite, deduplicación, agrupación y detalle completo en el panel',
    en: 'Feedback: limit, deduplication, grouping and full report detail in admin',
    pt: 'Feedback: limite, deduplicação, agrupamento e detalhe completo no painel',
  },
  summary: {
    es: 'El feedback tiene límite propio de 5 por hora por cliente, no duplica reportes abiertos iguales y se agrupa por mensaje y página en /admin. Si lo envía una persona con sesión, el detalle muestra su perfil y la actividad de su cuenta; además incluye últimas acciones, captura de pantalla, comentarios internos, enlaces de contacto/página y el header del panel sigue la isla del design system.',
    en: 'Feedback has its own limit of 5 per hour per client, does not duplicate identical open reports and is grouped by message and page in /admin. When sent by a signed-in person, the detail shows their profile and account activity; it also includes recent actions, a screenshot, internal comments, contact/page links, and the admin header now follows the design-system island.',
    pt: 'O feedback tem limite próprio de 5 por hora por cliente, não duplica relatos abertos iguais e é agrupado por mensagem e página no /admin. Quando enviado por uma pessoa com sessão, o detalhe mostra seu perfil e a atividade da conta; também inclui últimas ações, captura de tela, comentários internos, links de contato/página, e o cabeçalho do painel segue a ilha do design system.',
  },
  notes: [
    {
      es: 'Interno: `POST /api/feedback` usa `FEEDBACK_LIMIT` (balde `fb`, 5/hora) y asocia `user_id` solo desde la cookie de sesión; `openDuplicate()` deduplica por mensaje, URL y usuario. El widget manda `context` (acciones, viewport, scroll, título) y `screenshot` JPEG que la API recodifica a WebP en `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` suma `user` (handle, nombre y actividad desde tablas de cuenta, sin correo ni sync), `context`, `screenshot_url` y `comments`; `POST /api/admin/feedback/:id/comments` y `GET /api/admin/feedback/:id/screenshot` quedan detrás de la sesión de admin. El panel agrupa en `feedbackGroups.ts`, abre `FeedbackDetail.tsx` y usa `LazyMotion` en `admin/main.tsx`.',
      en: 'Internal: `POST /api/feedback` uses `FEEDBACK_LIMIT` (`fb` bucket, 5/hour) and attaches `user_id` only from the session cookie; `openDuplicate()` dedupes by message, URL and user. The widget sends `context` (actions, viewport, scroll, title) and a JPEG `screenshot` that the API re-encodes to WebP in `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` adds `user` (handle, name and activity from account tables, never email or sync), `context`, `screenshot_url` and `comments`; `POST /api/admin/feedback/:id/comments` and `GET /api/admin/feedback/:id/screenshot` stay behind the admin session. The dashboard groups in `feedbackGroups.ts`, opens `FeedbackDetail.tsx` and uses `LazyMotion` in `admin/main.tsx`.',
      pt: 'Interno: `POST /api/feedback` usa `FEEDBACK_LIMIT` (balde `fb`, 5/hora) e associa `user_id` só pelo cookie de sessão; `openDuplicate()` deduplica por mensagem, URL e usuário. O widget envia `context` (ações, viewport, scroll, título) e `screenshot` JPEG que a API recodifica para WebP em `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` soma `user` (handle, nome e atividade das tabelas de conta, sem e-mail nem sync), `context`, `screenshot_url` e `comments`; `POST /api/admin/feedback/:id/comments` e `GET /api/admin/feedback/:id/screenshot` ficam atrás da sessão de admin. O painel agrupa em `feedbackGroups.ts`, abre `FeedbackDetail.tsx` e usa `LazyMotion` em `admin/main.tsx`.',
    },
  ],
  issues: [238, 240],
  where: {
    view: 'changelog',
    check: {
      es: 'En /admin → Feedback, abrí un reporte enviado con sesión: se ven perfil, actividad, últimas acciones, captura y comentarios. Los repetidos siguen agrupados con el disclosure de la casa y el header usa la isla.',
      en: 'In /admin → Feedback, open a report sent while signed in: profile, activity, recent actions, screenshot and comments are shown. Repeated reports stay grouped with the house disclosure and the header uses the island.',
      pt: 'Em /admin → Feedback, abra um relato enviado com sessão: perfil, atividade, últimas ações, captura e comentários aparecem. Os repetidos continuam agrupados com o disclosure da casa e o cabeçalho usa a ilha.',
    },
  },
}
