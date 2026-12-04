# Correcciones 2026-12-04 · v0.23.0

Segunda tanda sobre la ficha `/empleo/<id>` y el modal: lugar de trabajo,
duración del cargo y leyes enlazadas.

Leyenda: `[ ]` pendiente · `[~]` parcial · `[x]` hecho y verificado.

## Ficha `/empleo/<id>`

- [x] Bloque "Dónde se trabaja": la línea `Lugar:` / `Dirección:` /
      `Ubicación:` / `Sede:` sale de la descripción, se muestra aparte y enlaza a
      OpenStreetMap (verificado en 375 px, claro y oscuro)
- [x] Desenfoque escalonado detrás de "Postularme" (cinco capas, 1 a 16 px)
- [x] Etiqueta y valor centrados en los pares "Etiqueta: valor"
- [~] Distancia, tiempo y precio de traslado (bus, Uber, auto): solo está el
  enlace al mapa; falta decidir la fuente de rutas y tarifas

## Modal (SPA)

- [x] Chip "Duración" cuando la oferta la declara ("12 meses en carácter…",
      "Duración: 2 años"), con la fecha en que terminaría si se empieza hoy o el
      rango hasta el cierre de la convocatoria; no confunde "6 meses de
      experiencia" (tests)
- [x] "Ley N°19.996 de 3 de noviembre de 2021" enlaza a su texto en IMPO
      (`/bases/leyes/<número>-<año>`, respuesta 200 verificada)
- [~] Leyes sin año ("Ley N°19.121 art. 8") no se enlazan: la dirección de IMPO
  necesita el año

## Pendiente (necesita datos o decisión)

- [ ] Sueldo frente a la media del país y del sector (la del sector sale del
      feed; la del país necesita una fuente externa)
- [ ] Sueldo proyectado por IPC (serie del INE)
- [ ] Confianza de la empresa y opiniones públicas (falta definir la fuente)
- [ ] Detectar desde la ficha si el usuario ya usa JobIt (hoy solo vive en la SPA)
