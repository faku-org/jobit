# Diseño

Guía de diseño de JobIt: los principios, los tokens reales y las convenciones de
interfaz. Es lo que mantiene coherente a la app, el panel de empresa y el de
administración a medida que crecen. Cuando algo no encaje acá, la discusión es
sobre este documento, no sobre una pantalla suelta.

## Principios

1. **Buscar trabajo no pide nada.** La interfaz que ve quien busca no tiene
   cuenta, no tiene registro y no tiene nada que aceptar.
2. **La privacidad se ve en la interfaz.** Cada panel dice qué se guarda y dónde.
3. **Primero el contenido, después el cromo.** Las ofertas, los datos y las
   acciones; las decoraciones no compiten.
4. **Una cosa por pantalla.** Nada de scrolls largos con todo mezclado: las
   áreas se separan y cada una se guarda sola.
5. **En español rioplatense**, sin jerga técnica hacia afuera.
6. **Accesible por defecto**: foco visible, contraste, `aria-*` donde haga falta,
   y todo funciona con teclado.

## Tokens

Definidos en `web/src/index.css` con `@theme` de Tailwind v4. Los **nombres no
cambian entre temas**: cambian los valores.

### Color

| Token                      | Claro                 | Rol                                   |
| -------------------------- | --------------------- | ------------------------------------- |
| `mist`                     | `#e3f2fd`             | Fondo de la página y de los campos.   |
| `surface`                  | `#ffffff`             | Tarjetas y superficies elevadas.      |
| `sky`                      | `#90caf9`             | Bordes y acentos suaves.              |
| `brand`                    | `#2196f3`             | Foco, enlaces, realce.                |
| `ink`                      | `#0d47a1`             | Texto principal y bordes fuertes.     |
| `panel` / `onpanel`        | `#0d47a1` / `#ffffff` | La isla; los botones llenos en claro. |
| `muted` / `soft` / `faint` | derivados de `ink`    | Jerarquía de texto.                   |
| `link`                     | `#1565c0`             | Enlaces y avisos en texto (AA).       |
| `line`                     | `ink` al 10%          | Un pelo, no un recuadro.              |

Reglas:

- **El texto es `ink`** (o un tono derivado). Nunca un relleno `brand`/`sky`
  usado como color de letra. Un enlace o aviso en texto usa `text-link`
  (`brand` sobre blanco da 3:1, no llega a AA); `brand` queda para rellenos,
  foco e íconos. `muted`, `soft` y `faint` pasan 4,5:1 sobre `mist` y `surface`.
- Sobre el panel azul se usan los tonos `onpanel`, `onpanel-muted`,
  `onpanel-faint` y `onpanel-wash`; ver `web/src/components/account/controls.ts`.
- El tema oscuro redefine los valores en `[data-theme="dark"]`. El tema se pinta
  antes del primer render (script en cada `*.html`).

### Sombras y radios

`--shadow-card`, `--shadow-panel`, `--shadow-hairline`, `--shadow-match` para
tarjetas, isla, pelos y realce de coincidencia. Radio de tarjeta: `rounded-2xl`;
campos y botones: `rounded-xl`; chips, ítems de menú y controles chicos:
`rounded-lg`/`rounded-full`. No se usa `rounded-md` ni `rounded` pelado, salvo
dos excepciones a propósito: las celdas de los gráficos (`rounded-sm`, porque
una celda redonda deja de leerse como grilla) y las marcas en línea dentro del
texto, como un resaltado o un `code` (`rounded`, que acompaña al renglón).

En **escritorio** los radios son los de Tailwind (tarjetas 16px, campos y
botones 12px, chips 8px). En **teléfono** (debajo de `md` y con
`pointer: coarse`) suben un escalón —tarjetas 24px, campos y botones 16px,
chips 12px— para que no se lean tan cuadradas; se hace con los tokens
`--radius-2xl`, `--radius-xl` y `--radius-lg` en `web/src/index.css`. Ese es el
redondeo común, circular y por defecto.

En Preferencias → Apariencia se puede elegir **Curva de Apple** (`display.corners`,
`data-corners="apple"` en `<html>`). Es la esquina continua de iOS aproximada
con `corner-shape: superellipse(1.6)` y radio ×1,4 sobre la base 20: tarjetas
28px, campos y botones 19,6px, chips 14px, en cualquier dispositivo. Queda
`rounded-full` como círculo y el logo toma la curva como ícono de app. Solo se
aplica dentro de `@supports (corner-shape: superellipse(1.6))`; si el navegador
no lo soporta, queda el redondeo común.

Vidrio esmerilado solo a propósito (receta de la casa): una superficie flotante
puede llevar la clase `surface-glass` — tinte translúcido de token al 80% +
`backdrop-filter: blur(...)` — y nada más lleva blur. El texto sobre un vidrio
pasa AA porque el tinte es alto: nunca se baja el tinte por estética. Sin
soporte de `backdrop-filter`, con `prefers-reduced-transparency: reduce` o con
`forced-colors: active`, la misma superficie vuelve a su fondo sólido de token
con el mismo texto. En el directorio (`/empresas`) la marca es invitada, en dos
lugares acotados: un recuadro inserto arriba (la imagen del banner o un lavado
decorativo suave del color de marca —o el azul de JobIt— sobre el token
`wash`, nunca con texto encima) y un cuadrado de logo solapado en su borde
inferior izquierdo. La tarjeta misma es del sistema: superficie de token con
vidrio y todo el texto en tokens JobIt, en los dos temas; ningún color de
marca tiñe la tarjeta entera ni lleva texto encima. Los scrims de los
modales siguen sólidos con el token `--scrim`, sin desenfoque detrás. La ficha de la oferta scrollea sin barra visible (`no-scrollbar` en
`web/src/index.css`): rueda, dedo y teclado siguen scrolleando, y su contenido
reserva abajo el alto de la pastilla flotante más el safe-area, para que el
último renglón nunca quede tapado.

### Tipografía

`--font-sans` es **Onest** (SIL OFL 1.1), con la pila del sistema detrás. Una sola
familia, pesos 400, 500, 600 y 700, sin cursiva propia. Se sirve desde
`web/public/assets/onest-v1.woff2` (21 KB, se descarga una vez): nunca desde un
CDN, porque un tercero vería quién entra. El archivo es Onest variable recortada
a 400–700 y al alfabeto latino, con la variante `I_alt` como I por defecto: sin
esos remates, «JobIt» se lee con una ele. Si se regenera, hay que conservar esa I
y las cifras tabulares, y subir el número del nombre, porque `/assets/` se guarda
para siempre. Los correos siguen con la pila del sistema: muchos programas de
correo no cargan fuentes.

Los tamaños son nombres de la escala, nunca un valor suelto (`text-[13px]` no pasa
el test de `lib/display.test.ts`):

| Clase             | Tamaño | Para qué                        |
| ----------------- | ------ | ------------------------------- |
| `text-caption`    | 11 px  | notitas y metadatos, el mínimo  |
| `text-xs`         | 12 px  | ayudas y etiquetas              |
| `text-small`      | 13 px  | cuerpo de panel denso           |
| `text-sm`         | 14 px  | cuerpo de panel                 |
| `text-lead`       | 15 px  | cuerpo destacado                |
| `text-base`       | 16 px  | cuerpo de lectura               |
| `text-title`      | 17 px  | títulos de tarjeta              |
| `text-heading`    | 19 px  | títulos de sección              |
| `text-display-sm` | 22 px  | títulos de pantalla en teléfono |
| `text-display`    | 28 px  | títulos de pantalla             |

Los tokens viven en `@theme` de `web/src/theme.css` y no fijan interlineado:
lo hereda, como hacían los valores sueltos. Nada baja de 11 px. Los números
tabulares llevan `tabular-nums`.

El texto que se lee dentro de tarjetas y contenedores (descripciones de
ofertas, tarjetas, ayuda, legales y páginas SSR) va **justificado**
(`text-align: justify; text-justify: inter-word; hyphens: auto`), en la base de
`web/src/index.css` y en `api/src/pages/css/base.css`. Los títulos (`h1`–`h6`),
etiquetas y controles quedan alineados a la izquierda para que una palabra
larga no estire el renglón.

## Movimiento

La política vive en `web/src/lib/motion.ts` y `motionFeatures.ts`:

- Transiciones cortas y con propósito; nada que retrase una acción.
- Se respeta `prefers-reduced-motion`.
- La isla del tablero y los modales tienen su propia entrada/salida; una
  animación que no termina no puede dejar contenido invisible.
- Al tocar, todo lo que se hunde usa `whileTap={press}` (escala 0,98), un solo
  valor para toda la app.
- Cambiar de sección (las vistas de `App.tsx` y los grupos de Configuración) es
  un fundido corto con `SectionTransition`, nunca un corte en seco ni un
  deslizamiento.
- Las casillas (`input[type='checkbox']`) tienen un solo dibujo compartido en
  `web/src/index.css`: borde que toma el color del texto que las rodea, relleno
  `brand` y tick en `surface` al marcarse, con 120 ms de transición; con
  «Reducir movimiento» (sistema o Preferencias) el estado cambia sin animarse.
- El aura cónica queda quieta en reposo y gira solo mientras algo trabaja
  (`aura-busy`) o con el puntero o el foco encima: un giro constante es ruido.
  La secuencia es siempre la misma, en `.aura` y `.aura-edge`: al entrar, el
  borde en reposo se diluye (260 ms) y asoma el cometa con su cola mientras el
  halo sube; al salir, el borde reaparece con un fundido largo (640 ms) y el
  halo baja más despacio (1,2 s), un glow que se apaga. Lo hacen las
  propiedades registradas `--aura-rest` y `--aura-glow` de `theme.css`: nada
  salta entre dos gradientes. En táctil el cometa queda activo solo; con
  «Reducir movimiento» (sistema o Preferencias) el anillo queda entero, quieto
  y sin transición.

## Iconografía

- **RuneIcons** para todo lo de interfaz, el set de la casa (`runeicons-react`,
  estilo `normal`). Los componentes importan los íconos de
  `web/src/lib/icons.tsx`, nunca de `runeicons-react` directo: ahí cada ícono
  se envuelve en un `<span aria-hidden>` que recibe `className` (Rune solo
  acepta `size`), y ahí queda anotado el dibujo más cercano cuando Rune no
  tiene el que se busca. Un ícono nuevo se agrega en ese archivo.
- **Marcas**: la interfaz no usa los logos de RuneIcons. Los de redes sociales están incrustados
  en `web/src/empresas/SocialIcons.tsx` (SVG de Simple Icons, CC0) y en
  `web/src/lib/brandIcons.tsx` (los que usa el perfil). Van monocromáticas, con
  `currentColor`, sin fondo ni ficha blanca: toman el color del texto del botón
  que las hospeda. No se cargan de un CDN.

## Patrones de interfaz

### Navegación: una view propia antes que un modal

Lo nuevo va como **view propia con su URL** (`?view=settings`,
`?view=help`, `?view=news`, `?view=test`), no como modal, panel con submenús ni pestaña de más.
Una página aguanta más contenido, se puede enlazar y el botón Atrás vuelve al
listado. Reglas:

- Una view propia no lleva las pestañas del tablero: tiene `PageHeader` con "Volver a
  las ofertas" (`web/src/components/page/PageHeader.tsx`), se carga lazy y se precarga
  al apuntar. Si es larga, se secciona con sus propias pestañas (`ui/Tabs.tsx`) y la
  elegida va en el ancla (Preferencias: `?view=settings#accesibilidad`), con
  `replaceState` para que Atrás siga volviendo al listado.
- Las pestañas de dentro de una sección (Mercado, Guardadas, Preferencias) son
  siempre `web/src/components/ui/Tabs.tsx`: un solo componente, mismo aspecto y
  flechas para recorrerlas.
- Las secciones largas de una página llevan título visible y ancla (`#preferencias`,
  `#cv`), sin acordeones anidados.
- Lo que son dos momentos de lo mismo comparte pestaña y se elige con `&tab=`
  (Guardadas / Seguimiento). Un criterio de una lista es un filtro con su parámetro
  (Estado en Ofertas: `source=uruguayconcursa`), no otra pestaña.
- Las pestañas del tablero son las listas: Ofertas, Servicios, Guardadas, Mercado.
- Los modales quedan para **confirmar** o para un **vistazo rápido**. La ficha de
  oferta sigue siendo modal.
- Una URL vieja que cambió de lugar se lee como lo que es hoy y se reescribe sola
  (`LEGACY` en `web/src/lib/url.ts`); no se rompen enlaces compartidos.
  `?view=profile#cv` ahora abre `?view=settings#cv`.
- La isla no acumula accesos sueltos: marca, búsqueda (Ctrl+K), publicar y, en
  teléfono, filtros. Preferencias (tema e idioma), las páginas (Configuración,
  Novedades, Ayuda y Novedades de JobIt) y las acciones (feedback, instalar) se
  agrupan en un solo menú (`PreferencesMenu`) con grupos y roles `menu`/`menuitem`.
- Novedades de JobIt (`?view=changelog`) se abre desde el menú de la isla, no
  lleva pestañas y lista tarjetas por versión: cada una dice qué cambió, dónde se
  prueba y a qué issues responde. En desarrollo suma el botón `Probar` que abre la
  vista y el ancla de la entrada; en producción marca con `Nuevo` lo que llegó
  desde la última visita (ver `docs/changelog.md`).

### Configuración: cuatro grupos, tarjetas claras

- Configuración (`?view=settings`) es una sola view con **cuatro grupos**, no dos
  filas de pestañas: **Sobre vos** (Datos básicos, CV, Datos, Redes, Referencias),
  **Qué buscás** (Puesto, Preferencias de búsqueda, Fuentes), **Autoconocimiento** y
  **Cuenta y privacidad** (Cuenta, Dispositivos, Agentes, Privacidad y, al final bajo
  "Esta app", Apariencia, Idioma y Accesibilidad). La fuente de verdad es
  `components/settings/settings-groups.ts`.
- Cada sección es una **tarjeta clara** (`bg-surface`, `rounded-2xl`, título y una
  línea de ayuda) en una sola columna de 45 rem, con scroll normal de la página. No
  hay columnas ni alto fijo.
- Escritorio (`md`+): índice fijo a la izquierda con los grupos (ícono y nombre) y,
  bajo el abierto, los títulos de sus tarjetas como enlaces. Teléfono: una fila de
  cuatro pestañas (`Tabs` con `scroll`) pegada debajo de la barra.
- El ancla nombra una tarjeta (`#cv`, abre su grupo y la trae a la vista) o un grupo
  (`#que-buscas`); los alias de antes (`#tema`, `#escala`, `#preferencias`) siguen
  abriendo donde quedó lo que nombran. Se escribe con `replaceState`.
- Los controles del perfil se escribieron para la isla oscura (tokens `onpanel`). En
  una tarjeta clara el scope `.on-card` (`index.css`) los remapea a tinta y wash, así
  no hay una copia clara de cada componente: un control nuevo para Configuración usa
  los mismos tokens y se ve bien en los dos fondos.

### Secciones con menú a la izquierda, nunca scroll largo

Regla de Faku, sin excepciones: ninguna pantalla se navega scrolleando un
montón de datos. Toda pantalla o panel con más de un tema se divide en
**secciones con un menú a la izquierda**, como Configuración
(`web/src/components/settings/SettingsPage.tsx`):

- Escritorio: índice fijo a la izquierda con los grupos y sus secciones; se
  muestra una sección por vez.
- Teléfono: pestañas o una lista que abre la sección.
- Si una sección se alarga (por ejemplo, Seguridad), se vuelve a dividir.
- Un área nunca mezcla temas distintos. Cambiar de sección no pierde nada.
- Vale para pantallas nuevas y para cualquier pantalla que se toque: el panel
  de empresa (`web/src/empresas/settings/Settings.tsx`) y `/admin` incluidos.

### Guardado automático en todo

Todo o nada, y es todo: no hay botones "Guardar". Cada campo se guarda solo
(con espera corta tras escribir), con estado visible (Guardando… / Guardado /
error con reintento) y cola sin conexión que envía cuando vuelve
(`useDraftForm` y `submitWithRetry`). Botones explícitos solo para lo que no es
guardar: seguridad (contraseña, 2FA), lo destructivo (borrar, desactivar),
publicar y enviar.

### Formularios

- **Se valida mientras se escribe y al salir del campo**, no recién al enviar.
  Los errores aparecen en el campo, en rojo, una vez que se tocó.
- **El botón de enviar nunca se deshabilita.** Un botón deshabilitado no
  recibe foco y no explica qué falta. En su lugar, arriba del botón, un
  resumen en vivo (`aria-live="polite"`) dice qué **falta** (vacío y
  obligatorio) y qué **no cierra** (completo pero inconsistente), y cada ítem
  lleva el foco a su campo. Si se envía con algo pendiente, el foco va al
  primer campo con error.
- Los avisos de "Guardado." son discretos y desaparecen solos.
- Los campos llevan `label` asociado por `htmlFor`/`id`; `aria-invalid` cuando
  hay error.
- El texto de ayuda explica el **porqué**, no repite el nombre del campo.
- Los formularios largos —como el alta de empresa— se parten en **secciones
  numeradas** visibles en una navegación horizontal. Se completa una por vez y
  **se valida al avanzar**: la primera sección con error se muestra con el foco
  puesto y no se pasa de ahí. En mobile vale igual, de a un paso.

### Listas y estados

- Vacío: un recuadro punteado que dice qué hacer, nunca una caja blanca muda.
- Cargando: esqueletos o "Cargando…" según el contexto.
- Error: `ErrorState` de `board/States.tsx`, con `role="alert"`, un mensaje en
  su idioma y el botón **Reintentar** cuando se puede volver a pedir.
- Lista larga: `BackToTop` aparece después de 600 px de scroll, abajo a la
  derecha y por encima de la barra de pestañas en teléfono.

### Botones

- **Primario**: relleno `panel` + `onpanel` en claro; en oscuro `brand` + `mist` (`panel` se funde
  con la tarjeta, 1,1:1). Una sola acción primaria por área.
- **Secundario**: borde `sky`, texto `ink`, hover `mist`.
- **Destructivo**: en rojo y con confirmación cuando borra de verdad.

### Enlaces externos

Siempre `target="_blank"` con `rel="noopener noreferrer"`. Los enlaces que se
pagan (sponsored) se rotulan en el código, no en el texto.

### Páginas públicas de marca

`/design`, `/press`, `/investors` y `/contacto` son obligatorias en todo producto
de la casa (`~/.claude/standards/DESIGN.md`, "Public brand pages") y JobIt es la
implementación de referencia: HTML del servidor sin JavaScript para leerse.
`/publicar` usa el mismo layout sin la barra.

Una página, un archivo, en `api/src/pages/`: `design.ts`, `press.ts`,
`investors.ts`, `contact.ts`, `publish.ts` (y `job.ts`, `service.ts`,
`listing.ts`, `interview.ts`, `sitemap.ts` para las de ofertas). Lo compartido
vive aparte: `layout.ts`, `header.ts` (la cabecera), `footer.ts` (el pie), `snapshot.ts`
(conteo y texto del arte, lo deja el feed),
`nav.ts`, `components.ts`, `icons.ts`, `tokens.ts`, `contrast.ts`. `api/src/pages.ts`
es solo un barril. Los estilos no van en cadenas: están en `pages/css/`
(`base`, `header`, `footer`, `brand`, `job`), se arman con los tokens en
`pages/stylesheet.ts` y se sirven en `/pages.css?v=<huella>` con caché larga
(nginx lo manda a la API). oxfmt formatea `.ts` y `.css`, no el CSS dentro de
una plantilla.

- **Cabecera: la isla del tablero, en todos lados.** Las páginas del servidor y el
  panel de empresa llevan el mismo marco que la isla de la app
  (`board/DynamicIsland.tsx`): vidrio de `--panel` al 80% (`surface-glass`, con
  fallback sólido sin blur, con transparencia reducida y en forced-colors),
  radio 26px, logo circular de 2rem, "JobIt" + beta, botones redondos de 2rem y
  pastillas `text-xs` sobre el lavado de `--onpanel`; la pastilla que invita
  (Publicar) va invertida. El marco vive en un solo lugar:
  `web/src/components/page/island-chrome.ts` (isla y panel) y
  `api/src/pages/css/header.css` (páginas del servidor, espejo con los mismos
  números). Si cambia uno, cambia el otro en el mismo PR. No se inventa un
  tercer look de cabecera.
  - Páginas del servidor (`api/src/pages/header.ts`): marca, búsqueda al
    centro (`<form action="/" method="get">` con `q`: el tablero lee `?q=` y
    anda sin JS), conteo de ofertas de hoy con un punto quieto (el número sale
    del feed, `pages/snapshot.ts`; sin feed no hay chip) y las pastillas
    Empresas y Publicar, con `aria-current="page"`. Debajo de `md`: marca, botón
    de búsqueda (abre el campo en una fila dentro de la isla) y botón de menú
    (hoja de superficie sólida con la navegación y el conteo; Esc cierra, el
    foco queda atrapado y vuelve al botón). Sin JS la isla muestra todo en dos
    filas.
  - App: la isla suma el conteo (`meta.count`) donde estaba el lema y un solo
    botón Menú (preferencias, novedades, ayuda y más) en lugar de accesos sueltos.
  - Panel de empresa (`empresas/PanelHeader.tsx`): marca, separador, logo +
    nombre de la empresa y debajo, como línea quieta (punto lleno si la página
    es pública, hueco si no), su estado real: Visible / Oculta: falta verificar
    el dominio / Oculta: falta el 2FA / Pendiente de aprobación / Suspendida,
    con la explicación al pasar el mouse o enfocar (`empresas/visibility.ts`).
    A la derecha, dos botones redondos: Ver mi página (solo si es pública) y
    Salir. Las secciones van en **una** fila de pastillas debajo de la isla;
    las áreas de Empresa son navegación interna de esa sección, nunca de la
    cabecera.
- **Pie: una franja de arte y un cuerpo callado.** Arriba, medio Sol de Mayo
  que sale del borde con rayos hechos del texto real de las ofertas de hoy
  (puestos y rubros en mayúsculas, `ui-monospace`), rectos y ondulados; hacia
  abajo se rompen en caracteres sueltos y fichas invertidas y se apagan contra
  el fondo. La vida del pie está toda ahí; lo de abajo es aire: la marca, una
  promesa de una línea, la línea Zero Data en texto chico (sin tarjeta) y tres
  columnas (Buscar trabajo, Empresas, JobIt); una barra con
  `© año JobIt · un producto de WeFaber` y Diseño · Prensa · Inversores.
  - El dibujo es una función pura y determinista, `buildFooterArt` en
    `worker/src/footer-art.ts` (`@jobit/worker/footer-art`): la semilla es el
    día más el conteo y las palabras, así el servidor y la app pintan lo mismo.
    Tope de 900 glifos (se cuentan; hoy ~600), ~1 ms en armarse, un `<svg>`
    `aria-hidden` sin selección. Los colores salen de `--art-*` que fija cada
    contenedor con tokens: tinta sobre el fondo de la página en claro, `sky` y
    `brand` en oscuro. En `forced-colors` no se muestra.
  - Movimiento: quieto por defecto. Una sola entrada, con la línea de tiempo
    del scroll (`animation-timeline: view()`, opacidad y escala desde el sol);
    sin soporte queda quieto, con movimiento reducido (sistema o Preferencias)
    no hay entrada, y nada se repite.
  - En React: `SiteFooter` y `FooterArt` (`web/src/components/page/`); en el
    servidor: `footer.ts`. Mismo cuerpo, texto del diccionario en la app.
- **El cascarón no se mueve**: la página es una columna de alto mínimo `100dvh`
  (`100vh` de respaldo) con el contenido creciendo y el pie último; el área de
  contenido (`main`) mide al menos una pantalla completa, así con poco
  contenido el pie queda debajo del pliegue y no se sube a la vista al cambiar
  de vista ni al terminar una carga. En el servidor es el `body`
  (`css/base.css`); en la app y el panel, `.app-shell` y su `main`
  (`index.css`).
- Los enlaces de navegación van **relativos** siempre: en local no se salta
  nunca a producción. Absolutos solo canonical, og:, sitemap, JSON-LD y
  correos.
- Isla de cabecera en `panel` con eyebrow, h1, bajada y hasta dos acciones;
  barra de pastillas entre las cuatro con `aria-current="page"`; contenido en
  grillas de tarjetas; pie agrupado (JobIt · WeFaber · Legal).
- Los tokens copian los de `web/src/theme.css` por nombre y valor, en los dos
  temas, y la página respeta el tema guardado en `jobit.prefs.v1`. Si cambia un
  token de la app, cambia acá en el mismo PR.
- `/design` calcula el contraste de cada par al renderizar, desde los hex reales:
  no se escriben ratios a mano.
- Nada se promete si no está hoy en la app; lo que viene va como "En preparación".

## Voz

- Cercana y directa, en rioplatense: "Tocá", "Elegí", "Guardá".
- Se explica qué pasa con los datos en el lugar donde se piden.
- Nada de signos de admiración ni de "¡Genial!".

## Accesibilidad

- Foco visible con `focus-visible` y el color `brand`.
- Contraste suficiente en los cuatro temas de texto (claro y oscuro).
- Los controles tienen nombre accesible (`aria-label` cuando no hay texto), y
  ese nombre sale del diccionario (`useT`), nunca un literal en un idioma.
- Con dedo (`pointer-coarse:`) todo control mide 44 px como mínimo; con mouse
  puede ser más chico. Si agrandar el control rompe el diseño, como la cruz de
  un chip, se agranda el área táctil con un pseudo-elemento (`after:-inset-2`).
- El QR del 2FA es un SVG con `role="img"` y etiqueta; el menú de país es un
  `listbox` con `aria-selected`.

## Slop check

`bun run check` (local y CI) corre `bun run slop`, con tope 15, sobre todo el repo
(`.github/workflows/checks.yml`). Las señales intencionales o falsos positivos
del detector están silenciadas en `wefaber-slop.config.ts`, cada una con su
motivo, y anotadas acá:

- `components/frosted-glass`: el vidrio es de la casa y se queda. Va solo en
  superficies flotantes (`surface-glass`), con la receta de arriba.
- `color/gradient-surface`: el selector de color (el gradiente es el valor), los
  degradados que esfuman el borde de un scroll, la máscara del pie, y el anillo
  y el cometa del aura.
- `components/card-grid`: grillas funcionales (métricas, filtros, formularios
  de admin), no la tríada de tarjetas de una landing.

Las demás señales siguen activas; el puntaje suma cada señal distinta una vez,
así que el tope es el puntaje de hoy con esas excepciones: una señal nueva lo
pasa y falla el check. Bajar el tope cuando se saca una señal activa; nunca
subirlo para que pase algo nuevo.

## Checklist antes de dar una pantalla por terminada

- [ ] ¿Tiene más de un tema? Entonces secciones con menú a la izquierda, ningún scroll largo.
- [ ] ¿Se guarda sola, sin botón "Guardar", con estado visible y cola sin conexión?
- [ ] ¿Valida al escribir y no al enviar?
- [ ] ¿Usa los tokens y no colores sueltos, ni tamaños de texto sueltos?
- [ ] ¿Cada control mide 44 px con dedo y tiene nombre del diccionario?
- [ ] ¿Funciona en tema claro y oscuro?
- [ ] ¿Funciona con teclado y lector de pantalla?
- [ ] ¿Dice qué pasa con los datos si los pide?
