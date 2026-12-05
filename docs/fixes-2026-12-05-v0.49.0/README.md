# Lote del 2026-12-05 · v0.49.0

Pedidos de Faku en una sola tanda. Issue: FAK-11.

## Esquinas

- [x] En escritorio vuelve el redondeo de siempre: el squircle de v0.36.0 se
      aplica solo debajo de `md` y con `pointer: coarse`.
- [x] En teléfono sigue la curva tipo iOS, y los círculos y píldoras
      (`rounded-full`) siguen redondos.

## Probar Maps y Exa en local sin gastar

- [x] `GEO_PROVIDER=fixture`: puntos de prueba alrededor de la capital de cada
      departamento, deterministas, con caché en memoria para no ensuciar la real.
- [x] `EXA_FIXTURE=1`: páginas de ejemplo para `discover:careers`, sin red ni
      costo.
- [x] Documentado en `docs/worker.md`, `docs/descubrimiento-empleos.md` y
      `worker/.env.example`.

## Páginas de marca

- [x] `/design`: principios, tokens con su rol, tipografía, esquinas y
      movimiento, accesibilidad y archivos de marca.
- [x] `/press`: una línea, un párrafo y la tabla de datos para citar.
- [x] `/investors`: tesis, producto construido, modelo de ingresos y alianzas.
- [x] `/contacto`: un correo con cuatro temas, sin formulario.
- [x] En el sitemap, en nginx, en el proxy de Vite y en el pie de todas las
      páginas.

## Contacto y pricing

- [x] Tarjeta de contacto en `?view=help`, con el mismo correo
      (`web/src/lib/contact.ts`).
- [x] `docs/pricing.md`: qué es gratis, qué se paga, planes, cómo se aplica del
      lado del servidor y lo que falta decidir.

## Pendiente de Faku

- [ ] Precio del Pro, bolsa por función y procesador de pagos
      (`docs/pricing.md`, "Qué falta decidir").
- [ ] Confirmar el correo de contacto: hoy `hola@wefaber.net`, en un solo lugar
      (`api/src/pages.ts` y `web/src/lib/contact.ts`).
