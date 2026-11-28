# Fixes 2026-11-28 · v0.16.0

Primer lote de issues abiertos. Al auditarlos contra `develop` casi todo ya
estaba entregado en PRs anteriores y el issue quedó abierto sin chequear sus
criterios. Este lote verifica cada uno contra el código y el navegador, y cierra
los huecos que quedaban (todos en #34).

`[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## Búsqueda y empresas

- [x] #47 Atajos de búsqueda (`@empresa`, `puesto:`, `ubicacion:`, `rubro:`,
      `nivel:`, `modalidad:`, `jornada:`, `sueldo:`, `sin-experiencia`, `dias:`).
      Ya en #49. Verificado en el navegador: `?q=soporte @urudata` muestra el
      chip "empresa: urudata" y el botón `?` de ayuda; tests de
      `web/src/lib/search.test.ts` en verde.
- [x] #45 Empresas: filtro por rubro y experiencia, stand por marca. Ya en #46 y
      #64. Verificado: `/sitemap.xml` lista `/empresa/<slug>`, la página emite
      JSON-LD `Organization`, `GET /api/empresas` responde, y `WorkedBadge` marca
      la oferta sin filtrar. Queda fuera del criterio un aviso "¿Ya trabajaste
      en X?" al cargar una empresa en el CV: el perfil no guarda empresas por
      experiencia, así que no hay dónde dispararlo; se retoma si el CV las
      estructura.

## Móvil

- [x] #37 Modal en teléfono. Ya en #57. Verificado a 375×812: la ficha usa
      `92dvh` (la barra del navegador no la comprime), el pie es un pill
      flotante y no hay scroll horizontal.

## Seguimiento

- [~] #73 Paso 1 (notas por postulación y `.ics` con recordatorio) ya en #78.
  Queda abierto el paso 2: Google Calendar, Outlook, enlace a AhiVoy y probar
  el `.ics` en Google Calendar, Outlook e iOS (requiere dispositivos).

## Legales y datos

- [x] #34 Términos, privacidad y Zero Data Policy escrita.
  - [x] `web/privacidad.html`: duración de la sesión (30 días), qué pasa con las
        reseñas al borrar la cuenta, "los eventos siguen sin identificador",
        eventos de Servicios y registro del servidor tal cual queda.
  - [x] Nueva sección 13 "La política, punto por punto": cada punto apunta al
        archivo que lo implementa.
  - [x] `web/terminos.html`: quién responde por un servicio, que JobIt no
        interviene en el trato ni el cobro, qué se modera y cuándo se suspende.
  - [x] `deploy/nginx.conf`: el `access_log` pasa a `jobit_anon` (IP truncada,
        ruta sin query, sin user agent). Es el agujero del issue. La retención
        queda documentada en `deploy/README.md` (logrotate del host). No se
        pudo probar `nginx -t` acá: lo corre el deploy y revierte si falla.
  - [ ] Correlación opt-in con id seudónimo: no se implementa; la política dice
        que no existe. Va en un issue aparte si se decide.
- [x] #32 Métricas de servicios sin `user_id`. Ya en #58. Verificado: el esquema
      de `POST /api/events` solo acepta `service_search`, `service_view` y
      `service_contact` con campos recortados y sin usuario; el panel
      (`Usage.tsx`) trae el corte de servicios.

## CLI y contenido

- [x] #13 Vista RAW y #14 CLI. Ya en el trabajo de `raw.ts` y `cli.ts`.
      Verificado: `Accept: text/plain` sobre `/api/jobs` y `GET /api/cli?q=...`
      devuelven texto plano; sin `Accept`, JSON. nginx reescribe `/` para curl.
- [x] #4 Ejercicios al confirmar la postulación. Ya en #40 (`PracticeDialog`).
      Verificado `GET /api/content?kind=faq,exercise` con contenido.
- [x] #3 Preguntas frecuentes y habilidades por rubro. Ya en #61 y #42.
      Verificado: `/entrevista/tecnologia` sale con `FAQPage`.
