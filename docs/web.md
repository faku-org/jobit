# Web

React 19 + Vite + TailwindCSS v4. Tiene varias entradas porque cada público se
baja solo lo suyo.

## Correr

```bash
bun run dev:web        # http://localhost:5173 (proxea /api a la API)
bun run build          # build de producción
bun run --cwd web preview
bun run --cwd web typecheck
cd web && bun test
```

En desarrollo el tablero muestra dos herramientas flotantes que el build no
incluye (`import.meta.env.DEV`): «Anotar» y, en la esquina inferior izquierda,
«Páginas» (`components/dev/DirectLinksOverlay.tsx`), un panel con los links
directos que no están en la navegación —la ficha de oferta `/empleo/:id` con un
id real o el de ejemplo, los listados de puesto/rubro/departamento, Mercado,
Empresas y las páginas de marca— para abrirlos en otra pestaña y comprobar que
funcionen. Los links salen de `lib/directLinks.ts`.

La herramienta de anotaciones también está en todas las páginas fuera del
tablero: `web/src/dev/annotate.tsx` monta `AnnotateOverlay` en su propio
contenedor (`#wefaber-annotate-root`) con `web/src/dev/annotate.css` (Tailwind
acotado y reset mínimo, como `islands/job.css`). En las páginas del servidor la
inyecta `api/src/pages/layout.ts` solo cuando `ISLAND_SRC` apunta a `/src/...`
(desarrollo), con el preámbulo de React Refresh; en las demás entradas HTML
(`admin`, `empresas`, `terminos`, `privacidad`) la inyecta un plugin de Vite
solo en `serve`. En producción no aparece ni el script ni el estilo. Comparte
la key `wefaber:annotate:v1` con el tablero.

En desarrollo, `web/vite.config.ts` proxea `/api`, `/empleo`, `/mercado`,
`/emprendedores`, `/rubro`, `/departamento` y `/puesto` hacia la API, y resuelve
`/empresas/entrar` y `/empresas/<slug>/admin` (el panel de la empresa, antes
del proxy de `/empresas`), `/admin`, `/terminos` y `/privacidad` igual que
nginx en producción. `/empresas` (el directorio) y `/empresa/` (el 301 a la
plural) también van a la API.

## Entradas

| Archivo           | Ruta                                         | Bundle                  | Para quién                  |
| ----------------- | -------------------------------------------- | ----------------------- | --------------------------- |
| `index.html`      | `/`                                          | `src/main.tsx`          | El tablero.                 |
| `empresas.html`   | `/empresas/entrar`, `/empresas/<slug>/admin` | `src/empresas/main.tsx` | El panel de empresa.        |
| `admin.html`      | `/admin`                                     | `src/admin/main.tsx`    | El panel de administración. |
| `terminos.html`   | `/terminos`                                  | `src/legal.ts`          | Términos. Sin React.        |
| `privacidad.html` | `/privacidad`                                | `src/legal.ts`          | Privacidad. Sin React.      |

## Estructura

```
src/
  main.tsx            entrada del tablero
  App.tsx             el tablero
  index.css           tokens de Tailwind (@theme) y base
  components/
    board/            isla, filtros, pestañas, guardadas/seguimiento
    command/          paleta Ctrl+K: comandos, búsqueda semántica y Ether (docs/ether.md)
    page/             PageHeader y PanelSection de las views propias
    help/             la página de ayuda
    news/             la página de novedades
    followup/         notas y entrevistas de una postulación (ver abajo)
    job/              tarjeta y ficha de una oferta
    market/           el informe del mercado
    business/         Emprendedores: secciones, indicadores y mercado (docs/emprendedores.md)
    profile/          onboarding, perfil, CV y preferencias de búsqueda (ver docs/perfil.md)
    settings/         Configuración: grupos y anclas (settings-groups.ts), la página con su índice, ConfigPanel (tarjeta clara)
    test/             el test de autoconocimiento (ver docs/autoconocimiento.md)
    account/          cuenta de usuario (alta, login, 2FA, sync)
    ui/               piezas chicas (embeds, confirmaciones, aura…)
  admin/              panel de administración
  empresas/           panel de empresa (ver docs/company-panel.md)
  lib/                lógica sin React (filtros, query, formato, sesión, países…)
  hooks/              hooks de React
  legal.ts            el JS mínimo de las legales
```

## Cascarón y carga

- `html`, `body`, `#root` y `.app-shell` miden como mínimo el viewport
  (`100dvh`). El área de contenido (`main`) mide al menos una pantalla completa
  y el pie va después: con poco contenido el pie queda debajo del pliegue (no
  se mueve al cambiar de vista ni al terminar una carga) y con contenido largo
  crece con la página.
- Los esqueletos de Suspense de las vistas propias conservan el margen superior
  de su página para no pegarse al contenedor: `mt-2` en Configuración y Test,
  `mt-6` en Changelog, Sueldo, Emprendedores, Ayuda y Postulaciones, `mt-4` en el Mapa;
  Noticias, Mercado y Seguimiento ya van dentro de un `mt-6`.

## Navegación

El estado de la pantalla vive en la URL (`lib/url.ts`, `hooks/useViewLink.ts`).

| URL                           | Qué abre                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                           | Ofertas. Con `?source=uruguayconcursa`, el filtro Estado.                                                                            |
| `/?view=services`             | Servicios (solo con `VITE_SERVICES_ENABLED=true`; si no, cae en Ofertas).                                                            |
| `/?view=saved`                | Guardadas. Con `&tab=tracking`, Seguimiento.                                                                                         |
| `/?view=market`               | Mercado.                                                                                                                             |
| `/?view=business#monotributo` | Emprendedores (en el menú de la isla); el ancla nombra la sección. Ver `emprendedores.md`.                                           |
| `/?view=settings#cv`          | Configuración: cuatro grupos (Sobre vos, Qué buscás, Autoconocimiento, Cuenta y privacidad); el ancla nombra una tarjeta o un grupo. |
| `/?view=news`                 | Novedades (en el menú de la isla).                                                                                                   |
| `/?view=help`                 | Ayuda (en el menú de la isla).                                                                                                       |
| `/?view=test`                 | Test de autoconocimiento (desde Perfil).                                                                                             |

La isla del tablero no tiene un botón por acceso: marca, búsqueda (Ctrl+K),
publicar y, en teléfono, filtros. Preferencias (tema e idioma), las páginas
(Configuración, Novedades, Emprendedores, Ayuda y Novedades de JobIt) y las acciones (feedback,
instalar) viven en un solo menú (`PreferencesMenu`) con grupos y roles
`menu`/`menuitem`. Esc y tocar afuera lo cierran.

En el teléfono (debajo de `md`) las pestañas van en una barra fija abajo
(`MobileTabBar`, la lista sale de `boardTabs.ts`): se esconde al bajar el scroll y
vuelve al subir, y la página reserva su alto para que no haya salto. Un botón fijo
arriba a la derecha (`MobileFilterButton`) lleva a los filtros desde cualquier punto.

Guardadas tiene el modo Comparar: casillas en las tarjetas, hasta 4, y abre el
Comparador de `?view=salary` con solo las elegidas (`lib/compareSelection.ts`).

Mercado se filtra por rubro (estado local; la API recibe `?category=`) y su sección
Zonas trae el mapa de calor por departamento. La geometría (`lib/uruguay.ts`, de
geoBoundaries, ODbL, © OpenStreetMap) se genera con `web/scripts/uruguay-shapes.ts`;
no se edita a mano.

Pestañas: Ofertas, Servicios, Guardadas, Mercado. Preferencias, perfil, novedades,
ayuda y test son páginas con `PageHeader` y sin pestañas. Cambiar de view o de pestaña de
Guardadas hace `pushState`; editar filtros hace `replaceState`.

Enlaces viejos: `?view=tracking` se lee como `?view=saved&tab=tracking` y
`?view=state` como `/?source=uruguayconcursa`; `?view=profile` (el perfil pasó a
pasó a ser Configuración) se lee como `?view=settings` y conserva
el ancla. La barra se reescribe con
`replaceState` al cargar. La regla de diseño está en `DESIGN.md` ("Navegación").

### Paleta Ctrl+K

`Ctrl+K` / `Cmd+K` en cualquier pantalla (o el botón Buscar de la isla) abre
`components/command/CommandPalette.tsx`: un diálogo modal con foco atrapado,
Esc y clic afuera para cerrar, scroll bloqueado y foco devuelto al botón de la
isla. Arranca con los comandos agrupados (`commands.ts`): vistas, acciones
(repetir el onboarding, Ether) y tarjetas de Configuración por su ancla
(`#id`), filtrados sin mayúsculas ni acentos. Al escribir dos letras o más,
`paletteSearch.ts` pide `GET /api/search?q=…&limit=5` con 300 ms de debounce y
`AbortController`; muestra cargando, sin resultados, error o 503 (sin embedder,
los comandos siguen funcionando) y una fila "Ver todos los resultados" que
navega a Ofertas con `?q=`. Elegir una oferta abre la ficha de siempre.

En cuentas premium, "Preguntale a Ether" cambia el panel al chat de
`EtherChat.tsx`: consulta `GET /api/ether/status` al abrir y después de cada
pregunta, exige aceptar el aviso de Anthropic antes de enviar, manda con
`POST /api/ether/ask` (Enter envía, Shift+Enter hace una línea nueva, tope de
1000 letras) y mapea cada error a un texto propio. La conversación vive solo en
memoria y se pierde al cerrar la paleta; el único dato local es el booleano
`jobit.ether.consent.v1`, que "Borrar todos mis datos" también limpia. Detalle
completo en [`ether.md`](ether.md).

## La lista de ofertas

- **Filtros en escritorio** (`FilterBar`, desde `md`): a la vista quedan solo
  Rubro, Departamento y Sin experiencia, en una sola fila bajo el buscador;
  el resto (Empresa, Jornada, Nivel,
  Modalidad, Publicadas, Estado, Solo similares, De mi experiencia y revisar
  descartadas) vive detrás de «Más filtros», que muestra cuántos hay activos
  (`desktopHiddenFilterCount` en `lib/types.ts`). En el teléfono no cambia
  nada: todo sigue en la hoja de filtros.
- **Tarjeta en el teléfono** (`JobCard`): Compartir, Guardar y Ocultar bajan a
  la fila de «Ver descripción y tips», solo íconos con blancos de 44 px y sin
  ocupar una fila propia: título y empresa quedan juntos arriba y la tarjeta
  no crece. En escritorio las acciones siguen arriba a la derecha. La casilla
  de Comparar no se mueve.
- **Scroll infinito** (`JobList`): un centinela de 1 px con
  `IntersectionObserver` (margen de 480 px) pide la página siguiente al
  acercarse al final; el botón «Ver más ofertas» queda visible como respaldo
  para teclado y lector, deshabilitado mientras carga. La paginación sigue
  siendo la de `useJobs` (50 por página) y las tarjetas animadas siguen
  topadas en las primeras 12.
- **Sin perfil**, la lista se ordena de primer empleo primero
  (`sort=first-job`); ver `docs/recomendador.md`.

## Mapa de búsqueda (Ofertas)

Ofertas tiene un selector **Lista | Mapa** (estado local de la pantalla; se
vuelve a Lista al cambiar de pestaña). En modo mapa el tablero se ensancha y
muestra a un lado el mapa de MapLibre (mismo componente con forma de mapcn que
`components/map/Map.tsx`) y al otro una lista compacta sincronizada.

- `GET /api/jobs/map` (ver `docs/api.md`) manda los puntos compactos de las
  ofertas filtradas con `job.geo`, hasta 5000. El cliente arma el GeoJSON:
  capa `heatmap` de ofertas y capa de clusters de empresas (`aggregateCompanies`
  en `lib/mapSearch.ts` agrupa por slug y promedia sus puntos).
- **Buscar en esta zona**: al mover el mapa aparece el botón; aplica `bbox` a la
  consulta y la lista y los puntos se recargan con la zona elegida. El chip
  «Zona del mapa» la quita.
- **Cerca de mí**: pide la ubicación al navegador, calcula la distancia
  haversine en el cliente y filtra por radio (5/10/25/50 km) sin mandar ni
  guardar el origen. **Sueldo** abre `SalaryRange` sobre los mismos puntos
  (rango local, sin viaje a la API).
- Click en un punto de oferta o en una tarjeta resalta y acerca el punto; la
  ficha completa se pide al abrir (`loadJob`). Click en una empresa muestra su
  nombre, cuántas ofertas tiene y un acceso para filtrar el tablero por ella.
- **Mosaicos**: sin configurar `VITE_MAP_STYLE_LIGHT` y `VITE_MAP_STYLE_DARK`
  (style JSON claro y oscuro servidos desde el mismo sitio; ver
  `web/.env.example`), MapLibre usa los mosaicos de CARTO/OpenStreetMap. El
  mapa solo se monta al elegir Mapa, con aviso de privacidad al lado, y el
  worker de MapLibre sale del propio build. El estilo propio (Protomaps/PMTiles
  en el VPS) queda para cuando exista el extracto y el servidor de mosaicos.

## Servicios (apagado por defecto)

La sección Servicios (pestaña, `/?view=services`, fichas `?service=` y su
entrada en Ayuda y en el changelog) se enciende con la variable de build
`VITE_SERVICES_ENABLED=true`. Sin ella, o con cualquier otro valor, no aparece:

- `web/src/lib/features.ts` exporta `SERVICES_ENABLED`; es la única lectura.
- Apagado, `readViewState` cae en Ofertas (`all`) para `?view=services`, para
  `?service=…` y para los enlaces viejos. `useServiceLink` no abre fichas.
- La API sigue sirviendo `/api/services`, la página `/servicios/:slug` y el
  sitemap aunque el flag esté apagado: el flag es solo de la interfaz.
- Para probarla en local: copiar `web/.env.example` a `web/.env.local` y poner
  `VITE_SERVICES_ENABLED=true`, después `bun run dev` (o
  `VITE_SERVICES_ENABLED=true bun run build`).
- En producción, `.github/workflows/deploy.yml` pasa al build la variable de
  repositorio `VITE_SERVICES_ENABLED` (`Settings → Secrets and variables →
Actions → Variables`). Ausente o distinta de `true` deja Servicios apagado;
  con `true`, el próximo deploy lo enciende. Pasos, verificación y decisiones
  pendientes en [`servicios.md`](servicios.md).

## Preferencias del dispositivo

`?view=settings` guarda cómo se ve y cómo se mueve la app en este dispositivo:
tema, escala (90 / 100 / 115 / 130 %), reducir movimiento, alto contraste y
subrayar enlaces. Es el hermano del tema: vive en `localStorage`
(`jobit.prefs.v1`, campo `display`), **no** entra en `SyncedState` ni viaja a la
API. El idioma muestra Español y deja English y Português deshabilitados ("pronto"):
no hay textos traducidos.

- `lib/display.ts`: tipos, saneado de lo guardado y `displayAttributes`.
- `hooks/useDisplay.ts`: escribe `data-scale`, `data-motion`, `data-contrast` y
  `data-links` en `<html>`. El script de `index.html` pone los mismos antes del
  primer pintado, así no hay salto.
- `index.css` hace el resto con esos atributos. La escala cambia el `font-size`
  de `<html>`: todo se mide en rem, y un test impide volver a `text-[Npx]`.
- Reducir movimiento suma a `prefers-reduced-motion`, nunca lo quita. Llega a
  `motion/react` por `MotionConfig` (`main.tsx`) y al orbe por `useMotionReduced`.
- Alto contraste suma a `prefers-contrast: more`.

## Importar CV

`components/profile/CvImport.tsx` corre en Configuración → Sobre vos → CV y en
el onboarding. El PDF se lee en el navegador con `pdfjs-dist` (chunk propio,
importado recién al elegir un archivo): `lib/pdf.ts` saca el texto y también
una foto incrustada si hay (`extractPdf`), que se recorta y comprime con
`lib/photo.ts` antes de mostrarla en la revisión. Mientras procesa, Ether
(`components/ether/EtherCompanion.tsx`) aparece con burbujas de lo encontrado
(`lib/cvImport.ts`); al terminar se ve «Así quedaría tu perfil» y se confirma
con un botón. Nada sale del navegador. Detalle en
[`perfil.md`](perfil.md#importar-cv).

## Notas y entrevistas

Cada postulación del seguimiento abre un panel con dos áreas: notas y
entrevistas (fecha, hora, lugar, enlace, con quién). Zero Data Policy: todo
vive en `localStorage` bajo `jobit.followup.v1` y **no** entra en
`Application` ni en `SyncedState`, así que no viaja con la cuenta ni llega a la
API. "Borrar todos mis datos" lo limpia y quitar una postulación borra sus notas
y entrevistas (con confirmación si tiene).

- `lib/followup.ts`: tipos, validación, lectura saneada y reductores puros.
- `hooks/useFollowUp.ts`: estado y persistencia; lo crea `App.tsx`.
- `lib/ics.ts`: arma el `.ics` (RFC 5545: CRLF, escape de `\ ; ,` y saltos,
  líneas a 75 octetos, UID estable, `DTSTAMP`, `America/Montevideo` con su
  `VTIMEZONE`, `VALARM` el día anterior, `SEQUENCE` sube al editar).
- `components/followup/`: `FollowUpPanel`, `NotesArea`, `InterviewsArea`,
  `ConfirmDelete`.

Conectar Google Calendar / Outlook (paso 2 del issue #73) está hecho, solo
en el navegador: OAuth 2.0 + PKCE (cliente público, sin secreto) en
`lib/calendarConnect.ts`, con builders puros para Google
(`calendars/primary/events`) y Graph (`me/events`) en `America/Montevideo`
con aviso un día antes, los mismos que el `.ics`. El token vive únicamente en
`sessionStorage` (`jobit.calendar.token`): nunca en `localStorage` ni en la
API, y la categoría de privacidad `calendar` (apagada o en modo ZDR) lo bloquea.
Se enciende con `VITE_GOOGLE_CLIENT_ID` / `VITE_MICROSOFT_CLIENT_ID` del build
(ver `web/.env.example`); sin ellas no aparece nada y el `.ics` sigue igual.
Al registrar las apps hay que autorizar como redirect URI el origen del sitio
con la ruta del tablero. La vuelta del proveedor la atiende
`hooks/useCalendarConnect.ts` desde `App.tsx`.

## Estilo

Los tokens están en `web/src/index.css` con `@theme` de Tailwind v4 y se usan
por nombre (`bg-panel`, `text-ink`, `border-sky`). El tema oscuro redefine los
valores bajo `[data-theme="dark"]`; el tema se pinta antes del primer render
desde cada `*.html`. Las convenciones completas están en
[`../DESIGN.md`](../DESIGN.md).

Las casillas de toda la app (`input[type='checkbox']`) comparten un único
dibujo animado en `index.css` sobre el input nativo: borde con el color del
texto que las rodea, relleno `brand` y tick en `surface`, y una transición de
120 ms al marcar y desmarcar. Así conservan label, `checked`, `onChange`,
teclado y lector de pantalla sin un componente por uso. Con
`prefers-reduced-motion` o `data-motion="reduce"` el estado cambia sin
transición; en colores forzados usa los colores del sistema. La prueba está en
`web/src/lib/checkbox.test.ts`.

## Rutas y CLI

`curl` de una URL del tablero devuelve el listado en texto: nginx (y el dev
server) reescriben `/` a `/api/cli` cuando el cliente es `curl` o pide
`text/plain`. La lista de User-Agents está en `web/vite.config.ts` y en
`deploy/nginx.conf`; un cambio hay que repetirlo en los dos.
