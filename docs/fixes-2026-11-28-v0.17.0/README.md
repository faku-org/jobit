# Fixes 28/11 (v0.17.0): análisis del mercado, métricas, panel de empresa, caché

Lote de seis issues, auditados primero contra `develop`. Convención: `[ ]`
pendiente, `[~]` parcial (con nota), `[x]` hecho y verificado (navegador o tests).

Fuera de este PR: #76 (depende de una cuenta de BuscoJobs y de un acuerdo con
ellos) y #10 (depende de que exista una función con LLM, #96). #8 queda con
`Refs`: espera las credenciales de Search Console.

## #76 BuscoJobs: importar el CV, llevar el perfil, acuerdo — fuera de este PR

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

## #8 Métricas de uso — parcial (`Refs`)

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
- [x] Editar una oferta creada: botón "Editar" en cada fila de Mis ofertas, con
      el mismo formulario precargado. Verificado en el navegador con una
      empresa de prueba real (registro, 2FA con código calculado del secreto,
      sesión): editar título y departamento guarda, no toca el estado
      (queda en borrador) y conserva la descripción. La API además tiene test
      de punta a punta.
- [x] Descripción con formato. Se reusa el dibujo de las ofertas de otras
      fuentes (`parseDescription` + `renderSpans`, componente `JobDescription`),
      sin formato nuevo ni `dangerouslySetInnerHTML`:
  - Se guarda texto plano con markdown liviano: `## Título`, `- ítem`,
    `**negrita**` (o `*negrita*`), enlaces y correos automáticos. El servidor
    solo unifica saltos de línea y saca caracteres de control; el HTML escrito
    a mano se guarda y se muestra como texto.
  - El parser compartido aprende `#`/`##`/`###` y `**negrita**`; no cambia
    cómo se leen las descripciones scrapeadas (sus tests siguen igual).
  - El formulario (descripción y requisitos) explica el formato y tiene
    "Vista previa" con el mismo componente que usa el tablero.
  - Verificado en el navegador: la vista previa del formulario y la ficha en
    el tablero público (empresa aprobada por admin, oferta publicada) muestran
    títulos, lista, negrita y enlaces; un `<b>…</b>` escrito en la descripción
    se ve literal y el DOM no tiene ningún `<b>`.
  - Tests: `description.test.ts` (títulos, negrita, offsets de resaltados
    después de `**`, HTML como texto), `offers.test.ts` (formato conservado,
    HTML guardado como texto, control fuera).

## #10 BYOK para las funciones de IA — fuera de este PR

- [ ] Hoy no hay ninguna función que llame a un modelo de lenguaje:
      `moderation.ts` son reglas, y los embeddings salen del modelo propio en el
      VPS. No hay dónde enchufar una clave. Depende de #96. Se deja el diseño
      en el issue (clave solo en el navegador, un header por request, nunca
      guardada ni logueada) para cuando llegue la primera función.

## #12 Redis para cachear — completo

- Medido antes de sumar la dependencia: el tablero ya cachea en memoria por
  mtime (`store.ts`, `feed.ts`) y no toca disco en el camino caliente. Redis ahí
  no gana nada.
- [x] `api/src/cache.ts`: caché con memoria siempre y Redis solo con
      `REDIS_URL` (cliente nativo de Bun). Primer uso real: el vector de cada
      consulta de búsqueda (una hora, por hash del texto normalizado), que
      ahorra un viaje al embedder si dos personas buscan lo mismo.
- [x] Probado contra un **Redis 7 real** levantado con Podman
      (`redis:7-alpine`), con la API local y un embedder falso que solo cuenta
      pedidos (no hay modelo real en esta máquina; el que se probó es Redis,
      no el embedder):
  - Escribe: tras la primera búsqueda hay una clave `qv:embeddinggemma-2:…`
    con TTL 3598 s y 4096 bytes (768 floats en base64).
  - Lee: repetir la consulta (también con otra capitalización) no vuelve al
    embedder; tras reiniciar la API (memoria vacía) tampoco: la lectura sale
    de Redis.
  - Cae: con Redis detenido las búsquedas siguen en 200 y vuelven a
    cachearse en memoria.
  - **Bug encontrado y corregido en la prueba**: con Redis caído, el cliente
    de Bun reintenta y la primera petición se colgaba; además, tras agotar
    reintentos queda cerrado para siempre. Ahora cada operación espera 250 ms
    como máximo, tras una falla se deja a Redis en paz 15 s, se descarta la
    conexión y la próxima prueba abre una nueva. Con la corrección: la primera
    búsqueda con Redis caído tarda 0,47 s (una sola vez), las siguientes
    0,2 s; al volver Redis, el siguiente intento escribe en el Redis nuevo.
    Tests en `cache.test.ts` (colgado, enfriamiento, aviso una vez por caída).
- El caché de respuestas de IA queda para cuando exista #10.

## Notas

- Zero Data Policy: nada de esto suma datos por persona. Search Console y los
  avisos leen o mandan agregados al admin; la caché guarda hashes y vence;
  la descripción de una oferta es texto de la empresa, no de una persona.
  `privacidad.html` no se tocó.
- En la prueba de #12 el puerto 8891 (el embedder por defecto de esta máquina)
  estaba libre y lo ocupé con el embedder falso unos minutos: otra herramienta
  local mandó pedidos ahí y los respondió el falso. Su contenido no se
  guardó (el log se borró) y el falso ya no corre.
