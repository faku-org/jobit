# Fixes 2026-12-14 · v0.87.2

Lote del dueño sobre la ficha de la oferta, la pantalla de armar el mensaje,
Novedades y el feedback de usuarios, marcado en el navegador. Se tilda solo lo
verificado en el navegador o con tests.

## Ficha de la oferta

- [x] «Ver cuánto te queda» alineado a la izquierda (luego de haberlo pedido a la derecha) y, si la oferta publica sueldo en pesos, el líquido estimado al lado con la última configuración de la calculadora
- [x] «Para prepararte»: el contenido sigue al puesto que nombra el título antes que al rubro del portal y suma siempre las preguntas generales de entrevista

## Armar mensaje

- [x] «Volver a la ficha» equilibrado con el título de la derecha: centrado contra el bloque y con el mismo alto que el botón de cerrar
- [x] «Falta tu nombre para poder mandarlo» se ve como enlace subrayado y casi no se nota: pasa a chip de advertencia
- [x] Vista previa con menos bordes y más libre: fuera el fondo y el borde lateral de la sección y el marco de la tarjeta
- [x] Plantilla: se ve el scrollbar del campo
- [x] En la vista previa, el destino/asunto va en un bloque aparte del mensaje (es metadato, no cuerpo)
- [x] Los adjuntos de la vista previa, como píldora pero con squircle
- [x] La plantilla, más amplia por defecto
- [x] La ayuda de adjuntos («Separalos con coma…»), corrida a la derecha hasta donde termina la curvatura del radio del campo

## General

- [x] Sin scrollbar visible en ningún lado (o uno custom): regla global en vez de utilitario por pantalla
- [x] «beta» en la marca, con mayúscula

## Novedades

- [x] Filtros, búsqueda, fecha y tipos en `view=changelog`
- [x] Quitar «¿Contratás? Publicá gratis» de esta sección: no tiene sentido acá

## Feedback de usuarios

- [x] El marcador de desarrollo pasa a ser el botón **Feedback** para cualquier usuario: tipo (problema / idea / otro), comentario, contacto opcional y marcar un elemento de la página
- [x] Los envíos van a `POST /api/feedback` y se guardan en SQLite (`feedback`), sin IP ni user agent
- [x] Se leen en `/admin` → pestaña **Feedback**, con marcar resuelto / reabrir (`GET`/`PATCH /api/admin/feedback`)
- [x] En desarrollo sigue disponible «Exportar JSON» del último envío
