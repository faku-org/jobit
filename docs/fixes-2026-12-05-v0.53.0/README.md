# Fixes 2026-12-05 · v0.53.0

Lote de correcciones móviles (debajo de `md`), a partir de capturas de iPhone.
`[x]` hecho y verificado en el navegador o con tests · `[~]` parcial.

## Header

- [x] **1. Filtros dentro de la isla.** Sale el botón fijo `MobileFilterButton` y pasa a
      ser una píldora en `DynamicIsland` con ícono, texto "Filtros" y contador de activos.
      Solo debajo de `md`, solo en las listas con barra de filtros y oculta mientras hay una
      oferta abierta (no puede descartarla). Lleva a `FILTERS_ANCHOR_ID` como antes.
      (Superado por el 5: la píldora abre la hoja de filtros y el ancla ya no existe.)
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

## Tablero

- [x] **5. Filtros colapsados debajo de `md`.** La barra muestra solo el buscador y una
      fila desplazable con los filtros activos, cada uno con su X para quitarlo. Los
      selectores y las pastillas de alternar pasan a una hoja inferior "Filtros" con
      "Limpiar" y "Ver N ofertas". La píldora de la isla abre esa hoja (ya no baja al
      ancla) y su contador son los filtros activos. En escritorio no cambia.
  - [x] Buscador en el teléfono con placeholder corto ("Puesto o empresa") para que no
        se corte en 375px; el texto completo de ayuda queda como estaba.
  - [x] Hoja con foco atrapado, Esc y clic afuera, foco de vuelta al abrir, y safe area abajo.
- [x] **6. Acciones de la tarjeta con 44 px.** Debajo de `md` compartir, guardar y ocultar
      llegan a `min-h-11 min-w-11`, y las acciones bajan a su propia fila para que el título
      no quede angosto. "Ocultar" / "Restaurar" tiene texto visible en el teléfono; el
      nombre accesible pasa a "Ocultar oferta" para que contenga la etiqueta visible.
  - [x] Medidas con `getBoundingClientRect` en 375px, en el navegador.

## Diseño

- [x] **7. Limpieza de slop.** Las etiquetas de sección en mayúsculas con tracking pasan a
      caso normal (`text-sm font-semibold`). El velo de `TotpQr` pasa a `bg-surface` sin
      desenfoque y el brillo del botón de `CvImport` pasa a `--shadow-hairline`.
  - [x] Mayúsculas que se conservan: badge BETA (`DynamicIsland`), código de vinculación de
        cuenta (`DeviceSyncSection`, es un código que se tipea) y encabezados de la tabla
        de datos de mercado (`Chart`, convención de tabla densa).
  - [x] Scanner de slop sin las reglas de estos tres archivos.
