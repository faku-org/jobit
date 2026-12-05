# Fixes 2026-12-05 · v0.50.0

Lote de correcciones de la app web (las páginas de marca van en otra rama).
`[x]` hecho y verificado en el navegador o con tests · `[~]` parcial.

## Guardadas

- [x] **5. Comparar.** Guardadas tiene el botón "Comparar" (con 2+ guardadas): casillas
      "Elegir" en cada tarjeta, tope de 4 (`MAX_COLUMNS`), barra con "Comparar (n)" y
      "Cancelar". Abre la vista `salary` en el Comparador con solo las elegidas
      (sin modal); volver deja la selección. Verificado en 1366 oscuro con dos ofertas
      con sueldo. Lógica pura en `lib/compareSelection.ts` (tests).
  - [ ] Las ofertas sin sueldo en pesos se pueden elegir y quedan afuera del
        Comparador (lo avisa); deshabilitarlas en la casilla es una mejora aparte.
  - [ ] `?view=salary&area=compare` no existe: la selección vive en estado de App.

## Aura

- [x] **7. Trazo parejo y squircle.** Causa: `.aura-glass-blur` no heredaba el radio,
      así que el marco quedaba cuadrado bajo el recorte redondeado y se adelgazaba en las
      esquinas. Ahora el marco es un `border` de 7px (radio interior concéntrico) y
      `corner-shape` squircle global lo cubre; sin soporte queda parejo con esquina
      redonda común. Verificado con un aura de prueba en 1366 (cerca de la esquina).
  - [~] El relleno del marco es opaco: el resplandor hacia adentro es el del desenfoque,
    no el de antes. Mirar en un `JobFit` real.

## Móvil

- [x] **8. Barra inferior.** `MobileTabBar` (debajo de `md`): las pestañas del tablero,
      se esconde al bajar y vuelve al subir (`useScrollHidden`, umbral 8px, siempre
      visible cerca del tope), con reduced motion solo cambia la opacidad, safe area
      abajo y reserva fija de alto en la página (sin salto). Verificado en 375.
- [x] **8. Filtros siempre a mano.** Botón fijo arriba a la derecha (`MobileFilterButton`)
      que lleva a la barra de filtros, con punto si hay filtros. La isla le deja el lugar
      (`reserveEnd`) para no taparse con Preferencias. Verificado en 375.
  - [ ] Safe area en un iPhone instalado: no hay dispositivo para probarlo.

## Servicios

- [x] **9. Ocultos hasta encenderlos a mano.** `VITE_SERVICES_ENABLED` (en tiempo de
      build, apagado salvo `true`): sin pestaña, `?view=services` y `?service=` caen en
      Ofertas, sin enlaces ni sección en la Ayuda. Verificado: apagado, 3 pestañas;
      encendido, aparece Servicios. Documentado en `web/.env.example` y `docs/web.md`.
  - [ ] El panel de admin (`admin/Services*`) y el modo embed siguen: no son la
        superficie pública.

## Mercado

- [x] **10a. Hover.** La tendencia diaria no tenía hover: ahora el punto activo es el más
      cercano al puntero (`nearestIndex`, con tests; mouse, toque y teclado). La torta de
      rubros resalta la tajada bajo el puntero y muestra porcentaje y cantidad en el
      centro (verificada en el navegador). La tendencia no se pudo ver en el navegador:
      el tablero local no tiene histórico.
- [x] **10b. Mapa de calor.** Departamentos de Uruguay en la sección Zonas, con ranking al
      lado y leyenda por cuantiles. Geometría real de geoBoundaries (ODbL, derivada de
      OpenStreetMap) simplificada con `web/scripts/uruguay-shapes.ts` y embebida en
      `lib/uruguay.ts`: sin CDN ni tiles. Claro y oscuro verificados.
- [x] **10c. Filtro por rubro.** Barra de rubros arriba de Mercado: filtra resumen, gráficos,
      tablas, mapa y descargas (`/api/market?category=<slug>`). Verificado con Tecnología
      (33 ofertas).
  - [ ] El análisis (`?view=analyst`: serie diaria y rubros que se movieron) sigue siendo
        nacional.
  - [ ] Textos de Market/Analyst anteriores a este lote siguen como literales en español.

## Conformidad con el Design System

Spec: [artefacto del Design System de JobIt](https://claude.ai/artifact/KG68t7YxLmkF58Dzv59ojR).

- [x] Aura: radio por `--aura-radius` (prop `radius`), squircle x1,6 con `@supports`, superficie interior `--aura-corner` (5px) más redonda. Verificado: 25,6px afuera, 30,6px adentro, `superellipse(2)`.
- [x] TabBar: flotante (12px, área segura, radio 26), ítems de 48px, pastilla `wash` e ícono `brand`; sigue al scroll 1:1 y se asienta por proyección de velocidad (`useScrollFollow`, tests). Verificado en 375.
- [x] Mapa: cinco pasos `brand-100/300/500/700/900` por raíz cuadrada del máximo, `wash` sin datos, borde `surface` 0,9px, activo con borde `ink` arriba, detalle (valor, parte del país, puesto) con `aria-live`, atribución OpenStreetMap/ODbL visible.
- [x] Barras y torta: las demás bajan a 0,45 al pasar por una; botón de filtros con el conteo de filtros activos.
- [ ] Desvío: el asentamiento de la barra usa una curva CSS, no el resorte `spring-island`; el cometa del aura sigue con keyframes (no hay helper de resortes en la app).
- [ ] Desvío: el botón de filtros sigue fijo arriba a la derecha, al lado de la isla, y lleva a la barra de filtros en la página; no está dentro de la isla ni abre un Sheet.
- [ ] Desvío: gráficos sin tooltip de tarjeta ni navegación con flechas en barras/torta (sí en la tendencia); el mapa sigue siendo SVG propio, no mapcn/MapLibre; navegación con flechas del mapa pendiente (Tab recorre los departamentos).
