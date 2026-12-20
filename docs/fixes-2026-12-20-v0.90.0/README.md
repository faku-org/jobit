# Anotaciones 2026-12-20 · v0.90.0

Lote de mejoras de producto que habían quedado pendientes de las anotaciones
del 16/12 (issues [#265](https://github.com/faku-org/jobit/issues/265),
[#266](https://github.com/faku-org/jobit/issues/266),
[#267](https://github.com/faku-org/jobit/issues/267),
[#270](https://github.com/faku-org/jobit/issues/270) y
[#272](https://github.com/faku-org/jobit/issues/272) parte 2). Se tilda solo lo
verificado con tests o en el navegador; `typecheck`, `lint`, `format:check`,
`test` y `build` en verde en cada rama.

Los PRs están apilados: #283 → #286 → #288 y #284 → #287; #285 incluye #283.
Orden de merge probado sin conflictos: #285, #284, #287, #286, #288.

## Plataforma

- [x] Treg: clave por defecto con cupo diario por cuenta y gancho de plan
      premium (anotación 5, [#265](https://github.com/faku-org/jobit/issues/265),
      PR [#283](https://github.com/faku-org/jobit/pull/283)). Relay con
      `TREG_DEFAULT_TOKEN` solo para sesión de usuario y sin clave propia, cupo
      `TREG_DEFAULT_DAILY_LIMIT` / `TREG_PREMIUM_DAILY_LIMIT`, tabla
      `treg_usage`, `user_plans` + admin, estado `GET /api/fuentes/treg/status` y
      cupo/premium en Configuración → Fuentes. Verificado con tests API/web y
      Chromium real; pendiente llamada real a `treg.to` con token de producción
      y cobro real del plan (queda el enganche `grantUserPlan`).
- [x] Fuentes: proveedores faltantes y base para modo internacional (anotación
      6, [#266](https://github.com/faku-org/jobit/issues/266),
      PR [#285](https://github.com/faku-org/jobit/pull/285)). Gallito Luis como
      fuente del worker (sitemap + JSON-LD, `JOBIT_GALLITO_MAX`), evaluación
      documentada de LinkedIn/Indeed/Glassdoor/etc., `JOBIT_COUNTRY` /
      `JOBIT_COUNTRIES`, cobertura por fuente, selección de fuentes y allowlist
      del proxy Treg por país, y filtro/nota de país en Configuración → Fuentes.
      Verificado con fixtures + fetch real de 2 avisos, `check`/`build` y
      allowlist; pendiente corrida completa del worker con Gallito real y país
      distinto de UY extremo a extremo.

## Producto

- [x] Test de autoconocimiento separado en secciones elegibles (gente, equipo,
      orden, presión, ideas), con progreso por sección, retomar avance y
      resultados parciales honestos; se aclara que completar más suma
      (anotación 7, [#267](https://github.com/faku-org/jobit/issues/267),
      PR [#284](https://github.com/faku-org/jobit/pull/284)). Verificado en
      navegador con capturas desktop y mobile; tests de `selfTest` y `radar`.
- [x] Onboarding v2: Ether acompaña el recorrido, se mueve alrededor de la
      tarjeta según la fase, comenta cada paso y reacciona a lo contestado;
      mapa de pasos en escritorio ancho, foco al título, modo quieto con
      «Reducir movimiento» (anotación 12, parte 2,
      [#272](https://github.com/faku-org/jobit/issues/272),
      PR [#287](https://github.com/faku-org/jobit/pull/287)). Frases escritas
      de antemano (es/en/pt), sin red ni persistencia nueva. Verificado en
      Chromium real desktop 1440×900 y mobile 390×844 con capturas antes/después.

## Búsqueda y asistente

- [x] Ctrl+K: paleta global con comandos de navegación, búsqueda semántica de
      ofertas con debounce/cancelación (`GET /api/search`) y Ether como
      asistente en cuentas con plan premium (`GET /api/ether/status`,
      `POST /api/ether/ask`, aviso de Anthropic con consentimiento, cupo diario
      y conversación efímera) (anotación 10,
      [#270](https://github.com/faku-org/jobit/issues/270), backend
      PR [#286](https://github.com/faku-org/jobit/pull/286) y web
      PR [#288](https://github.com/faku-org/jobit/pull/288)). Verificado con
      tests API/web y Chromium real (stubs HTTP para embedder y Anthropic);
      pendiente contra proveedor real con embedder y clave configurados. La
      expansión de Ether a empleadores, empresas, servicios y emprendedores
      queda documentada en `docs/ether.md` como siguiente paso.
