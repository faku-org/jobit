# Publicaciones: posteos, hilos, comentarios y artículos

Spec de diseño (sin código todavía). Decisiones del dueño del 13/12 y
respuestas del 13/12, issue
[#210](https://github.com/faku-org/jobit/issues/210). Depende del pipeline
de imágenes de [`imagenes.md`](imagenes.md) (rama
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
- Que el perfil público de una persona (opt-in) sea también lo que un
  agente de IA lee: versión `.md` automática y un grafo de conexiones
  construido solo desde lo publicado y declarado.

- Que las personas se hablen sin ruido: mensajes con categorías que el
  destinatario acepta o manda a una bandeja separada (ver «Mensajes»).

Fuera de alcance en las primeras fases: algoritmo de ranking (el feed es
cronológico) y notas de la comunidad (fase 5).

## Entidades y tablas propuestas

Todo va a SQLite, con `CREATE TABLE IF NOT EXISTS` más `migrate()` para
columnas agregadas a tablas existentes, como el resto del esquema
([`database.md`](database.md)). Nunca se edita una migración ya aplicada.

### `posts`

| Campo         | Tipo | Notas                                                                                                                              |
| ------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | TEXT | PK, `randomUUID()` como el resto.                                                                                                  |
| `author_kind` | TEXT | `company` o `user`. Exactamente uno de `company_id` / `user_id` es no nulo (CHECK).                                                |
| `company_id`  | TEXT | FK `companies(id)`. Solo empresas con `status = 'active'` para publicar; para repostear a una persona alcanza la misma aprobación. |
| `user_id`     | TEXT | FK `users(id)`. Comentarios, reposts y citas de personas.                                                                          |
| `format`      | TEXT | `short` (posteo, hasta 3000 caracteres) o `article` (texto largo).                                                                 |
| `topic`       | TEXT | `oferta`, `investigacion`, `evento` o `novedad`. Nulo en comentarios y reposts.                                                    |
| `body`        | TEXT | Texto del posteo (≤3000) o del comentario (≤500, ver formato). Vacío en repost puro y en artículo (el cuerpo vive en `body_md`).   |
| `title`       | TEXT | Solo artículos. Es el único `<h1>` de la página.                                                                                   |
| `slug`        | TEXT | Solo artículos: ver «Slugs».                                                                                                       |
| `body_md`     | TEXT | Solo artículos: Markdown restringido, ver «Formato de artículo».                                                                   |
| `parent_id`   | TEXT | FK `posts(id)`. Nulo en raíz. Autor distinto = comentario; mismo autor = continuación de hilo. Máx. 2 niveles de comentarios.      |
| `root_id`     | TEXT | FK `posts(id)`. Raíz del hilo o del árbol. Se rellena al crear; no se recalcula.                                                   |
| `quote_id`    | TEXT | FK `posts(id)`. Cita con texto propio (repost con comentario).                                                                     |
| `repost_id`   | TEXT | FK `posts(id)`. Repost puro, sin texto. `quote_id` y `repost_id` se excluyen entre sí.                                             |
| `offer_id`    | TEXT | FK `offers(id)`. Obligatorio si `topic = 'oferta'`; oferta de la misma empresa, publicada.                                         |
| `event_at`    | TEXT | ISO 8601 con zona. Solo `topic = 'evento'`.                                                                                        |
| `event_place` | TEXT | Lugar del evento (texto) + `event_lat`/`event_lng` aproximados para el mapa. Se muestra en mapa (ver «Eventos»).                   |
| `event_cost`  | TEXT | Costo del evento: gratis, precio o «a confirmar».                                                                                  |
| `event_rules` | TEXT | Reglas del evento (inscripción, edad, qué llevar).                                                                                 |
| `status`      | TEXT | `published`, `held`, `hidden_company`, `hidden_admin`, `deleted`. Ver «Estados».                                                   |
| `edited_at`   | TEXT | Nulo salvo edición dentro de los 15 min; se muestra «editado».                                                                     |
| `cover_path`  | TEXT | Solo artículos: portada recodificada por el pipeline.                                                                              |
| `created_at`  | TEXT | ISO 8601. Es metadato del contenido (ordena el feed), no registro de lectura.                                                      |
| `updated_at`  | TEXT | ISO 8601.                                                                                                                          |
| `deleted_at`  | TEXT | Marca del borrado suave; purga a los 30 días (ver «Estados»).                                                                      |

Los hashtags `#tema` del cuerpo se extraen al guardar (minúsculas, sin
acentos) en `post_tags(post_id, tag)` — alimentan las carpetas
inteligentes de guardados y el digest. En comentarios no se extraen.

### `post_images`

Hasta 4 por posteo corto; en artículos, las imágenes en línea.

| Campo      | Tipo | Notas                                                                               |
| ---------- | ---- | ----------------------------------------------------------------------------------- |
| `id`       | TEXT | PK.                                                                                 |
| `post_id`  | TEXT | FK `posts(id)` en cascada.                                                          |
| `position` | INT  | 0–3 en posteos.                                                                     |
| `path`     | TEXT | URL pública del WebP recodificado (`<id>-<kind>-<hash>.webp`).                      |
| `alt_text` | TEXT | Obligatorio al publicar: texto alternativo real (ver accesibilidad).                |
| `asset_id` | TEXT | Solo artículos: token `asset:<id>` que el Markdown referencia en imágenes en línea. |

### Reacciones, reportes y métricas

| Tabla            | Campos clave                                                                                                 | Notas                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `post_reactions` | `user_id`, `post_id`, único por (user, post)                                                                 | «Me sirvió». El repost no es reacción: es una fila de `posts` con `repost_id` o `quote_id`. |
| `post_reports`   | `id`, `post_id`, `reporter_user_id`, `reason` (lista cerrada), `weight` (al momento), `status`, `created_at` | Solo personas con cuenta. Peso y detección coordinada en «Moderación». Sin IP ni agente.    |
| `reporter_stats` | `user_id` PK, `upheld`, `dismissed`, `account_created_at` (de `users`)                                       | Historial para el peso del reporte: cuentas viejas y con aciertos pesan más.                |
| `post_daily`     | `post_id`, `day`, `views`, `offer_clicks`                                                                    | Agregado por día como `offer_daily`: cuántas veces, nunca quién.                            |

Compartir no cuenta nada: sin tabla, sin contador. Solo el enlace que la
persona comparte por donde quiere.

### Guardados (sin copia en el servidor)

Los guardados de posteos viven **en el navegador** + el sync entre
dispositivos cifrado que ya existe (`device_sync`, blob opaco que el
servidor no interpreta, [`sync-dispositivos.md`](sync-dispositivos.md)),
igual que las ofertas guardadas. No hay tablas `saved_posts` en el servidor.
En el cliente:

- Carpetas manuales (`{id, name, postIds[]}`), fáciles de exportar a
  **Markdown y JSON** (descarga generada en el navegador).
- **Carpetas inteligentes** automáticas que agrupan lo guardado por
  hashtag (`post_tags` de cada posteo guardado).
- Compartir una carpeta: el cliente pide publicar **solo esa lista**
  (`shared_folders` en el servidor: `token_hash`, dueño, nombre, lista de
  `post_id`, `created_at`, `revoked_at`) en una página de solo lectura.
  Nada más se publica: ni el resto de los guardados, ni cuándo se guardó.
  Revocable en cualquier momento. Los conteos de guardados nunca son
  públicos ni se muestran.

### Perfil público de persona

Opt-in sobre `handle` único y `display_name` que ya tiene `users`
([`database.md`](database.md)). Sin email ni contacto, jamás.

| Tabla             | Campos clave                                                 | Notas                                                                                                                                |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `public_profiles` | `user_id` PK, `enabled_at`, `headline`, `bio`, `avatar_path` | Sin fila no hay página pública. Comentar funciona igual sin activarlo. Avatar por el pipeline (preset `avatar`, 512 px como `logo`). |

- `headline`: una línea de titular bajo el nombre.
- `handle` **cambiable**: el viejo redirige con 301 (`handle_redirects`).
- La página muestra nombre, handle, headline, bio, avatar, reposts puros
  y con comentario, endorsements recibidos (ver abajo) y su posición en
  una empresa si la muestra.
- Versión automática para agentes en **`/personas/<handle>.md`** (mismo
  contenido público, Markdown plano, generado al servir con la misma
  fuente que el HTML). La página de empresa también: **`/empresas/<slug>.md`**.

### Endorsements y membresías

| Tabla                  | Campos clave                                                                                           | Notas                                                                                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `endorsements`         | `id`, `company_id`, `user_id`, `note` (texto breve), `created_at`, `revoked_at`                        | Una empresa avala públicamente una contribución de una persona. Revocable por la empresa; ocultable por la persona en su perfil.                                                                                       |
| `company_members`      | Ya existe; se suma `position` (cargo) y visibilidad opt-in                                             | El miembro puede **mostrar su cargo** en la página de la empresa (opt-in por miembro). Hoy ser miembro no da acceso al panel, y sigue así.                                                                             |
| `company_recognitions` | `id`, `company_id`, `user_id`, `period` (`YYYY-MM`), `title` (p. ej. «Empleado del mes»), `created_at` | La empresa elige; el miembro decide si lo publica en su perfil y lo comparte a otras redes. Tarjeta-imagen generada en el servidor (`GET /api/empresas/reconocimientos/:id/tarjeta.webp`, preset de tarjeta con logo). |

### Grafo de conexión

Un grafo entre **personas, empresas y proyectos públicos**, construido
desde los perfiles públicos, los posteos y los intereses declarados. El
modelo sigue el enfoque de MindVault
(`E:/Proyectos/faku-org/mindvault/docs/MindVault.pdf`): un grafo dinámico
`G(t) = (V, E(t), W(t))` con aristas tipadas y peso, versionado y que
**nunca sobrescribe** — revocar una arista la cierra, no la borra —, donde
los cambios candidatos los confirma la persona dueña del nodo, no un
agente en silencio. Acá no hace falta Neo4j: aristas en SQLite con
recorrido acotado alcanza para el volumen de JobIt.

| Tabla                  | Campos clave                                                                                                                                                                                                  | Notas                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `graph_nodes`          | `kind` (`person`/`company`/`project`), `ref_id`, `slug` único, `active`                                                                                                                                       | `project` sale de `public_projects(id, slug, name, description, owner_kind, owner_id)`: nodos públicos y buscables. |
| `graph_edges`          | `from_node`, `to_node`, `type` (`endorses`, `works_at`, `authored`, `reposts`, `interested_in`, `contributes_to`), `weight`, `valid_from`, `valid_to` (nulo = activa), `source` (qué dato público la originó) | Solo aristas desde contenido público o intereses declarados; `source` nombra el posteo/perfil/interés exacto.       |
| `graph_edge_proposals` | Igual que la arista + `status` (`pending`/`accepted`/`rejected`)                                                                                                                                              | Candidatas generadas desde datos públicos; entran solo si la persona (o empresa) dueña del nodo las acepta.         |

Relación entre cuentas (**propuesta, a confirmar por el dueño**; no es
decisión): seguir es unidireccional, conectar es mutuo. El requisito
cerrado del dueño es otro: mensajes con categorías (ver «Mensajes»).

Restricciones Zero Data del grafo (no negociables):

- Solo se usan datos **publicados** por la persona (perfil público,
  posteos, reposts, endorsements que aceptó) e **intereses declarados**
  por ella. Nunca el comportamiento de lectura.
- **Opt-in por persona** (activar el perfil público es activarlo): sin
  perfil, la persona no es nodo.
- La persona **ve, edita y puede quitar cada arista que la toca**, y
  puede apagar su nodo (sale del grafo servido; la historia interna se
  conserva cerrada, no pública).
- **Sin rasgos sensibles inferidos**: las aristas son declarativas o
  derivadas de contenido público con fuente visible; nada de «según su
  actividad, es…».
- Los agentes de IA consultan el grafo en solo lectura
  (`GET /api/grafo?...`, mismos datos públicos) y las versiones `.md` de
  los perfiles.

### IDs, slugs y estados

- **IDs**: `randomUUID()` como en el resto del esquema.
- **Permalink de posteo**: `/empresas/<slug>/posts/<id>` para posteos de
  empresa; para posteos de persona, `/personas/<handle>/posts/<id>`.
  Los comentarios no tienen permalink propio: viven bajo el permalink
  de su raíz.
- **Slugs de artículo**: derivados del título, únicos por empresa con
  sufijo `-2`, `-3` si colisionan. URL
  `/empresas/<slug>/articulos/<slug-articulo>`. El slug **se puede
  cambiar tras publicar**: el viejo queda en `article_slug_redirects`
  con 301 al nuevo. `handle` de persona sigue la misma regla.
- **Estados** (`status`): `published` es el único visible en público.
  `held` = marcado por filtro, espera revisión en `/admin`.
  `hidden_company` = oculto por la empresa dueña del posteo raíz.
  `hidden_admin` = ocultado por administración. `deleted` = borrado
  suave: deja de servirse (permalink `410`), y **a los 30 días se purga
  de verdad** fila e imágenes, por una corrida diaria idempotente.
  `held`/`hidden_*` responden `404` en público. Las denuncias
  **desestimadas se borran a los 90 días** de la desestimación; las
  estimadas quedan como historial de moderación (ver «Moderación»).

## Quién puede hacer qué

Las tres identidades no se cruzan ([`../Architecture.md`](../Architecture.md)):
`jobit_company` (alcance `/api/empresas`, 2FA obligatorio), `jobit_session`
(alcance `/api`) y `jobit_admin` (`/api/admin`). El autor se toma siempre
de la sesión, nunca del cuerpo del pedido.

| Acción                                           | Anónimo | Persona (`jobit_session`)    | Empresa (`jobit_company`)       | Admin (`jobit_admin`)       |
| ------------------------------------------------ | ------- | ---------------------------- | ------------------------------- | --------------------------- |
| Leer feed, posteos, artículos, perfiles públicos | Sí      | Sí                           | Sí                              | Sí                          |
| Publicar posteo, hilo o artículo                 | No      | No                           | Solo si está aprobada           | No                          |
| Comentar                                         | No      | Sí, con o sin perfil público | No (su identidad no comenta)    | No                          |
| «Me sirvió»                                      | No      | Sí                           | No                              | No                          |
| Repost puro / con comentario                     | No      | Sí                           | Sí, a una persona               | No                          |
| Endorsement a una persona                        | No      | No                           | Sí, revocable                   | No                          |
| Guardar (carpetas, en su navegador)              | No      | Sí                           | No                              | No                          |
| Compartir                                        | Sí      | Sí                           | Sí                              | Sí                          |
| Denunciar (lista cerrada, ponderado)             | No      | Sí                           | Sí                              | Sí                          |
| Ocultar comentarios de sus posteos               | No      | No                           | Sí, solo en los suyos           | Sí, cualquiera              |
| Editar/borrar lo propio                          | No      | Sí (15 min, ver abajo)       | Sí (15 min posteos/comentarios) | Cualquiera (ocultar/borrar) |
| Mostrar cargo / publicar reconocimiento          | No      | Miembro: sí, opt-in          | Elige el reconocimiento         | No                          |
| Revisar la cola de moderación                    | No      | No                           | No                              | Sí                          |

Notas:

- **Conteos**: «Me sirvió» y reposts se cuentan, pero el total **solo lo
  ve el autor** (la empresa dueña o la persona autora) en su panel o en
  su respuesta de API autenticada. En público no se muestra ningún
  conteo. Compartir no cuenta nada.
- **Edición**: posteos y comentarios se editan dentro de los **15 minutos**
  de creados; la edición deja la marca «editado» visible (`edited_at`).
  En artículos la edición sigue como hasta ahora (re-render al guardar),
  con `updated_at` visible.
- **Empresa aprobada**: `companies.status = 'pending'` no publica ni
  repostea ([`company-panel.md`](company-panel.md)). Hereda el 2FA
  obligatorio y el fallo cerrado sin `JOBIT_SECRET_KEY_FILE`.
- **Miembros**: mostrar el cargo es opt-in del miembro; el reconocimiento
  lo elige la empresa pero lo publica el miembro. Ser miembro sigue sin
  dar acceso al panel.

## Rutas

Siguen el patrón actual: la API sirve las páginas indexables y nginx las
pone delante de la app ([`api.md`](api.md)); el JSON va por `/api`.

### Públicas (SSR, para SEO y agentes)

| Ruta                                           | Qué es                                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| `/publicaciones`                               | Feed cronológico. Filtros por `?tipo=`, `?empresa=` y `?tag=`.                  |
| `/empresas/<slug>/posts/<id>`                  | Permalink de un posteo de empresa, con hilo o comentarios.                      |
| `/personas/<handle>/posts/<id>`                | Permalink de un posteo de una persona (cita o repost con texto).                |
| `/empresas/<slug>`                             | Página pública existente; suma posteos, artículos, miembros visibles y eventos. |
| `/empresas/<slug>/articulos`                   | Índice de artículos de la empresa (fase 3).                                     |
| `/empresas/<slug>/articulos/<slug>`            | Artículo indexable, URL propia.                                                 |
| `/personas/<handle>`                           | Perfil público, solo si lo activó (fase 4).                                     |
| `/personas/<handle>.md`, `/empresas/<slug>.md` | Versión Markdown automática del perfil, para agentes de IA.                     |
| `/empresas/<slug>/posts/<id>/invitacion`       | Invitación a un evento: enlace y QR con el logo, centrado (ver «Eventos»).      |

### API pública de lectura (JSON)

| Ruta                                                 | Qué devuelve                                                                    |
| ---------------------------------------------------- | ------------------------------------------------------------------------------- |
| `GET /api/publicaciones?tipo=&empresa=&tag=&cursor=` | Página del feed, cronológica, solo `published`, sin conteos.                    |
| `GET /api/publicaciones/:id`                         | Posteo con hilo/comentarios. Los conteos vienen solo si el autor pide logueado. |
| `GET /api/empresas/:slug/publicaciones`              | Posteos y artículos de una empresa.                                             |
| `GET /api/empresas/:slug/articulos/:articulo`        | Un artículo (el SSR consume lo mismo).                                          |
| `GET /api/personas/:handle`                          | Perfil público y sus reposts (404 si no está activado).                         |
| `GET /api/grafo?tag=&kind=&q=`                       | Nodos y aristas públicas del grafo (solo lectura, fase 6).                      |
| `GET /api/proyectos?q=`                              | Proyectos públicos buscables (nodos del grafo, fase 6).                         |

### API de empresa (`jobit_company`, alcance `/api/empresas`)

| Ruta                                                              | Qué hace                                                                              |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `GET/POST /api/empresas/publicaciones`, `POST .../:id/hilo`       | Publicar y seguir hilos propios (aprobación + 2FA de la sesión).                      |
| `PATCH/DELETE /api/empresas/publicaciones/:id`                    | Editar (15 min, «editado») o borrar suave lo propio.                                  |
| `POST/DELETE /api/empresas/publicaciones/:id/imagenes[/:imageId]` | Imágenes (pipeline, presets nuevos) con texto alternativo.                            |
| `POST /api/empresas/publicaciones/:id/ocultar`                    | Ocultar un comentario ajeno en un posteo propio (`hidden_company`).                   |
| `POST /api/empresas/publicaciones/:id/repost`, `.../citar`        | Repostear a una persona (puro o con comentario).                                      |
| `POST /api/empresas/endorsements`, `DELETE .../:id`               | Dar/quitar un endorsement a una persona (público, revocable).                         |
| `POST /api/empresas/reconocimientos`                              | Elegir el reconocimiento del período para un miembro.                                 |
| `GET /api/empresas/metricas-publicaciones`                        | Conteos por día de lo propio (extiende [`metricas-empresa.md`](metricas-empresa.md)). |

### API persona (`jobit_session`, alcance `/api`)

| Ruta                                                        | Qué hace                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------- |
| `POST /api/publicaciones/:id/comentarios`                   | Comentar (≤500, Markdown de comentario, 2 niveles). Pasa por los filtros. |
| `POST /api/publicaciones/:id/repost` / `.../citar`          | Repost puro / con comentario.                                             |
| `PUT/DELETE /api/publicaciones/:id/me-sirvio`               | Poner/quitar «Me sirvió».                                                 |
| `POST /api/me/guardados/compartir`                          | Publicar una carpeta de guardados (solo esa lista; revocable).            |
| `POST /api/publicaciones/:id/denunciar`                     | Denunciar con un motivo de la lista cerrada.                              |
| `GET/PATCH /api/me/perfil-publico`                          | Activar el perfil, headline, bio, avatar, cambiar handle (301).           |
| `GET/PATCH /api/me/intereses`, `/api/me/siguiendo`          | Intereses declarados y a quién sigue: base del digest (fase 7).           |
| `GET/POST /api/me/mensajes`, `PATCH /api/me/mensajes/prefs` | Bandejas principal/separada y categorías aceptadas (fase 6).              |

Los guardados y sus carpetas **no tienen endpoints**: viven en el
navegador y en el sync cifrado existente; exportar es del cliente.

### API admin (`jobit_admin`, alcance `/api/admin`)

| Ruta                                     | Qué hace                                                            |
| ---------------------------------------- | ------------------------------------------------------------------- |
| `GET /api/admin/moderacion?estado=held`  | Baja confianza, apelaciones, muestra aleatoria y posibles brigadas. |
| `POST /api/admin/moderacion/:id/aprobar` | Publica lo retenido.                                                |
| `POST /api/admin/moderacion/:id/ocultar` | Pasa a `hidden_admin`.                                              |
| `DELETE /api/admin/moderacion/:id`       | Pasa a `deleted` (purga a los 30 días).                             |
| `POST /api/admin/moderacion/pausa`       | Kill switch: pausa comentarios global o por empresa.                |

En el panel de empresa, Publicaciones es un área más (áreas separadas,
un guardado por área) en `/empresas/<slug>/admin`; no un scroll nuevo.

## Formato de artículo y de comentario

**Markdown restringido, guardado como fuente, renderizado en el servidor
con el mismo sanitizador.** Nada de HTML del autor llega a la base.

Artículo (`body_md`): párrafos, `##`/`###` (el `#` es el campo `title`),
listas, cita en bloque, negrita, cursiva, código en línea y bloque, línea
divisoria, enlaces `https://` con `rel="noopener"`, e imágenes en línea
solo por token `![alt](asset:<asset_id>)` resuelto contra `post_images`
del mismo artículo. La portada va aparte (`cover_path`).

Comentario (≤500 caracteres, mismo renderer, subconjunto menor): párrafos
cortos, enlaces `[texto](url)` `https://`, cita con `>`, y una **fuente**
como línea final `Fuente: [texto](url)`, renderizada como cita al pie del
comentario. Sin encabezados ni imágenes.

Por qué no un editor rich-text con HTML guardado: el HTML exige sanitizar
igual pero el resultado es infinito (Word pega etiquetas y estilos que
heredamos para siempre); la fuente Markdown es legible, exportable y
rendible de forma determinística en el servidor para el SSR, y la
jerarquía se valida al guardar. El costo (vista previa menos WYSIWYG) se
cubre mostrando la vista previa con el mismo render del servidor.

## Imágenes

Todo pasa por el pipeline único `optimizeImage` ([`imagenes.md`](imagenes.md)):
valida por cabecera, decodifica con topes, aplica EXIF, recodifica a WebP
sin metadatos y nombra por hash con caché inmutable. Solo hacen falta
presets nuevos en `IMAGE_PRESETS`:

| Preset propuesto | Uso                       | Ancho máx. | Notas                                       |
| ---------------- | ------------------------- | ---------- | ------------------------------------------- |
| `post`           | Imágenes de posteo (≤4)   | 1600 px    | Mismo criterio que `banner`, calidad 82.    |
| `article-cover`  | Portada de artículo       | 1600 px    | Sin recorte en el pipeline: recorta la CSS. |
| `article-inline` | Imágenes en el cuerpo     | 1600 px    | Puede compartir preset con `post`.          |
| `avatar`         | Avatar de persona         | 512 px     | Como `logo`, con transparencia.             |
| `share-card`     | Tarjeta de reconocimiento | 1200 px    | Generada en el servidor, no subida.         |

El texto alternativo se guarda en `post_images.alt_text` y es obligatorio
para publicar con imagen.

## Eventos

Un posteo `topic = 'evento'` con fecha, lugar, costo y reglas se muestra:

- **En un mapa** (marcador en `event_lat`/`event_lng`) con **mapcn**, la
  librería de mapas estilo shadcn sobre MapLibre que ya usa el repo:
  componente adaptado en `web/src/components/map/Map.tsx` (origen
  [mapcn](https://github.com/AnmolSaini16/mapcn), MIT) con
  `maplibre-gl` como dependencia de `web/`. Los **tiles son de CARTO**
  (datos de OpenStreetMap), se piden desde el navegador solo cuando la
  persona abre el mapa, y el proveedor de tiles ve esa consulta (IP y
  zona pedida), igual que hoy en las fichas de ofertas.
- El **tiempo de viaje aproximado se calcula en el navegador** desde la
  ubicación que la persona comparte ahí: la ubicación **nunca llega a
  nuestro servidor**. El navegador consulta al proveedor de rutas
  elegido (pregunta abierta cuál), que por tanto ve el origen y el
  destino de la consulta; eso se avisa en la interfaz. Sin permiso de
  ubicación, el mapa se muestra sin el tiempo de viaje.
- Costo y reglas visibles en la tarjeta y en el permalink.
- **Invitación**: enlace `/empresas/<slug>/posts/<id>/invitacion` con
  código QR (logo de JobIt en el centro) para imprimir o compartir.
- **Futuro**: pases Apple/Google Wallet al evento — Apple exige licencia
  de desarrollador paga; queda anotado, no entra en las fases salvo
  decisión posterior.

## Moderación

Una cola revisada por una persona no escala: el grueso lo decide un
**modelo de decisión**, y las personas revisan solo lo que el modelo no
tiene claro.

Al crear un comentario (y, para empresas, un posteo):

1. Sesión válida, límites de velocidad y kill switch apagado (ver abajo).
2. **Reglas previas**: lista de términos bloqueados y política de enlaces
   (un enlace no permitido baja la confianza; la política para cuentas
   nuevas sigue abierta).
3. **Modelo clasificador**: decide **publicar / retener / rechazar** con
   un puntaje de confianza y motivos de una **lista cerrada** (p. ej.
   `spam`, `acoso`, `odio`, `enlace_no_permitido`, `bajo_confianza`).
   Las denuncias ponderadas entran al mismo modelo como una señal más
   (ver abajo); ninguna denuncia sola decide nada.

Decisiones: confianza alta para publicar → `published` al instante.
Confianza alta contra → rechazo directo (`hidden_admin`), con aviso al
autor. Zona baja de confianza → `held`, invisible en público, hasta
revisión humana. **El autor es notificado** cuando su comentario queda
retenido u oculto y puede **apelar**; las apelaciones las revisa una
persona. Los umbrales se ajustan con la precisión medida (ver abajo).

**Qué ve el modelo**: solo el texto del comentario/posteo y contexto
público (el hilo público, la antigüedad y el historial público de la
cuenta). **Nunca** comportamiento de lectura, IP ni agente de usuario.

**Registro de decisiones**: cada decisión se guarda en
`moderation_decisions` (`post_id`, decisión, confianza, motivos,
`model_version`, revisor si hubo humano, `created_at`) sin datos
personales más allá del `id` de la cuenta autora — alcanza para auditar
y medir, sin armar un historial de lectura.

**Revisión humana** (en `/admin`, patrón `moderation_reviews` de
servicios): solo tres cosas — casos de **baja confianza**, **apelaciones**
y una **muestra aleatoria chica** de lo decidido, que sirve para medir la
precisión del modelo y ajustar los umbrales. Sin muestra no hay ajuste:
los umbrales salen de esos números, no de intuición.

**Kill switch**: un interruptor pausa los comentarios en todo el sitio o
solo en los posteos de una empresa (ajuste de la empresa, con override de
administración). Pausado, crear un comentario responde «pausado» sin
guardar nada; lo ya publicado no se toca.

### Denuncias ponderadas (anti-brigada)

- Solo con cuenta de persona o de empresa; motivo de una **lista cerrada**
  (`spam`, `acoso`, `odio_o_violencia`, `falso_engañoso`, `ilegal`,
  `suplantacion`). Sin texto libre.
- Cada denuncia suma un **peso**: antigüedad de la cuenta + historial del
  denunciante (denuncias estimadas vs desestimadas, en
  `reporter_stats`). Cuentas nuevas o con desestimaciones pesan poco.
- **Detección coordinada**: muchas denuncias sobre un mismo ítem, en
  ventana corta, mayormente de cuentas nuevas ⇒ se marcan **las
  denuncias**, no el contenido: no suman, y la cola de `/admin` muestra
  el patrón como «posible brigada».
- El puntaje ponderado alimenta el modelo de decisión: lo que cruza el
  umbral con confianza baja va a revisión; con confianza alta contra, se
  oculta directo. Nunca manda el conteo crudo.
- Límite por cuenta de denuncias por día (ver «Límites»). Quién denunció
  nunca se muestra en público. Desestimadas: se borran a los 90 días.
- La empresa oculta comentarios ajenos en sus posteos al instante
  (`hidden_company`, reversible por ella o por administración).

Lo que no se guarda: IP, agente de usuario ni lectura de la cola. Las
decisiones y sus motivos sí, en `moderation_decisions`.

## Reacciones y conteos

| Acción                 | Modelo                                 | Quién ve el número                                          |
| ---------------------- | -------------------------------------- | ----------------------------------------------------------- |
| Me sirvió              | `post_reactions` por (persona, posteo) | Solo el autor                                               |
| Repost (puro o citado) | Fila en `posts`                        | Solo el autor del original                                  |
| Guardar                | Navegador + sync cifrado               | Nadie: sin conteo, ni siquiera para el autor en el servidor |
| Compartir              | Sin modelo                             | No se cuenta nada                                           |

«Solo el autor» significa: empresa dueña con `jobit_company`, o persona
autora con `jobit_session` sobre su propio posteo. La respuesta pública
no incluye conteos. `post_daily` (vistas y clics por día) sigue el modelo
de `offer_daily` y es lo único agregado que ve la empresa.

## Mensajes con categorías

Personas (y empresas con su identidad) pueden enviarse mensajes, pero
ningún mensaje llega a la bandeja principal sin pasar el filtro del
destinatario. Categorías cerradas de la v1: `propuesta_de_proyecto`,
`invitacion`, `oferta_laboral`, `mensaje_normal`.

- **El destinatario elige**: por categoría acepta mensajes de cualquiera,
  solo de quienes sigue/conoce, o de nadie (`message_prefs` por cuenta y
  categoría). Cambiar la regla vale desde el próximo mensaje.
- **Sin categoría o mal categorizado** (p. ej. un «mensaje normal» que el
  modelo de decisión clasifica como comercial): el mismo modelo de
  moderación lo detecta y lo manda a una **bandeja separada** («otros»),
  sin aviso en la principal. De ahí sale solo si la persona lo acepta.
- **Límites por remitente**: mensajes por minuto y conversaciones nuevas
  por día (tabla de «Límites»), con el peso de la cuenta igual que en las
  denuncias: cuenta nueva, poco crédito.
- **Datos personales**: los mensajes se conservan solo para las dos
  partes; cada persona puede **exportar** los suyos (JSON/Markdown) y
  **borrarlos** en cualquier momento, y al borrar la cuenta se borran con
  ella. El plazo de retención de lo no borrado queda como pregunta
  abierta. Cifrado extremo a extremo: también pregunta abierta — con
  E2EE el servidor no puede detectar la categoría ni moderada, y esa
  detección tendría que vivir en el cliente de cada destinatario.

## Notificaciones: digest inteligente

Un **digest** (lista corta y ordenada) armado desde lo **declarado**:
preferencias, a quién sigue la persona y sus intereses/hashtags — amigos
e intereses antes que cuentas al azar. **Nunca desde el comportamiento de
lectura**: qué se leyó, cuánto tiempo, qué se ignoró no entra.

La preferencia es **rankear en el cliente**: el servidor entrega los
candidatos que surgen de seguirs e intereses guardados en la cuenta
(datos declarados, no observados) y el navegador ordena. Sin sesiones,
sin «visto», el servidor no aprende del digest. Canal y frecuencia se
deciden en la fase 7 (ver preguntas abiertas).

## Encaje con la Zero Data Policy

| Se guarda                                                                           | Nunca se guarda                                                                                               |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Contenido publicado, reacciones y reposts de cuentas (acciones, no lecturas)        | Quién leyó qué: sin cuenta, IP, agente ni historial de lectura. Vistas solo agregadas por día en `post_daily` |
| Denuncias ponderadas y señales de moderación                                        | Ubicación del lector: el tiempo de viaje a un evento se calcula en el navegador y nunca se envía              |
| Guardados compartidos: solo la lista de una carpeta, publicada explícitamente       | El resto de los guardados de una persona (viven en su navegador, no en el servidor)                           |
| Grafo: solo datos públicos e intereses declarados, opt-in y editable por la persona | Rasgos inferidos, comportamiento de lectura, ni aristas sin fuente pública visible                            |
| Digest: candidatos desde declarados (siguendo, intereses)                           | Ranking desde lecturas, clics o tiempo de permanencia                                                         |
| Mensajes: solo para remitente y destinatario; exportables y borrables por cada uno  | Mensajes fuera de las categorías aceptadas en la bandeja principal; contenido servido a terceros              |

Leer no pide cuenta y no escribe nada por lector. El email de una persona
no aparece en ningún perfil, posteo ni arista.

## Límites de velocidad

Propuesta sobre el bucket en memoria actual (`api/src/limit.ts`,
[`api.md`](api.md)), afinable en implementación. Por cuenta, no por IP:

| Acción                   | Límite propuesto                                      |
| ------------------------ | ----------------------------------------------------- |
| Crear posteo (empresa)   | 10 por día y 3 por minuto                             |
| Crear artículo (empresa) | 3 por día                                             |
| Comentar (persona)       | 30 por hora y 5 por minuto                            |
| Reaccionar / repostear   | 60 por minuto                                         |
| Denunciar                | 20 por día (y peso decreciente)                       |
| Mensajes (remitente)     | 10 por minuto; conversaciones nuevas según antigüedad |
| Subir imagen             | Tope por dirección actual + pipeline (40 MP, 20 s)    |

## SEO y versiones para agentes

- SSR en la API, delante de la app por nginx, como las páginas indexables
  actuales. El HTML trae el contenido completo sin depender de JavaScript.
- Artículo: canonical, OG/Twitter con portada (o logo si no hay),
  `Article` JSON-LD. Posteo: canonical a su permalink, OG con la primera
  imagen. Evento: `Event` JSON-LD con fecha, lugar, costo y reglas.
- `held`, `hidden_*` y perfiles no activados: `404`; `deleted`: `410`.
  Los parámetros del feed canonizan a `/publicaciones`.
- Sitemap: artículos siempre; posteos solo raíz `published`.
- **`.md` para agentes**: `/personas/<handle>.md` y
  `/empresas/<slug>.md` sirven el perfil público en Markdown plano,
  generado desde la misma fuente que el HTML, con estructura fija:
  headline, about, proyectos, endorsements y posteos públicos —
  escapado como Markdown y **sin nada que no sea público**. Misma idea
  que `GET /api/jobs?format=txt` llevada a perfiles.

### Detección de agentes de IA

Cuando entra un agente, la página le ofrece la versión `.md`; el MCP la
sirve directo. La detección robusta, en orden:

1. **Negociación de contenido**: `Accept: text/markdown` en la misma URL
   devuelve el `.md` (con `Content-Type: text/markdown`).
2. **Descubrimiento**: `<link rel="alternate" type="text/markdown">` en
   **toda** página de perfil, de empresa y de posteo, y un **`/llms.txt`**
   raíz que lista perfiles, empresas y el feed.
3. **User-Agent como respaldo, nomás**: las pistas por agente
   (GPTBot/ClaudeBot/etc.) son poco confiables; sirven para ofrecer el
   enlace al `.md`, nunca para negar el HTML ni para servir otra cosa.

El **MCP server de JobIt** (`mcp/`) suma herramientas de solo lectura
sobre estos datos públicos: perfil y empresa en `.md`, un posteo público
y la consulta del grafo (fase 6).

## Accesibilidad

- HTML semántico: `<article>`, `<time datetime>`, listas para feed y
  comentarios, un solo `<h1>` por página.
- `alt_text` obligatorio; lo decorativo se marca como tal en el panel.
- Reacciones como botones con texto y `aria-pressed`; el composer usable
  con teclado, con foco visible y errores anunciados. El QR de invitación
  lleva siempre el enlace en texto al lado.
- Tokens de [`../DESIGN.md`](../DESIGN.md), íconos `lucide-react`, textos
  por el diccionario i18n (es/en/pt).
- El mapa de evento tiene alternativa textual: dirección, costo, reglas y
  tiempo de viaje en texto, nunca solo el mapa.
- Sin scroll infinito: botón «cargar más». Pasar el checklist de
  `DESIGN.md`, incluido movimiento reducido.

## Riesgos

- **Alcance**: esto convierte a JobIt en una red profesional (perfiles,
  endorsements, grafo, digest). Es otro producto encima del buscador de
  ofertas; cada fase tardía compite por atención con el núcleo. Por eso
  el grafo y el digest van últimos y son prescindibles sin romper el
  feed.
- **Moderación con una persona**: el modelo de decisión atiende el
  volumen, pero una persona sola le pone el techo a la revisión de baja
  confianza y apelaciones. El riesgo real pasa a ser otro: falsos
  rechazos silenciosos y una muestra aleatoria demasiado chica para
  medir la precisión de verdad. Por eso la muestra y el kill switch son
  parte del diseño, no un accesorio.
- **Ley 18.331 (datos personales, Uruguay)**: perfiles, grafo y
  endorsements son datos personales aunque sean públicos. La base legal
  es el consentimiento informado al activar el perfil (opt-in), con
  finalidad declarada; derechos de acceso, rectificación, cancelación y
  oposición ejercibles desde la cuenta (quitarse del grafo, ocultar
  endorsements, desactivar el perfil); minimización (sin email, sin
  rasgos inferidos); medidas de seguridad acordes; y borrado efectivo
  con plazo (purga de `deleted` a los 30 días, denuncias desestimadas a
  los 90). Esto no es asesoramiento legal: antes de la fase 4 conviene
  revisar [`legal.md`](legal.md) y, si aplica, el registro ante la URCDP.

## Plan por fases

| Fase                                      | Qué entrega                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Posteos, feed y página de empresa     | Tabla `posts` + imágenes (preset `post`) + `post_tags`, publicación de empresas aprobadas, feed cronológico filtrable por tipo, empresa y hashtag, permalink `/empresas/<slug>/posts/<id>`, edición 15 min con «editado», sección de posteos en `/empresas/<slug>` (reemplaza el lugar reservado de #205) y área «Publicaciones» en el panel. Sin comentarios todavía.                                                                                                                               |
| 2 — Comentarios y moderación              | Comentarios de personas (≤500, Markdown de comentario con citas y `Fuente:`, 2 niveles), modelo de decisión (publicar/rechazar directo, `held` solo en baja confianza) con motivos cerrados, aviso y apelación del autor, revisión humana solo de baja confianza, apelaciones y muestra de precisión, denuncias ponderadas con lista cerrada y detección de brigadas, kill switch, y ocultar por la empresa.                                                                                         |
| 3 — Artículos y eventos                   | `format = 'article'` (título, slug cambiable con 301, `body_md`, índice `/empresas/<slug>/articulos`, portada e imágenes en línea), SSR con OG/JSON-LD y sitemap, y eventos completos: mapa con mapcn (tiles CARTO) + tiempo de viaje en el navegador, costo, reglas e invitación con QR. Wallet queda como futuro anoteado.                                                                                                                                                                         |
| 4 — Perfiles, reposts, guardados y avales | Perfil público de persona (headline, bio, avatar por pipeline, handle cambiable con 301, versiones `.md` de personas y empresas), repost puro y con comentario (incluido empresa → persona), «Me sirvió» (conteos solo para el autor), guardados en el navegador con carpetas manuales e inteligentes por hashtag, export Markdown/JSON y carpeta compartida de solo lectura, endorsements revocables, cargo visible del miembro y reconocimiento «empleado del mes» con tarjeta para compartir.     |
| 5 — Notas de la comunidad                 | Se decide el modelo recién acá (quién escribe, quién aprueba, qué se muestra si hay desacuerdo) y, si se aprueba, una tabla `post_notes` posterior sin tocar `posts`.                                                                                                                                                                                                                                                                                                                                |
| 6 — Grafo de conexión                     | Nodos persona/empresa/proyecto público (buscables), aristas tipadas y ponderadas desde datos públicos e intereses declarados, propuestas que confirma cada dueño, edición/baja por la persona, y consulta de solo lectura para agentes (`/api/grafo` y herramientas MCP). Enfoque MindVault, con las restricciones Zero Data de arriba. Suma mensajes con categorías: prefs del destinatario, bandeja separada para lo no categorizado o mal categorizado, límites por remitente, exportar y borrar. |
| 7 — Digest inteligente                    | Notificaciones como digest rankeado en el cliente desde preferencias, siguiendo e intereses declarados (amigos e intereses antes que azar), sin tocar el comportamiento de lectura.                                                                                                                                                                                                                                                                                                                  |

Cada fase es un PR contra `develop` con su entrada de changelog y los
docs actualizados en el mismo PR, como el resto del repo.

## Preguntas abiertas

- ¿La empresa puede repostear a otra empresa, o solo a personas? (Decidido: empresa → persona.)
- Endorsement: ¿lleva texto libre además del aval, o es un sello solo? ¿Uno por empresa y persona?
- Miembro: ¿el cargo visible lo carga la empresa o lo confirma el miembro? ¿El reconocimiento lleva texto libre?
- ¿Política de enlaces para cuentas nuevas que comentan (sin enlaces hasta cierta antigüedad)?
- Eventos: ¿qué proveedor de rutas consulta el navegador para el tiempo de viaje? (Los tiles ya son CARTO vía mapcn; el proveedor de rutas ve origen y destino de la consulta.)
- Moderación: ¿qué modelo/proveedor clasificador y qué umbrales iniciales? (Se ajustan con la muestra de precisión.)
- Grafo: ¿quién crea un proyecto público y con qué aprobación? Confirmar la propuesta seguir (unidireccional) / conectar (mutuo).
- Mensajes: ¿plazo de retención de lo no borrado? ¿Cifrado extremo a extremo (con E2EE no hay detección de categoría en el servidor)? ¿Qué categorías puede mandar una empresa?
- Digest: ¿canal (in-app, correo, push), frecuencia (diario/semanal) y quién puede apagarlo por categoría?
- Fase 5 (notas): ¿quién puede escribir una nota, quién la aprueba y qué se muestra si hay desacuerdo?
