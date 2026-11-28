# Fixes 28/11 (v0.17.0): análisis del mercado, métricas, panel de empresa, caché

Lote de seis issues, auditados primero contra `develop`. Convención: `[ ]`
pendiente, `[~]` parcial (con nota), `[x]` hecho y verificado (navegador o tests).

## #76 BuscoJobs: importar el CV, llevar el perfil, acuerdo — no hecho

- [ ] Verificar si BuscoJobs exporta el CV en PDF. **No verificable desde acá**:
      la función está detrás del login de candidato y una búsqueda pública no
      trae nada. No hace falta código para el caso bueno: `CvImport` lee
      cualquier PDF con texto, venga de donde venga.
- [ ] "Copiar para BuscoJobs". Pide el orden de sus formularios, que tampoco se
      pudo ver sin cuenta. Inventarlo sería afirmar algo falso, así que no se
      construyó. Cuando alguien con cuenta pase las capturas de los formularios,
      es un módulo chico sobre el perfil (#72).
- [ ] Contacto con BuscoJobs: es de Faku, no de código.

## #7 Vista analista del mercado — completo

- [x] `?view=analyst` ("Análisis del mercado"), vista propia con botón desde
      Mercado. Lee el histórico diario del worker (`/api/market/history`).
- [x] Serie de ofertas y de mediana de sueldo, con la recta proyectada a 14 días
      en trazo cortado y rotulada como extrapolación, no pronóstico. Con menos
      de 7 días de histórico dice que no alcanza para trazar tendencia.
- [x] Qué rubros se movieron en los últimos 30 días.
- [x] Contexto externo: ítems `context` del sistema de contenido, con su fuente
      y enlace. Arranca con tres fuentes oficiales (INE x2, BCU), URLs pedidas el
      28/11. Lo coyuntural (entrevistas, noticias, decisiones recientes) lo
      agrega quien cura: se suma un ítem en `worker/src/content/context.ts` o
      se trae con `bun run --cwd worker content`.
- Verificado: tests de la cuenta (`lib/analyst.test.ts`), de la serie
  (`market-history.test.ts`) y en el navegador con un histórico sintético de 30
  días (el real tenía una sola fila). Con datos reales se ve igual.

## #8 Métricas de uso — parcial

- Ya estaba: analítica propia (`Usage.tsx`, `usage.ts`, `metrics.ts`); PostHog
  descartado en `plan-implementacion.md`.
- [~] Google Search Console: `GET /api/admin/search-console` y tarjeta en
  Admin > Uso con las 25 consultas de más impresiones. Opcional y apagado
  sin `GSC_SITE_URL` + `GSC_SERVICE_ACCOUNT_FILE`. Probado con un Google
  simulado (firma RS256, token, consulta, caché, 403) y la tarjeta "apagado"
  en el navegador. **No se probó contra Google real**: falta que Faku cree
  la cuenta de servicio (`docs/search-console.md`). Una sola dimensión
  (consulta); páginas y países quedan para después.

## #15 Panel de empresa — completo

- Ya estaba: `/empresas`, perfil, correos verificados, 2FA, miembros, `/publicar`,
  sameAs (#51, #59, #60) y la ruta `PATCH /api/empresas/offers/:id`.
- [x] Aviso al admin: `ADMIN_NOTIFY_EMAIL` (opcional, apagado por defecto)
      manda un correo cuando se registra una empresa y cuando una oferta pasa a
      publicada. Solo nombre y enlace al panel. Probado en `notify.test.ts` y
      `empresas.test.ts` (no avisa sin correo, ni al editar una ya publicada).
- [~] Editar una oferta creada: botón "Editar" en cada fila de Mis ofertas, con
  el mismo formulario precargado. La API se prueba de punta a punta
  (todos los campos, sin tocar el estado); la pantalla pasa typecheck y
  **no se vio en el navegador** (hace falta una cuenta de empresa con 2FA
  real; no se armó para este lote).
- Descripción con formato (markdown) queda fuera: comentado en el issue.

## #10 BYOK para las funciones de IA — no hecho

- [ ] Hoy no hay ninguna función que llame a un modelo de lenguaje:
      `moderation.ts` son reglas, y los embeddings salen del modelo propio en el
      VPS. No hay dónde enchufar una clave. Se deja el diseño en el issue
      (clave solo en el navegador, un header por request, nunca guardada ni
      logueada) para cuando llegue la primera función.

## #12 Redis para cachear — parcial

- Medido antes de sumar la dependencia: el tablero ya cachea en memoria por
  mtime (`store.ts`, `feed.ts`) y no toca disco en el camino caliente. Redis ahí
  no gana nada.
- [~] `api/src/cache.ts`: caché con memoria siempre y Redis solo con
  `REDIS_URL` (cliente nativo de Bun). Si Redis cae, sigue con memoria.
  Primer uso real: el vector de cada consulta de búsqueda (una hora, por
  hash del texto normalizado), que ahorra un viaje al embedder si dos
  personas buscan lo mismo. Probado con Redis simulado y la ruta de
  búsqueda. **No se probó contra un Redis real**. El caché de respuestas
  de IA queda para cuando exista (#10).

## Notas

- Zero Data Policy: nada de esto suma datos por persona. Search Console y los
  avisos leen o mandan agregados al admin; la caché guarda hashes y vence.
  `privacidad.html` no se tocó (no choca con #100).
- Pendiente de revisar en el PR #98 (métricas de empresa): ambos tocan
  `api/src/empresas.ts` y `web/src/empresas/Offers.tsx`.
