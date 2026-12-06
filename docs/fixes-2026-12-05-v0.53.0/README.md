# Fixes 2026-12-05 · v0.53.0

Lote de correcciones móviles (debajo de `md`), a partir de capturas de iPhone.
`[x]` hecho y verificado en el navegador o con tests · `[~]` parcial.

## Header

- [x] **1. Filtros dentro de la isla.** Sale el botón fijo `MobileFilterButton` y pasa a
      ser una píldora en `DynamicIsland` con ícono, texto "Filtros" y contador de activos.
      Solo debajo de `md`, solo en las listas con barra de filtros y oculta mientras hay una
      oferta abierta (no puede descartarla). Lleva a `FILTERS_ANCHOR_ID` como antes.
  - [x] Sin `reserveEnd`: la isla ya no deja lugar a un botón afuera.
  - [x] En 375px la marca, BETA, Filtros, novedades, ayuda y preferencias entran sin cortar.
        El tagline se oculta debajo de `sm`.

## Novedades

- [x] **2. Sin tarjetas dentro de tarjetas.** Las secciones (Para vos, Para arrancar,
      Cierres próximos, Del mercado) pierden el marco propio; quedan encabezado y ofertas
      directo debajo, separadas por un filete.

## Barra inferior

- [x] **3. Estilo de vidrio.** `MobileTabBar` usa fondo translúcido con `backdrop-blur-xl`,
      anillo fino `ring-ink/10` en lugar de `border-sky/50`, y la sombra de panel de la isla.
- [x] **3b. Velo de desenfoque.** Capa fija debajo de la barra (`pointer-events-none`,
      `backdrop-blur-md` con máscara que se desvanece hacia arriba) que se desvanece junto
      con la barra. Solo en las vistas donde la barra se muestra.
- [~] **4. Se oculta de verdad.** `useScrollFollow` calcula la distancia de ocultamiento
      con la geometría real (`hiddenDistance`: alto + borde inferior + safe area + margen de
      sombra) en vez de `offsetHeight + 24`, que dejaba asomar la barra en el iPhone.
      Tests en `useScrollFollow.test.ts`.
      Verificado en emulación (375x812, la barra oculta queda en top 828 > 812) y con tests;
      falta probarlo en un iPhone real instalado (standalone, safe area real).
