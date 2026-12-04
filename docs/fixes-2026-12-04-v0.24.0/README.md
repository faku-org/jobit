# Correcciones 2026-12-04 · v0.24.0

Tercera tanda sobre la ficha `/empleo/<id>`: lugar junto al cierre, texto de la
descripción legible e isla "En qué encajás". Caso de prueba:
`/empleo/19e36757728d`.

Leyenda: `[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## Lugar

- [x] "Dónde se trabaja" dentro de `.facts`, al lado del cierre (grilla
      `auto-fit`; apilado en 375 px, lado a lado en escritorio)
- [x] La dirección ya dicha en el bloque no se repite en la descripción; un
      "Dirección" suelto toma el valor de la línea siguiente
- [x] "De Lunes a Viernes de X a Y h" sale una sola vez, como "Atención: …"

## Texto de la descripción (ficha y modal)

- [x] Párrafos largos cortados cada 2 o 3 oraciones o ~280 caracteres, sin
      cortar en abreviaturas, iniciales, numerales ni horas (tests en
      `worker/src/description-text.test.ts`, `api` y `web`)
- [x] Línea que termina en ":" + líneas cortas sin punto = lista
- [x] URL entre paréntesis enlazada sin el `)`
- [x] Líneas repetidas exactas, una sola vez

## Isla "En qué encajás"

- [x] Entrada de Vite `job-island` (`web/src/islands/job.ts`) cargada con
      `<script type="module">`; sin perfil en `localStorage` no baja nada más
- [x] Con perfil monta `JobFit` en `#job-fit` (verificado en 375 px y escritorio,
      claro y oscuro, con y sin perfil)
- [x] La API resuelve el archivo con hash por el manifest de Vite; sin manifest
      la ficha sale sin isla (tests en `api/src/island.test.ts`)
- [x] La ficha no cambia: `color-scheme`, selección de texto y fondo intactos
- [~] Peso: ~2,4 KB sin perfil; con perfil ~118 KB gzip (React, motion, el
  catálogo de carreras y el aura). El catálogo (58 KB) entra por el perfil;
  separarlo de `readStored` lo bajaría

## Fuera de esta tanda

- [ ] Mapa (mapcn), colectivos y buscador con mapa estilo Airbnb
