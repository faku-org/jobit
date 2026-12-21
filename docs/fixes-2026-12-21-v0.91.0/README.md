# Fixes 2026-12-21 · v0.91.0

Audit OpenAEO de JobIt (issue [#332](https://github.com/faku-org/jobit/issues/332)).
JobIt no apareció en 0/120 respuestas de descubrimiento y 14/25 respuestas de marca
lo confundieron con otro producto; la portada no tenía texto en el HTML crudo y
`/pricing` daba 404. Se tilda solo lo verificado con tests o en el navegador.

`bun run check` en verde (api 1604, web 1216, worker 312, mcp 12; 0 fail) y
`bun run build` OK (el `index.html` buildeado tiene 955 caracteres de texto en
`#root` sin JS).

## AEO crítico

- [x] **1. Portada sin texto en el HTML crudo ([#345](https://github.com/faku-org/jobit/issues/345)).**
      `web/index.html` mete el contenido inicial dentro de `#root` (H1, definición de
      JobIt Uruguay, desambiguación, fuentes y enlaces indexables); React lo reemplaza
      al montar. Título, descripción y JSON-LD con `Organization` (`alternateName`,
      `disambiguatingDescription`). Verificado en `web/dist/index.html` y con
      `api/src/pages/aeo.test.ts`.
- [x] **2. Colisión de marca JobIt ([#346](https://github.com/faku-org/jobit/issues/346)).**
      Página `/que-es-jobit` server-rendered con definición, qué no es (usejobit.com,
      jobitt.com, jobit.com.ar) y FAQ; `llms.txt` desambigua; enlaces desde el pie y
      el sitemap. Verificado en tests de SEO del sitemap.
- [x] **3. `/pricing` 404 ([#341](https://github.com/faku-org/jobit/issues/341)).**
      Página `/precios` con qué es gratis y qué está en preparación; `/pricing`
      redirige 301 a `/precios` (API y nginx). Verificado en `seo-audit.test.ts`.
- [x] **4. Páginas de preguntas del comprador ([#343](https://github.com/faku-org/jobit/issues/343)).**
      `/trabajo-sin-experiencia`, `/primer-empleo`, `/trabajo-para-estudiantes`,
      `/trabajo-part-time` y `/llamados-publicos`, con ofertas del feed, FAQ y CTA a
      la app filtrada. Verificado en `aeo.test.ts` y `seo-audit.test.ts`.
- [x] **5. Comparativas y alternativas ([#340](https://github.com/faku-org/jobit/issues/340)).**
      `/comparativas` y páginas JobIt vs BuscoJobs, Computrabajo, Gallito y
      alternativas a BuscoJobs, con hechos verificables, enlaces `nofollow` y FAQ.
      Verificado en `aeo.test.ts` y `seo-audit.test.ts`.
- [x] **6. JSON-LD ([#344](https://github.com/faku-org/jobit/issues/344)).**
      `FAQPage` en preguntas del comprador, `/que-es-jobit`, `/precios` y
      comparativas; `ItemList` en listados (`/rubro`, `/departamento`, `/puesto`) y
      páginas de preguntas. Verificado por el test de SEO que parsea todos los
      bloques JSON-LD del sitemap.
- [~] **7. Terceros ([#342](https://github.com/faku-org/jobit/issues/342)).**
  Kit de outreach completo en `docs/aeo/outreach.md`: destinos citados por los
  motores, contactos verificados (con lo dudoso marcado «verificar a mano»),
  mensajes listos por destino y tabla de seguimiento. **Pendiente el envío
  manual de Faku.**
- [x] **8. Medición y repetición ([#339](https://github.com/faku-org/jobit/issues/339)).**
      Runbook en `docs/aeo/README.md`, audit guardado en `docs/aeo/2026-12-21/` y
      pasos para repetir las mismas preguntas con `score_answers.py`; guía de
      medición compatible con la Zero Data Policy (sin cookies ni identificadores).
