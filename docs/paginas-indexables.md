# Páginas indexables

La app es una sola URL con query params. Lo que un buscador o un scraper de
enlaces tiene que poder leer sin ejecutar JavaScript lo sirve la API como
documentos HTML sueltos (un archivo por página en `api/src/pages/`, rutas en
`api/src/site.ts`) y nginx
los pone delante de la app (`deploy/nginx.conf`, y `web/vite.config.ts` en
desarrollo).

| Ruta                                                                                                                  | Para quién                                               | JSON-LD                                                  |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------- |
| `/empleo/<id>`                                                                                                        | Quien busca: ficha de una oferta                         | `JobPosting`, solo en ofertas propias sin enlace externo |
| `/rubro/<slug>`, `/departamento/<d>`, `/puesto/<slug>`, `/puesto/<slug>/<d>`                                          | Quien busca: listados                                    | `WebPage`, `ItemList`                                    |
| `/mercado`                                                                                                            | Quien busca                                              | —                                                        |
| `/emprender` (y `/emprendedores` → 301)                                                                               | Quien tiene o abre un negocio: indicadores con su fuente | `WebPage`, `ItemList`, `FAQPage`                         |
| `/emprender/<sector>`                                                                                                 | Quien abre un negocio en ese sector (datos del INE)      | `WebPage`, `BreadcrumbList`, `FAQPage`                   |
| `/servicios`, `/servicios/rubro/<rubro>`                                                                              | Quien busca un oficio o servicio                         | `WebPage`, `ItemList`                                    |
| `/entrevista/<rubro>`                                                                                                 | Quien busca: guía de entrevista                          | `FAQPage`                                                |
| `/trabajo-sin-experiencia`, `/primer-empleo`, `/trabajo-para-estudiantes`, `/trabajo-part-time`, `/llamados-publicos` | Quien busca su primer empleo o medio horario             | `WebPage`, `FAQPage`, `ItemList`                         |
| `/donde-buscar-trabajo-en-uruguay`                                                                                    | Quien pregunta en qué páginas buscar trabajo             | `WebPage`, `ItemList`, `FAQPage`                         |
| `/comparativas` y `/comparativas/<slug>`                                                                              | Quien compara portales de empleo                         | `WebPage`, `FAQPage`                                     |
| `/que-es-jobit`                                                                                                       | Quien busca saber qué es JobIt (y desambiguar la marca)  | `Organization`, `WebPage`, `FAQPage`                     |
| `/precios` (y `/pricing` → 301)                                                                                       | Quien quiere saber si es gratis                          | `WebPage`, `FAQPage`                                     |
| `/servicios/<slug>`                                                                                                   | Quien busca un servicio                                  | `Service`, `ProfilePage`                                 |
| `/publicar`                                                                                                           | **Quien quiere publicar**: qué hace el panel de empresa  | `WebPage`                                                |
| `/design`                                                                                                             | Diseño, marca y prensa: cómo está hecha la interfaz      | `WebPage`                                                |
| `/press`                                                                                                              | Prensa: qué es JobIt, en una línea y en un párrafo       | `WebPage`                                                |
| `/investors`                                                                                                          | Inversores y alianzas: tesis, producto y modelo          | `WebPage`                                                |
| `/contacto`                                                                                                           | Quien necesita escribirnos                               | `WebPage`                                                |
| `/sitemap.xml`                                                                                                        | Buscadores                                               | —                                                        |

Los listados por departamento (`/departamento/<d>`) y `/mercado` usan los
diecinueve departamentos oficiales con su nombre canónico
(`departmentOf()` de `worker/src/departments.ts`): una variante con otra
capitalización responde 301 a la canónica y un valor que no es departamento
(como `Uruguay`) da 404 y no entra al sitemap.

Los listados se titulan «Ofertas de trabajo …: N avisos (mes de año)» y dicen
la fecha del último scrapeo. `/puesto/<slug>/<departamento>` existe desde 5
avisos (`MIN_COMBO_OFFERS`); con menos da 404 y no entra al sitemap.

## Dos públicos

Quien busca trabajo y quien contrata buscan cosas distintas. `/publicar` es la
puerta indexable de empresas y emprendimientos: dice qué hace el panel y manda a
`/empresas/entrar`, que es una app sin texto que leer. Solo promete lo que el panel
hace hoy; si el panel cambia, cambia esta página. El título y el H1 apuntan a
«publicar oferta de empleo gratis en Uruguay» y una sección responde «Dónde
publicar una oferta de empleo en Uruguay» con lo que ofrecen JobIt, Computrabajo y
Vía Trabajo (datos leídos el 21/12/2026 en `PUBLISH_FAQ`). La guía
`/trabajo-part-time` usa «Trabajo de medio tiempo en Uruguay (part time)» en title
y H1, con el slug histórico.

Todas las páginas llevan en el pie un enlace a `/publicar`.

## Páginas AEO (audit OpenAEO, issue #332)

Las páginas de `api/src/pages/aeo.ts` responden lo que un asistente de IA o un
buscador pregunta sobre trabajo en Uruguay. La portada (`web/index.html`) trae
contenido inicial dentro de `#root` visible sin JavaScript, con la definición de
JobIt Uruguay, enlaces a estas páginas y `Organization` con `alternateName` y
`disambiguatingDescription` para no mezclarla con otros homónimos. `llms.txt`
desambigua igual. El runbook del audit y el kit de outreach viven en
[`docs/aeo/`](aeo/README.md).

`/donde-buscar-trabajo-en-uruguay` (`api/src/pages/portals.ts`) lista los portales por
orden alfabético, con JobIt primero y declarado como propio. Lo que dice de cada
sitio se leyó en su propia página el día de `PORTALS_CHECKED`; las cantidades son
las ofertas del feed por fuente y sin feed no se muestran.

Los rastreadores declarados, incluidos los de asistentes de IA, tienen su propio
límite de lectura (`CRAWLER_UA` en `api/src/index.ts`). La portada en texto plano
sale solo para clientes de consola o para quien no acepta HTML.

## Las páginas de marca

`/design`, `/press`, `/investors` y `/contacto` (`designPageHtml`,
`pressPageHtml`, `investorsPageHtml` y `contactPageHtml`) son la cara pública del
producto para quien escribe, invierte o arma una alianza:

Layout común: isla de cabecera (eyebrow, h1, lede y hasta dos botones), una barra
de pastillas con las cuatro páginas (la actual con `aria-current`, desplazable en
teléfono) y secciones en grillas de tarjetas. `/publicar` usa la misma isla y las
grillas, pero no está en la barra: enlaza desde inversores y contacto.

- `/design` es la referencia: principios, colores con los hex claro y oscuro de
  `web/src/theme.css`, tabla de contraste calculada en el render (`contrastRatio`,
  AA 4,5:1), tipografía, esquinas y sombras, una tabla de movimiento, botones,
  accesibilidad y los archivos de marca con vista previa y descarga. Si la app
  cambia un token, cambia acá.
- `/press` es el material de prensa: la línea en la isla, el párrafo, los datos
  en `dl` y los mismos archivos de marca. No lleva números de tracción inventados.
- `/investors` junta la tesis, lo que está construido hoy (con enlaces), cómo gana
  dinero (gratis contra funciones de IA "en preparación", que no se presentan como
  activas), las alianzas que busca y la sección de datos, con un cierre en isla.
- `/contacto` es un solo correo con cuatro temas, cada uno con su botón y su
  asunto. No hay formulario: no hay base de datos que llenar y nada que registrar.
  La app tiene el mismo correo en `?view=help` (`web/src/lib/contact.ts`).

El tema lo pinta un script inline antes del primer render, con la misma lógica que
`web/index.html` (`jobit.prefs.v1`, escala, movimiento y alto contraste); sin
preferencia guardada manda `prefers-color-scheme`. No hay CSP en Nginx que lo
bloquee.

El correo vive en `CONTACT_EMAIL` (`api/src/pages/components.ts` y
`web/src/lib/contact.ts`): si cambia, cambia en los dos lados. Estas páginas no
prometen nada que el producto no haga: lo que todavía no existe se nombra como
parte del plan, no como una función.

## Los listados y las páginas de lectura

`/rubro/<slug>`, `/departamento/<d>`, `/puesto/<slug>`, `/mercado`, las guías de
entrevista, `/recursos`, `/empresas/<slug>`, `/servicios/<slug>` y el 404 usan el
mismo molde que las páginas de marca (`hero`, `section`, `grid`, `card` y las
piezas nuevas `dataTable`, `panel` y `stack` de `api/src/pages/components.ts`):
una isla de cabecera (rótulo, h1, bajada y botones), y debajo secciones con
título. El contenedor es ancho (`wrap wide`) en los listados, `/mercado` y la
página de empresa, y de lectura (44 rem) en las guías, los recursos, los
servicios y el 404.

- **Listados.** `listPageHtml` pone la isla con "Ver y filtrar en JobIt" y "Ver el
  mercado laboral", y una sección "Ofertas abiertas" con la cantidad (y "mostrando
  las primeras 100" si hay más). Si el departamento tiene ofertas sin experiencia,
  el título y el H1 pasan a `Trabajo sin experiencia en <departamento>`, sale una
  sección `Ofertas sin experiencia en <departamento>` antes que `Todas las ofertas
en <departamento>`, y el botón del tablero filtra por `no_experience=true`. Cada oferta es un `<li>` de `ul.jobs`: una
  tarjeta con el enlace estirado sobre toda ella (`a::after`), empresa y lugar con
  íconos de Lucide, borde de marca al pasar el mouse y foco visible en la tarjeta
  entera. El HTML sigue siendo `<li><a href="/empleo/<id>">…</a><div
class="where">…</div></li>`: el mismo marcado sirve a `/empresas/<slug>` y a
  los recursos.
- **`/mercado`.** Cuatro tarjetas de ranking (`.rank`): puestos, rubros,
  departamentos y habilidades, con la cantidad y una barra relativa al primero
  (`--w`). Puestos, rubros y departamentos enlazan a su listado, así que el
  ranking también es navegación interna; las habilidades no tienen página y no
  enlazan.
- **Texto de lectura.** Las preguntas y los temas de las guías de entrevista van
  en tarjetas (`panel` dentro de `stack`), y las tablas de datos (resumen de
  empresa, precios y horarios de un servicio) en `dataTable`, sin desplazamiento
  lateral en teléfono. Las filas y los textos de las tablas no cambian.

## La ficha `/empleo/<id>`

Es HTML sin JS (`jobPageHtml` en `api/src/pages/job.ts`) con el mismo orden que el
modal de la app: cabecera (título, empresa, lugar, fecha), chips (`JobChips`),
sueldo y cierre destacados, **Descripción** con sus viñetas y títulos
(`parseBlocks`, versión corta de `web/src/lib/description.ts`), una sección
**Requisitos** aparte (un ítem con tilde por línea) y el botón de postularse
fijo abajo: si las inscripciones todavía no abrieron, esa barra muestra un aviso
plano con reloj en vez del botón, sin borde ni caja propios. Los íconos son SVG
de Lucide en línea.

Debajo, el bloque **Seguí buscando en JobIt**: "Buscar en JobIt" lleva a
`/?category=<rubro>&department=<depto>`, y enlaces a `/puesto/`, `/rubro/` y
`/departamento/` de la oferta. Si el feed tiene ofertas parecidas
(`similarJobs`: mismo puesto pesa más que mismo rubro, el departamento
desempata) salen hasta 4 como tarjetas; se arman con el feed ya cargado, sin
consultas nuevas.

**Texto de la descripción.** Antes de darle forma, `normalizeDescription`
(`worker/src/description-text.ts`, compartido con `web/src/lib/description.ts`)
la limpia: corta los párrafos largos por oración (cada 2 o 3 oraciones o ~280
caracteres, sin cortar en "art.", "Nº", "Prof.", iniciales ni horas como
"11.00"), convierte en lista una línea que termina en ":" seguida de líneas
cortas sin punto, saca las líneas repetidas exactas y separa el lugar y el
horario de atención. Las direcciones web van enlazadas (sin el `)` que cierra
un paréntesis) y las leyes con su fecha apuntan a IMPO.

**Lugar y cierre** van juntos en `.facts`, apilados en un solo flujo vertical
(una columna: sueldo o cierre según corresponda y, debajo, "Dónde se trabaja"),
sin columnas laterales ni altura desperdiciada. El bloque "Dónde se trabaja"
lleva la dirección, el horario de atención una sola vez ("Atención: …") y el
enlace al mapa, y ocupa el ancho de la columna única con sus acciones y su
mapa.

**Isla "En qué encajás".** La ficha no corre JS propio, salvo una isla de
`web/src/islands/job.ts` (entrada de Vite `job-island`). El servidor deja un
`<div id="job-fit">` y los datos de la oferta en `<script type="application/json"
id="job-data">`. La entrada mide un par de KB: mira `jobit.prefs.v1` en
`localStorage` y, solo si hay perfil, trae `job-fit.tsx` (React, motion, el
aura) y monta `JobFit` con el perfil local. Sin perfil no baja nada más.
Nada se manda al servidor: el cálculo es en el navegador, igual que en la app.
El script lo resuelve la API leyendo `.vite/manifest.json` del build
(`api/src/island.ts`: `WEB_ROOT`, `/var/www/jobs.wefaber.net` o `web/dist`); sin
manifest la ficha sale sin isla, ni hueco ni datos. En desarrollo `ISLAND_SRC`
(lo setea `scripts/dev.ts`) apunta a `/src/islands/job.ts` para que la sirva
Vite, y la ficha mete el preámbulo de React Refresh para que la isla monte
igual que en la app. Sigue al sistema en claro y oscuro
(`prefers-color-scheme`), no al tema de la app, para no desentonar con la
ficha. Su CSS (`islands/job.css`) no trae el reset completo de Tailwind ni el
`body`: solo los tokens, el aura (`web/src/theme.css`, que la app también
importa), las utilidades y un reset mínimo acotado a `#job-fit`, `.place-map` y
`.place-commute` para que las reglas de elemento de la ficha no pisen los
componentes.

**En desarrollo.** `bun run dev` levanta API y web con la isla de Vite; la
píldora «Páginas» abajo a la izquierda del tablero
(`web/src/components/dev/DirectLinksOverlay.tsx`, solo con `import.meta.env.DEV`)
abre los links directos que no viven en la barra de la app —ficha de oferta
`/empleo/:id` (un id real de `/api/jobs?limit=1` o el de ejemplo si no hay
ofertas), listados por puesto, rubro y departamento, `/mercado`, `/empresas` y
las páginas de marca— en otra pestaña. La ficha también se puede abrir a mano
con `/empleo/66f3f46c1b3f`.

Todas las páginas del servidor (`layout()` en `api/src/pages/layout.ts`) suman
en desarrollo el cliente de `@wefaber/annotate`; `api/src/pages/dev.ts` decide
según `ISLAND_SRC` (`/src/...` es desarrollo) y en producción no emite ningún
script de anotaciones. Las entradas HTML de Vite lo reciben del plugin.

**Mapa y traslado.** El bloque "Dónde se trabaja" lee `job.geo` (`{lat, lng,
label, source, place_id}`, opcional: `api/src/place.ts`). Con coordenadas y la
isla, "Ver en el mapa" es un botón: su clic importa `islands/job-map.tsx`
(mapcn + MapLibre en `web/src/components/map/`) y despliega el mapa con los
tiles de CARTO, que recién ahí se piden; sin clic la página no habla con
terceros. Al lado, "Cómo llegar" y "En auto" (Google Maps) y, con coordenadas,
"Pedir un Uber" son enlaces que abren la app de un tercero: nada se calcula ni se
guarda de nuestro lado. Sin `geo` y con dirección queda el enlace a
OpenStreetMap y los de Google; sin ninguno de los dos ni ciudad o departamento,
el bloque dice "Sin ubicación publicada".

Los estilos copian los tokens de `DESIGN.md` como propiedades CSS, claro y
oscuro (`[data-theme='dark']`, o `prefers-color-scheme` sin script). Los tokens
son los de la app: `muted`, `soft` y `faint` salen de la misma mezcla de
`theme.css` y pasan AA sobre `mist` y `surface`; el enlace va en `link`, subrayado.

## `JobPosting`

- Solo se marca una oferta que vive acá: fuente propia (`jobit`) y sin enlace
  de postulación externo (`isNativeOffer`). Las scrapeadas son de terceros y se
  enlazan al aviso original; marcarlas es lo que Google sanciona a los
  agregadores.
- `hiringOrganization` lleva `sameAs` con el sitio de la empresa cuando lo
  cargó (`company_url`, que sale de `companies.website`). Sin sitio, no se
  inventa.
- `validThrough` y `baseSalary` solo entran si la oferta los declara.

## Qué no cambia

Zero Data: ninguna de estas páginas registra quién las lee.
