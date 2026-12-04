# Correcciones 2026-12-04 · v0.26.0

Cuarta tanda sobre la ficha `/empleo/<id>`: mapa opcional y enlaces de
traslado en "Dónde se trabaja". Apilada sobre la tanda 3 (v0.24.0); la 0.25.0 es
del geocodificado del feed (`job.geo`), que acá se lee como opcional.

Leyenda: `[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## Mapa

- [x] Componente de mapa copiado a mano de mapcn (MIT) en
      `web/src/components/map/Map.tsx`, con origen y licencia en la cabecera,
      recortado a mapa + marcador + zoom y adaptado a los tokens de `theme.css`
- [x] Dependencia nueva: `maplibre-gl` (nada más; no se instaló shadcn)
- [x] El mapa no carga solo: "Ver en el mapa" es un botón y su clic importa el
      chunk (`islands/job-map.tsx`). Sin clic, la pestaña de red muestra solo los
      dos archivos de la isla, ninguna request a terceros (verificado)
- [x] Al clic salen requests a `basemaps.cartocdn.com` y
      `tiles.basemaps.cartocdn.com`; el worker de MapLibre sale de nuestro propio
      build (mapcn lo bajaba de unpkg.com: se cambió)
- [x] Aviso "El mapa se carga desde CARTO/OpenStreetMap solo si lo abrís" junto al
      botón; la atribución de OSM y CARTO queda a la vista dentro del mapa
- [x] Estilo oscuro de CARTO con el sistema oscuro (la ficha sigue a
      `prefers-color-scheme`); segundo clic oculta y muestra el mapa sin volver a
      pedir tiles
- [x] Se despliega a todo el ancho de la fila de `.facts` (375 px y escritorio,
      claro y oscuro)

## Estados del bloque

- [x] Con `geo` y la isla: botón de mapa + Cómo llegar + En auto + Pedir un Uber
- [x] Con `geo` y sin isla (sin build): enlace a OpenStreetMap con el punto
- [x] Con dirección y sin `geo`: enlace a OpenStreetMap + Cómo llegar + En auto;
      sin mapa propio ni Uber
- [x] Sin `geo`, sin dirección y sin ciudad ni departamento (empresa
      confidencial): "Sin ubicación publicada", sin nada que ofrecer
- [~] Con ciudad o departamento y sin dirección no se agrega el bloque (ya está en
  la cabecera): decisión mía, no estaba en el pedido
- [x] Un `geo` fuera de rango o mal formado se ignora

## Traslado

- [x] "Cómo llegar": Google Maps `dir/?api=1&destination=…&travelmode=transit` y
      "En auto" con `driving`; destino por coordenadas o por la dirección
- [x] "Pedir un Uber": enlace universal con `pickup=my_location` y el destino en
      el punto, solo con `geo`
- [x] Todo con `rel="noopener noreferrer"`, `target="_blank"` e ícono de enlace
      externo; las URL salen escapadas (tests en `api/src/place.test.ts`)

## Pendiente

- [ ] Probar con `geo` real cuando entre el geocodificado del feed (se probó con
      un `geo` inyectado en una copia del feed)
