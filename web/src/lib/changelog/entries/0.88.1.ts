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
    es: 'El feedback tiene límite propio de 5 por hora por cliente, no duplica reportes abiertos iguales y vive en un tablero kanban por estado (Abierto, En curso, Resuelto, Descartado) agrupado por mensaje y página en /admin. El detalle se separa en Reporte, Contexto, Persona y Comentarios; incluye perfil y actividad de la cuenta con sesión, últimas acciones, captura ampliable de la ventana visible, comentarios internos, enlaces de contacto/página y el header del panel sigue la isla del design system.',
    en: 'Feedback has its own limit of 5 per hour per client, does not duplicate identical open reports and lives in a status kanban board (Open, In progress, Resolved, Dismissed) grouped by message and page in /admin. The detail is split into Report, Context, Person and Comments; it includes profile and account activity when signed in, recent actions, an expandable screenshot of the visible viewport, internal comments, contact/page links, and the admin header follows the design-system island.',
    pt: 'O feedback tem limite próprio de 5 por hora por cliente, não duplica relatos abertos iguais e fica em um quadro kanban por status (Aberto, Em andamento, Resolvido, Descartado) agrupado por mensagem e página no /admin. O detalhe é separado em Relato, Contexto, Pessoa e Comentários; inclui perfil e atividade da conta com sessão, últimas ações, captura ampliável da janela visível, comentários internos, links de contato/página, e o cabeçalho do painel segue a ilha do design system.',
  },
  notes: [
    {
      es: 'Interno: `POST /api/feedback` usa `FEEDBACK_LIMIT` (balde `fb`, 5/hora) y asocia `user_id` solo desde la cookie de sesión; `openDuplicate()` deduplica por mensaje, URL y usuario entre estados activos. Estados: `open`, `in_progress`, `resolved`, `dismissed`. El widget manda `context` (acciones, viewport, scroll, título) y `screenshot` JPEG de la ventana visible que la API recodifica a WebP en `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` suma `user` (handle, nombre y actividad desde tablas de cuenta, sin correo ni sync), `context`, `screenshot_url` y `comments`; `POST /api/admin/feedback/:id/comments` y `GET /api/admin/feedback/:id/screenshot` quedan detrás de la sesión de admin. El panel agrupa en `feedbackGroups.ts`, muestra columnas por estado, abre `FeedbackDetail.tsx` con pestañas y lightbox de captura, y usa `LazyMotion` en `admin/main.tsx`.',
      en: 'Internal: `POST /api/feedback` uses `FEEDBACK_LIMIT` (`fb` bucket, 5/hour) and attaches `user_id` only from the session cookie; `openDuplicate()` dedupes by message, URL and user among active statuses. Statuses: `open`, `in_progress`, `resolved`, `dismissed`. The widget sends `context` (actions, viewport, scroll, title) and a viewport JPEG `screenshot` that the API re-encodes to WebP in `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` adds `user` (handle, name and activity from account tables, never email or sync), `context`, `screenshot_url` and `comments`; `POST /api/admin/feedback/:id/comments` and `GET /api/admin/feedback/:id/screenshot` stay behind the admin session. The dashboard groups in `feedbackGroups.ts`, shows status columns, opens `FeedbackDetail.tsx` with tabs and screenshot lightbox, and uses `LazyMotion` in `admin/main.tsx`.',
      pt: 'Interno: `POST /api/feedback` usa `FEEDBACK_LIMIT` (balde `fb`, 5/hora) e associa `user_id` só pelo cookie de sessão; `openDuplicate()` deduplica por mensagem, URL e usuário entre status ativos. Status: `open`, `in_progress`, `resolved`, `dismissed`. O widget envia `context` (ações, viewport, scroll, título) e `screenshot` JPEG da janela visível que a API recodifica para WebP em `data/feedback` (`FEEDBACK_DIR`). `GET /api/admin/feedback` soma `user` (handle, nome e atividade das tabelas de conta, sem e-mail nem sync), `context`, `screenshot_url` e `comments`; `POST /api/admin/feedback/:id/comments` e `GET /api/admin/feedback/:id/screenshot` ficam atrás da sessão de admin. O painel agrupa em `feedbackGroups.ts`, mostra colunas por status, abre `FeedbackDetail.tsx` com abas e lightbox de captura, e usa `LazyMotion` em `admin/main.tsx`.',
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
