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

## Lote 2 · feedback de ofertas directas y Ether (2026-12-20)

- [x] Ficha directa: las tarjetas de `.facts` («Cierre» y «Dónde se trabaja»)
      van en flujo vertical (arriba y abajo), sin dos columnas lado a lado ni
      altura desperdiciada — [#290](https://github.com/faku-org/jobit/issues/290),
      PR [#297](https://github.com/faku-org/jobit/pull/297). Verificado en
      Chromium real (escritorio y móvil) y `job-visual.test.ts`.
- [x] Botón de anotaciones disponible en todas las páginas (app y páginas
      directas/SSR), solo en desarrollo —
      [#294](https://github.com/faku-org/jobit/issues/294),
      PR [#299](https://github.com/faku-org/jobit/pull/299). Verificado en
      Chromium real sobre ficha, rubro, empresas y términos; HTML de producción
      sin el script dev.
- [x] Páginas directas como `/rubro/ventas` alineadas con la estética nueva —
      [#295](https://github.com/faku-org/jobit/issues/295),
      PR [#298](https://github.com/faku-org/jobit/pull/298). Verificado en
      navegador con capturas antes/después (escritorio y móvil).
- [x] Aura/glow al hover: el borde se diluye y aparece el aura con el trail;
      al salir, el borde vuelve con un fade + glow —
      [#296](https://github.com/faku-org/jobit/issues/296),
      PR [#300](https://github.com/faku-org/jobit/pull/300). Verificado en
      Chromium real con hover medido (reposo, hover y vuelta + reduced motion).
- [x] Kit: error WebGPU del orbe (`Canvas not configured`) en proyectos de
      Ether — [#73 (comentario)](https://github.com/wefaber/kit/issues/73#issuecomment-7894138638);
      fix en [wefaber/kit#75](https://github.com/wefaber/kit/pull/75) y bump a
      `@wefaber/orb` 0.9.2 en JobIt
      ([#302](https://github.com/faku-org/jobit/issues/302),
      PR [#303](https://github.com/faku-org/jobit/pull/303)). Verificado en
      Chromium real con `?dev=onboarding` sin `Canvas not configured`.

## Lote 3 · feedback de onboarding, carga y anotaciones (2026-12-20)

Los 7 PRs se probaron apilados en este orden sin conflictos: #318 → #319 → #320
→ #321 → #323 → #324 → #325. El stack completo pasa `bun run check` (API 1590,
web 1212, worker 299, MCP 12; 0 fallos) y `bun run build`; cada PR pasa también
su CI y fue verificado en Chromium real (escritorio 1440×900 y móvil 390×844)
con capturas antes/después en su PR.

### Fixes

- [x] Onboarding: Ether sigue al mouse, reacciona a clics y palabras con paths
      curvos, y el canvas no corta la animación al iniciar —
      [#304](https://github.com/faku-org/jobit/issues/304),
      PR [#324](https://github.com/faku-org/jobit/pull/324)
- [x] Importar PDF/CV: Ether aparece procesando, burbujas de lo extraído,
      resultado con perfil y se importa la foto —
      [#305](https://github.com/faku-org/jobit/issues/305),
      PR [#325](https://github.com/faku-org/jobit/pull/325)
- [x] Onboarding: el alto es responsive y anima el cambio entre pasos en vez de
      cambiar en seco — [#306](https://github.com/faku-org/jobit/issues/306),
      PR [#324](https://github.com/faku-org/jobit/pull/324)
- [x] Checkboxes con animación al marcarse —
      [#307](https://github.com/faku-org/jobit/issues/307),
      PR [#319](https://github.com/faku-org/jobit/pull/319)
- [x] Skeleton de carga con margen respecto del contenedor, sin pegarse al div —
      [#308](https://github.com/faku-org/jobit/issues/308),
      PR [#321](https://github.com/faku-org/jobit/pull/321)
- [x] La página mantiene alto fijo y el footer no sube de la nada —
      [#309](https://github.com/faku-org/jobit/issues/309),
      PR [#321](https://github.com/faku-org/jobit/pull/321)

### Anotaciones 2026-12-20 22:35

- [x] Onboarding: mostrar los siguientes 3 pasos y «Faltan N y estás listo»;
      altura del modal levemente menor —
      [#310](https://github.com/faku-org/jobit/issues/310),
      PR [#324](https://github.com/faku-org/jobit/pull/324)
- [x] Desplegable: aire para el primer y último ítem al abrir —
      [#311](https://github.com/faku-org/jobit/issues/311),
      PR [#320](https://github.com/faku-org/jobit/pull/320)
- [x] Aviso «Seguí bajando, hay más»: blur con mask en vez de recuadro sólido —
      [#312](https://github.com/faku-org/jobit/issues/312),
      PR [#324](https://github.com/faku-org/jobit/pull/324)
- [x] Marcas del formulario monocromáticas y sin fondo blanco según el design
      system — [#313](https://github.com/faku-org/jobit/issues/313),
      PR [#320](https://github.com/faku-org/jobit/pull/320)
- [x] Onboarding: QR centrado — [#314](https://github.com/faku-org/jobit/issues/314),
      PR [#324](https://github.com/faku-org/jobit/pull/324)
- [x] Header más liviano: unificar Preferencias, notificaciones y ayuda —
      [#315](https://github.com/faku-org/jobit/issues/315),
      PR [#323](https://github.com/faku-org/jobit/pull/323)
- [x] Checkmark del artículo más visible (hoy demasiado fino) —
      [#316](https://github.com/faku-org/jobit/issues/316),
      PR [#318](https://github.com/faku-org/jobit/pull/318)
- [x] Botón «Abre el 3 de febrero de 2027»: quitar el rectángulo dentro de otro —
      [#317](https://github.com/faku-org/jobit/issues/317),
      PR [#318](https://github.com/faku-org/jobit/pull/318)
