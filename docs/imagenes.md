# Imágenes subidas

Toda imagen que entra al servidor pasa por un único pipeline
(`api/src/image.ts`, función `optimizeImage`) antes de guardarse. Hoy lo usan
el logo y el banner de empresa —incluido el logo que se baja solo del sitio de
la empresa (`api/src/logo.ts`)— y mañana lo van a reutilizar las imágenes de
posts o artículos, sin tocar el pipeline.

## Por qué

Antes el archivo se guardaba tal cual llegaba: solo se validaba el formato por
la cabecera. Eso tenía dos problemas:

- **Tamaño.** Una foto de cámara de varios megabytes se servía entera a cada
  visitante del directorio de empresas (unas 100 tarjetas por página).
- **Privacidad.** Un JPEG de foto lleva EXIF con GPS, número de serie de la
  cámara y fecha. Servir el archivo tal cual es publicar todo eso, contra la
  Zero Data Policy. Y de paso, atrás de una imagen válida podía venir basura
  pegada (archivos políglota) que también se servía tal cual.

## Qué hace el pipeline

En orden, para cada imagen:

1. Valida el formato por la cabecera y el tope de bytes del preset, antes de
   decodificar nada.
2. Decodifica con tope de píxeles (40 megapíxeles) y de tiempo (20 s): una
   cabecera que anuncia una imagen gigante no llega a explotar la memoria.
   Si la imagen venía animada (GIF/WebP), se queda solo el primer cuadro.
3. Aplica la orientación EXIF (`.rotate()`), achica sin agrandar nunca y
   convierte el color a sRGB.
4. Codifica WebP **sin ningún metadato**: no viaja EXIF (ni GPS), ni XMP, ni
   comentarios, ni perfil ICC (el color ya quedó en sRGB). Siempre se
   recodifica, incluso si lo subido ya era un WebP chico: nunca se sirven los
   bytes de quien subió.

Los presets (`IMAGE_PRESETS` en `image.ts`):

| Preset   | Achica a              | Lado menor mínimo | Bytes de entrada | Calidad |
| -------- | --------------------- | ----------------- | ---------------- | ------- |
| `logo`   | 512×512 como máximo   | 48 px             | 8 MB             | 82      |
| `banner` | 1600 px de ancho máx. | 64 px             | 15 MB            | 82      |

Los topes de entrada son holgados a propósito: el archivo se recodifica entero
y lo que sale pesa una fracción, así que una foto de celular normal (7–8 MB)
entra tal cual y se achica al guardar. El guardia contra archivos abusivos es
el tope de píxeles (40 megapíxeles) y el tiempo, no los bytes. En el servidor,
`libvips` corre sin caché de operaciones y con 2 hilos como máximo (un VPS
chico compartido con la API no da para saturar la CPU en cada encode), y el
timeout es el nativo de libvips, que aborta el trabajo de verdad.

El logo conserva la transparencia y además mide el WebP sin pérdida contra el
con pérdida: se queda con el sin pérdida solo si es al menos un 20 % más chico
(en logos planos suele ganar por goleada). El banner es siempre con pérdida.

## Nombres, URLs y caché

Lo recodificado se guarda como `<id>-<kind>-<hash>.webp`, donde el hash son los
primeros 12 caracteres del SHA-256 del contenido, y la URL pública guardada en
la fila de la empresa es `/api/empresas/media/<id>/<kind>-<hash>.webp`. Como el
hash cambia cuando cambia la imagen, esa URL se sirve con
`Cache-Control: public, max-age=31536000, immutable` y un ETag del contenido
(la segunda visita con `If-None-Match` es un 304).

La URL anterior, sin hash (`/api/empresas/media/<id>/<kind>`), sigue
resolviendo al archivo que haya para esa empresa, con `max-age=3600`: ninguna
URL ya publicada se rompe. Al subir una imagen nueva se borra el archivo
anterior de ese tipo, tenga hash o no.

## Agregar un preset (posts y artículos)

Un preset nuevo es una entrada más en `IMAGE_PRESETS`: `maxWidth`/`maxHeight`
(0 o sin declarar = no achicar en ese eje), `minSide`, `maxBytes`,
`maxPixels`, `quality` y, si el uso es de logos planos, `tryLossless`. El
pipeline no sabe qué es una empresa ni un post: recibe bytes y un preset, y
devuelve bytes WebP o un error en español para mostrar tal cual.

## Recodificar lo ya guardado

Las imágenes guardadas antes del pipeline se recodifican con una migración de
una sola vez, idempotente (`api/scripts/optimize-uploads.ts`). Ver la sección
en [`deploy.md`](deploy.md). La corrida imprime solo conteos y bytes, nunca
datos de empresas.
