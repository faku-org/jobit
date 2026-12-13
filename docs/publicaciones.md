# Publicaciones: posteos, hilos, comentarios y artículos

Spec de diseño (sin código todavía). Decisiones del dueño del 13/12,
issue [#210](https://github.com/faku-org/jobit/issues/210). Depende del
pipeline de imágenes de [`imagenes.md`](imagenes.md) (rama
`feat/imagenes-optimizadas`).

Una sola entidad, como X: todo lo que se publica es una fila de `posts`.
Un posteo corto, un artículo largo, un comentario y un repost son la misma
tabla con distinta forma; por eso comparten reacciones, moderación,
imágenes y métricas sin tablas paralelas.

## Objetivos

- Que una empresa aprobada publique en su página `/empresas/<slug>` y en
  un feed común, sin que la lectura pida cuenta ni deje rastro de quién
  leyó qué (Zero Data Policy, [`../Architecture.md`](../Architecture.md)).
- Darle a cada tipo su lugar: ofertas ya conocidas, investigación,
  eventos con fecha y lugar, y novedades.
- Permitir conversación: las personas con cuenta comentan y repostean;
  las empresas moderan lo que pasa en sus posteos; la administración
  revisa lo que un filtro automático marcó.
- Que un artículo sea contenido indexable con URL propia, no un texto
  enterrado en una tarjeta.

Fuera de alcance: algoritmo de ranking (el feed es cronológico), mensajes
privados, seguir cuentas, y notificaciones (ver «Preguntas abiertas»).

## Entidades y tablas propuestas

Todo va a SQLite, con `CREATE TABLE IF NOT EXISTS` más `migrate()` para
columnas agregadas a tablas existentes, como el resto del esquema
([`database.md`](database.md)). Ninguna tabla nueva toca las existentes:
las claves son `company_id` → `companies.id` y `user_id` → `users.id`.
Nunca se edita una migración ya aplicada.

### `posts`

| Campo         | Tipo | Notas                                                                                                                        |
| ------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------- |
| `id`          | TEXT | PK, `randomUUID()` como el resto. En URLs va tal cual.                                                                       |
| `author_kind` | TEXT | `company` o `user`. Exactamente uno de `company_id` / `user_id` es no nulo (CHECK).                                          |
| `company_id`  | TEXT | FK `companies(id)`. Solo empresas con `status = 'active'`.                                                                   |
| `user_id`     | TEXT | FK `users(id)`. Para comentarios, reposts y citas de personas.                                                               |
| `format`      | TEXT | `short` (posteo) o `article` (texto largo).                                                                                  |
| `topic`       | TEXT | `oferta`, `investigacion`, `evento` o `novedad`. Nulo en comentarios y reposts de personas.                                  |
| `body`        | TEXT | Texto corto del posteo (límite: ver preguntas abiertas). Vacío en repost puro y en artículo (el cuerpo vive en `body_md`).   |
| `title`       | TEXT | Solo artículos. Es el único `<h1>` de la página.                                                                             |
| `slug`        | TEXT | Solo artículos: ver «Slugs».                                                                                                 |
| `body_md`     | TEXT | Solo artículos: Markdown restringido, ver «Formato de artículo».                                                             |
| `parent_id`   | TEXT | FK `posts(id)`. Nulo en posteos raíz. Con autor distinto es un comentario; con el mismo autor es la continuación de un hilo. |
| `root_id`     | TEXT | FK `posts(id)`. La raíz del hilo o del árbol de comentarios. Se rellena al crear; no se recalcula.                           |
| `quote_id`    | TEXT | FK `posts(id)`. Cita con texto propio (repost con comentario).                                                               |
| `repost_id`   | TEXT | FK `posts(id)`. Repost puro, sin texto. `quote_id` y `repost_id` se excluyen entre sí.                                       |
| `offer_id`    | TEXT | FK `offers(id)`. Obligatorio si `topic = 'oferta'`; la oferta debe ser de la misma empresa y estar publicada.                |
| `event_at`    | TEXT | ISO 8601 con zona. Solo si `topic = 'evento'`.                                                                               |
| `event_place` | TEXT | Lugar del evento, texto libre (ver preguntas abiertas).                                                                      |
| `status`      | TEXT | `published`, `held` (marcado, espera revisión), `hidden_company`, `hidden_admin`, `deleted`. Ver «Estados».                  |
| `cover_path`  | TEXT | Solo artículos: portada ya recodificada por el pipeline.                                                                     |
| `created_at`  | TEXT | ISO 8601. La hora exacta es metadato del contenido publicado (ordena el feed), no registro de lectura.                       |
| `updated_at`  | TEXT | ISO 8601.                                                                                                                    |
| `deleted_at`  | TEXT | Marca del borrado suave; nulo salvo en `deleted`.                                                                            |

### `post_images`

Hasta 4 por posteo corto; en artículos, las imágenes en línea (ver abajo).

| Campo      | Tipo | Notas                                                                                           |
| ---------- | ---- | ----------------------------------------------------------------------------------------------- |
| `id`       | TEXT | PK.                                                                                             |
| `post_id`  | TEXT | FK `posts(id)` en cascada.                                                                      |
| `position` | INT  | 0–3 en posteos.                                                                                 |
| `path`     | TEXT | URL pública del WebP recodificado (`<id>-<kind>-<hash>.webp`).                                  |
| `alt_text` | TEXT | Obligatorio al publicar: texto alternativo real, no decorativo por defecto (ver accesibilidad). |
| `asset_id` | TEXT | Solo artículos: token que el Markdown referencia como `asset:<id>` en imágenes en línea.        |

### Reacciones, guardados y reportes

| Tabla            | Campos clave                                                                                   | Notas                                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `post_reactions` | `user_id`, `post_id`, `kind` (`sirvio`, `repost` no: ver repost), único por (user, post, kind) | «Me sirvió» es una reacción simple. El repost no es reacción: es una fila de `posts` con `repost_id`, así aparece en el perfil y en el feed sin tabla extra. |
| `save_folders`   | `id`, `user_id`, `name`, `position`                                                            | Carpetas de guardados (fase 4). Dónde viven los guardados es pregunta abierta.                                                                               |
| `saved_posts`    | `user_id`, `post_id`, `folder_id` (nulo = sin carpeta), `created_at`                           | Par único (user, post).                                                                                                                                      |
| `post_reports`   | `id`, `post_id`, `reporter_user_id`, `reason`, `created_at`                                    | Denuncias de personas con cuenta. Sin IP ni agente. Ver moderación.                                                                                          |
| `post_daily`     | `post_id`, `day`, `views`, `offer_clicks`                                                      | Agregado por día como `offer_daily`: cuántas veces, nunca quién. Ver Zero Data.                                                                              |

Compartir no es tabla en esta propuesta: copiar el enlace o compartir por
el sistema operativo no deja fila. Si el conteo de compartidos importa, es
pregunta abierta.

### Perfil público de persona

La cuenta de usuario ya tiene `handle` único y `display_name`
([`database.md`](database.md)). El perfil público es opt-in sobre esa base,
sin email ni contacto jamás:

| Tabla             | Campos clave                                            | Notas                                                                                                                                |
| ----------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `public_profiles` | `user_id` PK, `enabled_at`, `bio` (a decidir si existe) | Sin fila no hay página pública. Comentar funciona igual sin activarlo: el comentario muestra `display_name` y `handle` de la cuenta. |

La página pública muestra reposts puros y reposts con comentario de esa
persona. Nada más: sin correo, sin teléfono, sin enlaces de contacto.

### IDs, slugs y estados

- **IDs**: `randomUUID()` como en el resto del esquema. El permalink de un
  posteo es `/p/<id>`; el de un artículo, la URL con slug de abajo.
- **Slugs de artículo**: derivados del título (minúsculas, sin acentos,
  guiones), únicos por empresa con sufijo `-2`, `-3` si colisionan. La
  URL es `/empresas/<slug>/articulos/<slug-articulo>`, como pidió el
  dueño. Cambiar el título no cambia el slug publicado (las URLs viejas
  no se rompen); renombrar a mano queda como pregunta abierta. Los slugs
  de empresa ya tienen lista de reservados (`RESERVED_COMPANY_SLUGS` en
  `api/src/companies.ts`): `articulos` se evalúa como palabra reservada
  dentro de `/empresas/<slug>/…`, no como slug de empresa.
- **Estados** (`status`): `published` es el único visible en público.
  `held` = marcado por filtro automático, espera en `/admin`; visible
  solo para su autor y para administración. `hidden_company` = oculto por
  la empresa dueña del posteo raíz (solo comentarios ajenos). `hidden_admin`
  = ocultado por administración. `deleted` = borrado suave por autor o
  administración: la fila queda, el texto deja de servirse, y sus
  imágenes se borran del disco en el mismo gesto. Un posteo borrado
  responde `410` en su permalink; uno `held`/`hidden_*`, `404`.

## Quién puede hacer qué

Las tres identidades no se cruzan ([`../Architecture.md`](../Architecture.md)):
`jobit_company` (alcance `/api/empresas`, 2FA obligatorio), `jobit_session`
(alcance `/api`, handle + contraseña) y `jobit_admin` (`/api/admin`).
El autor se toma siempre de la sesión, nunca del cuerpo del pedido: una
empresa no puede publicar como persona ni una persona como empresa.

| Acción                                             | Anónimo                              | Persona (`jobit_session`)    | Empresa (`jobit_company`)    | Admin (`jobit_admin`)       |
| -------------------------------------------------- | ------------------------------------ | ---------------------------- | ---------------------------- | --------------------------- |
| Leer feed, posteos, artículos y páginas de empresa | Sí                                   | Sí                           | Sí                           | Sí                          |
| Publicar posteo, hilo o artículo                   | No                                   | No                           | Solo si está aprobada        | No                          |
| Comentar                                           | No                                   | Sí, con o sin perfil público | No (su identidad no comenta) | No (modera, no conversa)    |
| «Me sirvió»                                        | No                                   | Sí                           | No                           | No                          |
| Repost puro / con comentario                       | No                                   | Sí                           | No (ver preguntas abiertas)  | No                          |
| Guardar (con carpetas)                             | No (salvo decisión local, ver abajo) | Sí                           | No                           | No                          |
| Compartir                                          | Sí (enlace)                          | Sí                           | Sí                           | Sí                          |
| Denunciar un comentario                            | No (ver preguntas abiertas)          | Sí                           | Sí, sobre cualquiera         | Sí                          |
| Ocultar comentarios de sus posteos                 | No                                   | No                           | Sí, solo en los suyos        | Sí, cualquiera              |
| Editar/borrar lo propio                            | No                                   | Comentarios y citas propios  | Posteos e hilos propios      | Cualquiera (ocultar/borrar) |
| Revisar la cola de moderación                      | No                                   | No                           | No                           | Sí                          |

Notas:

- **Empresa aprobada**: `companies.status = 'pending'` no publica
  ([`company-panel.md`](company-panel.md): la aprueba administración en
  `/admin`). El panel ya exige 2FA y falla cerrado sin
  `JOBIT_SECRET_KEY_FILE`; publicar hereda eso sin agregar nada.
- **Miembros** (`company_members`): hoy ser miembro es solo una
  designación, no entra al panel ni publica. Publicar requiere la sesión
  de empresa; si algún día un miembro publica en nombre de la empresa,
  necesita otra identidad, y eso es pregunta abierta.
- **Perfil público opcional**: comentar no lo exige. Sin activar, el
  comentario se atribuye igual (nombre público y handle de la cuenta);
  lo que no existe es la página `/personas/<handle>`.

## Rutas

Siguen el patrón actual: la API sirve las páginas indexables y nginx las
pone delante de la app ([`api.md`](api.md)); el JSON va por `/api`.

### Públicas (SSR, para SEO)

| Ruta                                | Qué es                                                                |
| ----------------------------------- | --------------------------------------------------------------------- |
| `/publicaciones`                    | Feed cronológico. Filtros por `?tipo=` y `?empresa=` (ver preguntas). |
| `/p/<id>`                           | Permalink de un posteo, con su hilo o sus comentarios.                |
| `/empresas/<slug>`                  | Página pública existente; suma la sección de posteos y artículos.     |
| `/empresas/<slug>/articulos/<slug>` | Artículo indexable, URL propia pedida por el dueño.                   |
| `/personas/<handle>`                | Perfil público de persona, solo si lo activó (fase 4).                |

### API pública de lectura (JSON, para la web app)

| Ruta                                            | Qué devuelve                                            |
| ----------------------------------------------- | ------------------------------------------------------- |
| `GET /api/publicaciones?tipo=&empresa=&cursor=` | Página del feed, cronológica, solo `published`.         |
| `GET /api/publicaciones/:id`                    | Posteo con hilo/comentarios y conteos visibles.         |
| `GET /api/empresas/:slug/publicaciones`         | Posteos y artículos de una empresa.                     |
| `GET /api/empresas/:slug/articulos/:articulo`   | Un artículo (el SSR consume lo mismo).                  |
| `GET /api/personas/:handle`                     | Perfil público y sus reposts (404 si no está activado). |

### API de empresa (`jobit_company`, alcance `/api/empresas`)

| Ruta                                                       | Qué hace                                                                              |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `GET /api/empresas/publicaciones`                          | Los posteos propios, todos los estados.                                               |
| `POST /api/empresas/publicaciones`                         | Crear posteo o artículo (valida aprobación y 2FA de la sesión).                       |
| `POST /api/empresas/publicaciones/:id/hilo`                | Continuar un hilo propio.                                                             |
| `PATCH /api/empresas/publicaciones/:id`                    | Editar texto/título de lo propio (ver ventana de edición, preguntas).                 |
| `DELETE /api/empresas/publicaciones/:id`                   | Borrado suave de lo propio.                                                           |
| `POST /api/empresas/publicaciones/:id/imagenes`            | Subir imagen (pipeline, preset de posteo/artículo) con texto alternativo.             |
| `DELETE /api/empresas/publicaciones/:id/imagenes/:imageId` | Quitar una imagen.                                                                    |
| `POST /api/empresas/publicaciones/:id/ocultar`             | Ocultar un comentario ajeno en un posteo propio (`hidden_company`).                   |
| `GET /api/empresas/metricas-publicaciones`                 | Conteos por día de lo propio (extiende [`metricas-empresa.md`](metricas-empresa.md)). |

### API persona (`jobit_session`, alcance `/api`)

| Ruta                                                        | Qué hace                                       |
| ----------------------------------------------------------- | ---------------------------------------------- |
| `POST /api/publicaciones/:id/comentarios`                   | Comentar (pasa por los filtros automáticos).   |
| `POST /api/publicaciones/:id/repost`                        | Repost puro.                                   |
| `POST /api/publicaciones/:id/citar`                         | Repost con comentario (`quote_id`).            |
| `PUT/DELETE /api/publicaciones/:id/me-sirvio`               | Poner/quitar «Me sirvió».                      |
| `PUT/DELETE /api/publicaciones/:id/guardar`                 | Guardar/quitar (carpeta opcional).             |
| `GET/POST/DELETE /api/me/carpetas`, `GET /api/me/guardados` | Carpetas y guardados de la cuenta.             |
| `POST /api/publicaciones/:id/denunciar`                     | Denunciar con motivo.                          |
| `GET/PATCH /api/me/perfil-publico`                          | Activar/desactivar el perfil público (fase 4). |

### API admin (`jobit_admin`, alcance `/api/admin`)

| Ruta                                     | Qué hace                                  |
| ---------------------------------------- | ----------------------------------------- |
| `GET /api/admin/moderacion?estado=held`  | Cola de revisión: marcados y denunciados. |
| `POST /api/admin/moderacion/:id/aprobar` | Publica lo marcado.                       |
| `POST /api/admin/moderacion/:id/ocultar` | Pasa a `hidden_admin`.                    |
| `DELETE /api/admin/moderacion/:id`       | Pasa a `deleted`.                         |

En el panel de empresa, Publicaciones es un área más del panel (áreas
separadas, un guardado por área, como el resto) en
`/empresas/<slug>/admin`; no un scroll nuevo.

## Formato de artículo

**Recomendación: Markdown restringido, guardado como fuente `body_md`,
renderizado en el servidor.** Subconjunto permitido:

- Párrafos, `##` y `###` (el `#` es el título, lo pone el campo `title`),
  listas con viñeta y numeradas, cita en bloque, negrita, cursiva, código
  en línea y bloque, línea divisoria.
- Enlaces `https://` únicamente, con `rel="noopener"`; sin HTML crudo.
- Imágenes en línea solo por token: `![alt](asset:<asset_id>)`, resuelto
  contra `post_images` del mismo artículo. Un token desconocido no se
  renderiza. La portada va aparte (`cover_path`).

Se renderiza una vez por guardado (o al servir, con caché por
`updated_at`) con un parser fijo y sanitizador que elimina todo lo que no
esté en la lista. **Nada de HTML del autor llega a la base.**

Por qué no un editor rich-text con HTML guardado:

- El HTML guardado exige sanitizar igual, pero el resultado es infinito:
  Word pega etiquetas anidadas, clases y estilos inline que hubo que
  limpiar o arrastrar para siempre. El Markdown restringido recorta el
  problema antes de que exista.
- La fuente Markdown es legible y difundible en un `git`/export; el HTML
  generado no se puede editar a mano de forma razonable.
- El subconjunto fijo hace el render determinístico en el servidor (SSR
  para SEO) y fácil de acotar en accesibilidad: la jerarquía de
  encabezados se valida al guardar.
- El costo es una vista previa menos «lo que ves es lo que hay»: en el
  panel el editor muestra vista previa con el mismo render del servidor,
  al lado del texto. Para el editor de la empresa alcanza; un editor
  visual completo es una dependencia grande por un beneficio chico.

## Imágenes

Todo pasa por el pipeline único `optimizeImage` ([`imagenes.md`](imagenes.md)):
valida por cabecera, decodifica con topes, aplica orientación EXIF,
recodifica a WebP sin metadatos (nada de EXIF/GPS sale del servidor) y
nombra por hash con caché inmutable. Acá solo hacen falta presets nuevos
en `IMAGE_PRESETS`, sin tocar el pipeline:

| Preset propuesto | Uso                          | Ancho máx. | Calidad | Notas                                                  |
| ---------------- | ---------------------------- | ---------- | ------- | ------------------------------------------------------ |
| `post`           | Imágenes de posteo (hasta 4) | 1600 px    | 82      | Mismo criterio que `banner`.                           |
| `article-cover`  | Portada de artículo          | 1600 px    | 82      | Sin recorte en el pipeline: la página recorta con CSS. |
| `article-inline` | Imágenes en el cuerpo        | 1600 px    | 82      | Mismo preset que `post` si alcanza.                    |

Los topes de entrada son los mismos de siempre: el guardia es el tope de
píxeles y tiempo, no los bytes. El texto alternativo se guarda en
`post_images.alt_text` y es obligatorio para publicar con imagen.

## Moderación

El comentario sale al instante salvo que un filtro automático lo marque.
Orden de pasos al crear un comentario (y, para empresas, también al crear
un posteo):

1. Sesión e identidad válidas, límites de velocidad (ver abajo).
2. **Filtro de palabras**: lista de términos bloqueados, en el servidor.
3. **Filtro de enlaces**: política para cuentas nuevas (ver preguntas);
   un enlace no permitido marca, no bloquea el envío en silencio.
4. **Filtro por IA**: un clasificador devuelve una señal; nunca publica
   ni borra por sí solo.

Si algún filtro marca: el posteo queda `held`, no se sirve en público ni
en el feed, y entra en la cola de `/admin` (siguiendo el patrón de
`moderation_reviews` de servicios: una fila de revisión por posteo con
las señales que lo marcaron, sin texto libre de más). Administración
aprueba (vuelve a `published`), oculta (`hidden_admin`) o borra
(`deleted`). El autor ve su propio posteo `held` con ese estado.

- **Denuncias**: cualquier persona con cuenta puede denunciar; la empresa
  puede denunciar sobre cualquier posteo. La denuncia crea tarea en la
  misma cola; el posteo sigue visible hasta que administración decida,
  salvo umbral (pregunta abierta). Quién denunció no se muestra nunca en
  público.
- **Ocultar de la empresa**: la empresa oculta comentarios ajenos en sus
  posteos (`hidden_company`) al instante, sin pasar por administración.
  Puede revertirlo; administración puede ocultarlos igual de cualquier
  posteo.
- **Lo que no se guarda**: IP, agente de usuario, ni lectura de la cola.
  Las señales de moderación sí se guardan (son el motivo de la decisión)
  y viven en la fila de revisión, no en logs con datos personales.

## Reacciones y conteos

| Acción                 | Modelo                                 | ¿Conteo público?                                                                                     |
| ---------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Me sirvió              | `post_reactions` por (persona, posteo) | **Pregunta abierta** — propuesta: mostrar el total, nunca quiénes.                                   |
| Repost puro            | Fila en `posts` con `repost_id`        | **Pregunta abierta** — propuesta: total visible; el perfil lista reposts de quien activó el público. |
| Repost con comentario  | Fila en `posts` con `quote_id` + texto | Es contenido, no conteo: se lee como cualquier posteo.                                               |
| Guardar (con carpetas) | `saved_posts` / `save_folders`         | **Pregunta abierta** — propuesta: nunca público; es privado por naturaleza.                          |
| Compartir              | Sin tabla (enlace del sistema)         | **Pregunta abierta** — si importa el número, contador por día sin persona.                           |

Los conteos se calculan con `COUNT(*)` sobre las filas; si el volumen lo
exige, un contador desnormalizado es optimización posterior, no parte de
la spec. Los conteos de lectura de la empresa (`post_daily`) son otra
cosa: vistas y clics por día, sin persona (ver Zero Data).

## Encaje con la Zero Data Policy

Qué se guarda y qué nunca, en la línea de
[`../Architecture.md`](../Architecture.md) y [`privacidad.md`](privacidad.md):

| Se guarda                                                                     | Nunca se guarda                                                                                                                            |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| El contenido publicado (texto, imágenes recodificadas, fechas de publicación) | Quién leyó qué: sin cuenta, sin IP, sin agente, sin historial de lectura                                                                   |
| Reacciones y guardados de cuentas (son acciones, no lecturas)                 | Vistas por persona: las vistas solo existen agregadas por día en `post_daily`, por el canal anónimo de eventos, con el día y nunca la hora |
| Denuncias y señales de moderación (motivo de una decisión)                    | Referrer, «visto por», recibos de lectura, hora de lectura                                                                                 |
| `display_name`/`handle` públicos, sin email ni contacto                       | El email de una persona en ningún perfil ni posteo                                                                                         |

Leer el feed, un posteo o un artículo no pide cuenta y no escribe nada
por lector. Que una empresa vea «tantas visitas hoy» es el mismo modelo
que `offer_daily`: números por día u oferta/posteo, nunca personas.

Nota sobre el guardado sincronizado: hoy los guardados de ofertas viven
en el navegador. Si los guardados de posteos se sincronizan con la
cuenta, dejan de ser «solo el navegador» y pasan a ser datos de cuenta,
como el sync opaco de `/api/me/sync`. Es decisión abierta abajo; la spec
no lo asume.

## Límites de velocidad

Propuesta inicial sobre el bucket en memoria actual
(`api/src/limit.ts`, [`api.md`](api.md)), afinable en implementación. Los
límites por cuenta atan a la identidad (empresa o persona), no a la IP:

| Acción                        | Límite propuesto                                                |
| ----------------------------- | --------------------------------------------------------------- |
| Crear posteo (empresa)        | 10 por día y 3 por minuto                                       |
| Crear artículo (empresa)      | 3 por día                                                       |
| Comentar (persona)            | 30 por hora y 5 por minuto                                      |
| Reaccionar / repost / guardar | 60 por minuto                                                   |
| Denunciar                     | 20 por día                                                      |
| Subir imagen                  | El tope por dirección actual + topes del pipeline (40 MP, 20 s) |

Las lecturas públicas ya tienen bucket por dirección (120/min); un feed
cronológico paginado no agrega superficie nueva.

## SEO

- SSR en la API, delante de la app por nginx, como las páginas
  indexables actuales (`/empleo/<id>`, `/mercado`, …). El HTML trae el
  contenido completo: buscadores no dependen de JavaScript.
- Artículo: `<title>` con título + empresa, canonical a
  `/empresas/<slug>/articulos/<slug>`, Open Graph/Twitter con portada (o
  logo de la empresa si no hay), `Article` JSON-LD con fechas y autor.
- Posteo: canonical a `/p/<id>`, OG con la primera imagen si hay.
  Evento: `Event` JSON-LD con `event_at` y lugar cuando exista.
- `held`, `hidden_*` y perfiles no activados: `404` (o `410` si
  `deleted`), fuera del sitemap. Los parámetros del feed (`?tipo=`,
  `?empresa=`) canonizan a `/publicaciones` sin parámetros para no
  multiplicar URLs.
- Sitemap: artículos siempre; posteos solo raíz `published` (sin
  comentarios ni reposts, para no indexar conversación).
- Sin cuenta para leer: nada de login wall, nada de JavaScript obligado
  para el contenido principal.

## Accesibilidad

- HTML semántico: `<article>`, `<time datetime>`, listas para el feed y
  los comentarios, encabezados en orden (un solo `<h1>`: título del
  artículo o de la página).
- Imágenes con `alt_text` obligatorio; la primera imagen de un posteo no
  se repite como decorativa. Si una imagen es puramente decorativa, se
  marca como tal en el panel en vez de inventar un alt.
- Reacciones como botones con texto («Me sirvió», aria-pressed) y conteo
  también en texto; nunca solo ícono. El composer es usable con teclado,
  con foco visible y errores anunciados.
- Tokens de [`../DESIGN.md`](../DESIGN.md) (color, tipografía, radios),
  íconos `lucide-react`, textos por el diccionario i18n (`useT`, es/en/pt).
- Sin movimiento que distraiga: pasar el «Checklist antes de dar una
  pantalla por terminada» de `DESIGN.md`, incluido movimiento reducido.
- El feed pagina con un botón «cargar más» (no scroll infinito), en la
  línea de «áreas, no scroll infinito».

## Plan por fases

| Fase                                  | Qué entrega                                                                                                                                                                                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Posteos, feed y página de empresa | Tabla `posts` (+ imágenes con preset `post`), publicación de empresas aprobadas, feed cronológico filtrable por tipo y empresa, permalink `/p/<id>`, sección de posteos en `/empresas/<slug>` (reemplaza el lugar reservado de #205) y área «Publicaciones» en el panel. Sin comentarios todavía. |
| 2 — Comentarios y moderación          | Comentarios de personas con cuenta, filtros automáticos (palabras, enlaces, IA) con estado `held`, cola en `/admin`, denuncias, y ocultar por la empresa sobre sus posteos.                                                                                                                       |
| 3 — Artículos                         | `format = 'article'` con título, slug, `body_md` restringido y render en servidor, portada e imágenes en línea con presets nuevos, URL `/empresas/<slug>/articulos/<slug>`, SSR con OG/JSON-LD y sitemap.                                                                                         |
| 4 — Perfiles, reposts y guardados     | Perfil público opt-in de persona (reposts y citas), repost puro y con comentario, «Me sirvió», guardar con carpetas, compartir por enlace, y conteos según se decida.                                                                                                                             |
| 5 — Notas de la comunidad             | Notas adjuntas a un posteo (como las de X) para validar hechos, con su propio modelo de reglas. Esta spec solo deja el lugar: una tabla `post_notes` posterior, sin tocar `posts`.                                                                                                                |

Cada fase es un PR contra `develop` con su entrada de changelog y los docs
actualizados en el mismo PR, como el resto del repo.

## Preguntas abiertas

- ¿Los conteos de «Me sirvió» y de reposts son públicos o solo los ve la empresa dueña/autor?
- ¿Los guardados viven solo en el navegador (como las ofertas guardadas) o se sincronizan con la cuenta? ¿Y las carpetas, en ese caso?
- ¿Guardar muestra algún conteo público, o es siempre privado?
- ¿Compartir cuenta algo? Si sí, ¿contador por día sin persona o nada?
- ¿Quién puede reaccionar, repostear y denunciar: solo cuentas de persona, o también cuentas de empresa con su identidad?
- ¿Puede una empresa repostear a otra empresa, o a una persona?
- ¿Denunciar anónimo (sin cuenta) o solo con cuenta? Denunciar con qué motivos (lista cerrada o texto)?
- ¿Un umbral de denuncias oculta solo hasta que administración revise, o sigue visible?
- ¿Se avisa al autor cuando su comentario queda `held` u oculto? ¿Puede apelar?
- Límite de caracteres de un posteo y de un comentario (¿280 como X, más, otro?). ¿Hay edición con ventana de tiempo, o los posteos no se editan?
- ¿Los comentarios anidan (responder a un comentario) o es un solo nivel bajo la raíz?
- ¿El perfil público de persona lleva bio? ¿Avatar (con qué pipeline)? ¿Se puede cambiar el handle?
- ¿El slug de un artículo se puede cambiar después de publicar? ¿Con redirección 301 desde el viejo?
- Evento: ¿lugar como texto libre o con enlace? ¿Fecha y hora con zona, o solo día? ¿Se muestra «próximo evento» en la página de la empresa?
- ¿El permalink va en `/p/<id>` o bajo la empresa (`/empresas/<slug>/posts/<id>`)?
- ¿Un miembro de la empresa (`company_members`) puede publicar en su nombre? Hoy no entra al panel.
- ¿Notificaciones: aviso a la empresa de comentarios nuevos, a la persona de respuestas? ¿Por correo o solo en la web?
- ¿Política de enlaces para cuentas nuevas que comentan (sin enlaces hasta cierta antigüedad)?
- Retención: ¿cuánto vive un posteo `deleted`/`hidden_admin` antes de borrarse de verdad (con sus imágenes)? ¿Y las denuncias sin acción?
- Índice de artículos por empresa (`/empresas/<slug>/articulos`): ¿hace falta en la fase 3 o alcanza con la sección en la página de la empresa?
- Fase 5 (notas): ¿quién puede escribir una nota, quién la aprueba y qué se muestra si hay desacuerdo?
