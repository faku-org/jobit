# Auditoría de secciones y guardado (2026-12-13)

Auditoría de solo lectura de todas las pantallas contra dos reglas del dueño
(`DESIGN.md` «Secciones con menú a la izquierda, nunca scroll largo» y «Guardado
automático en todo»):

- **A. Sin scroll largo.** Más de un tema → secciones con **menú a la izquierda**
  como Configuración (`web/src/components/settings/SettingsPage.tsx`): en
  escritorio un índice fijo con grupos y secciones, una sección por vez; en
  teléfono pestañas o una lista que abre la sección. Si una sección crece, se
  parte de nuevo.
- **B. Autoguardado en todo.** Nada de «Guardar»: cada campo guarda solo (con
  espera corta), con estado visible (Guardando… / Guardado / error con
  reintento) y cola sin conexión (`useDraftForm`, `submitWithRetry`). Botón
  explícito solo para seguridad, lo destructivo, publicar y enviar.

Este documento solo describe y propone: no cambia código de producto.

## Estado frente a develop actual (v0.93.0)

Revisión de código del 2026-12-26 sobre `origin/develop` `eb16afe` (v0.93.0).
Las alturas, capturas y el fixture de más abajo siguen siendo los de la
medición original sobre `87c0ddd` (v0.87.0): en esta pasada no se volvió a
medir en el navegador. Lo que sigue se contrastó leyendo el código actual.

Cerrado o avanzado entre v0.87.0 y v0.93.0:

- **P0, diálogo de cuenta (T8, fila 20, PR-13).** `AccountDialog.tsx` lleva
  `.on-card` (línea 406). `controls.test.ts` falla si un archivo de cuenta
  mezcla `onpanel` con una superficie clara sin ese scope. La entrada
  `0.87.1` del changelog registra el arreglo y anota que no venía de #230.
- **PR-1.** Existen `web/src/lib/useAutosave.ts` y
  `web/src/components/ui/SaveStatus.tsx`, con test de `SaveStatus`.
- **PR-5.** `Socials.tsx`, `Privacy.tsx` y `CompanyEmails.tsx` usan
  `useAutosave` y `SaveStatus`. Ya no hay botón `panel.save` en esas áreas.
- **PR-5b (guardado).** `Identity.tsx` autoguarda Datos, Marca y Destacados.
  Sigue en una sola columna: Datos, Marca y Dominio no están partidos.
- **Nota de empresa en admin.** `CompanyRow.tsx` autoguarda la nota; no hay
  botón `admin.company.saveNote`.
- **Formulario de oferta, texto (parte de PR-6 y T9).** `OfferForm.tsx` pasa
  los selects por `t()` (líneas 287, 317, 333) y tiene `<label>` asociado.
  El alta de empresa en admin (`CompanyForm.tsx`) también tiene labels.
- **Foto (T9).** `PhotoField.tsx` lee «Acercar», «Mover», «Usar esta foto» y
  «Cancelar» del diccionario (`profile.photo.*`, `confirm.cancel`).
- **Cabecera de admin (parte de T2 / PR-8).** `Admin.tsx` usa la isla
  (`ISLAND_SHELL`), no la barra blanca vieja.
- **Métricas de admin (parte de PR-9).** `Metrics.tsx` muestra una familia
  por vez (`section === 'summary' | 'offers' | ...`) con una fila de
  pestañas. Siguen siendo pestañas, no menú a la izquierda. El gráfico
  «Eventos de demanda por día» no se reabrió en el navegador; el código
  actual dibuja una barra por día e incluye el hueco en cero (`DayBars`).
- **Novedades de la app (parte de PR-11).** `ChangelogPage.tsx` tiene
  búsqueda, tipo, período, orden y «solo lo nuevo». Sigue desplegando todas
  las entradas visibles en una lista, sin índice por serie. Hoy hay 105
  entradas públicas y 138 en el índice completo (en v0.87.0 eran 69).
- **Íconos (T7).** `lucide-react` salió en v0.89.0. El set de interfaz es
  RuneIcons vía `web/src/lib/icons.tsx`. Las marcas de redes siguen en
  `SocialIcons.tsx` y `brandIcons.tsx`.

Sigue abierto, verificado en el código de v0.93.0:

- **Navegación del panel (T1, filas 33 y 34, PR-3).** `Settings.tsx` sigue
  con una fila de pastillas `overflow-x-auto`. `Security.tsx` sigue con las
  4 tarjetas en una columna (`AreaSecurity`, líneas 80-86).
- **Pie compacto (T5, PR-4).** `SiteFooter.tsx` no tiene variante compacta.
  `Dashboard.tsx` y `Panel.tsx` siguen montando el pie completo.
- **Configuración (T3, filas 13, 14 y 16, PR-10).** `SettingsPage.tsx` sigue
  renderizando `sections.map(renderSection)` y saltando con `scrollIntoView`.
  En móvil siguen las pestañas de grupo. `DevicesSection.tsx` sigue con
  «Guardar nombre» (línea 245).
- **Ayuda (fila 10, PR-11).** `HelpPage.tsx` sigue apilando las tarjetas.
- **Changelog de admin (fila 41, PR-9).** `admin/Changelog.tsx` sigue
  listando `CHANGELOG.map` entero, sin filtro ni serie.
- **Admin, navegación y Empresas (T2, filas 36 y 37, PR-8).** Hay 10
  pestañas en una fila con scroll (en la medición eran 8: se sumaron
  Feedback y Treg). `Companies.tsx` sigue con una tarjeta por empresa.
- **Ofertas del panel (filas 22 a 24, PR-6).** Editar sigue con
  `panel.form.save` (`OfferForm.tsx:442`). Preguntas sigue con
  `panel.q.save` (`OfferQuestions.tsx:286`). El guion de video sigue con
  `ai.video.saveScript` (`VideoPanel.tsx:267`). Cada oferta sigue mostrando
  Editar, Publicar, Volver a borrador, Archivar, Preguntas, Postulaciones,
  Video y Borrar. El formulario sigue en una columna. La fecha de cierre
  sigue siendo `type="date"` (el formato lo pone el navegador).
- **IA (T6, T7, PR-7a, PR-7b).** `AiKeys.tsx` sigue con `Kind = 'text' | 'voice'`.
  `keys.ts` sigue con `KEY_KINDS` y columnas `byok_text_enc` / `byok_voice_enc`.
  `providers.ts` sigue instanciando `AnthropicText` y `ElevenLabsVoice`.
  `config.ts` sigue leyendo solo `ANTHROPIC_API_KEY` y `ELEVENLABS_API_KEY`.
  No hay `text_provider` ni `voice_provider`. No existe `AiProviderIcons.tsx`.
- **Guardados manuales que siguen (PR-12 y pendientes de PR-10).**
  `MailReplyArea.tsx:269` (`followup.mail.save`), `ServiceForm.tsx:522`
  (borrador), `Reviews.tsx:278` (`svc.reviews.save`),
  `ComposeForm.tsx:168` (`message.keep`), `DevicesSection.tsx:245`.
- **Seguimiento, texto vacío (T9).** `tracking.empty.savedRest` sigue
  terminando en «;» y el `<strong>` de `trackingStrong` va justo después
  en `Tracking.tsx`. En JSX el salto de línea entre ambos se descarta, así
  que el espacio tras «;» sigue faltando.
- **Identidad, partido (fila 28).** Autoguarda, pero Datos, Marca y Dominio
  siguen en la misma vista. `panel.identity.taglineHelp` existe; el campo
  no tiene un ejemplo de bajada en el placeholder.
- **Correos y Miembros, título.** El `<h2>` sigue fuera de la tarjeta
  (`CompanyEmails.tsx:38-39`, `Members.tsx:51-52`).
- **SSR listados (filas 48 y 49, PR-14).** `listing.ts` sigue cortando en
  100 ofertas. `interview.ts` sigue listando las ofertas con `jobListHtml`.
- **Página de empresa (fila 44, PR-15).** `employer-page.ts` sigue sin logo,
  banner ni redes. Ahora puede mostrar bajada, tamaño y destacados si
  llegan en `extras`.
- **Diseño SSR (fila 50, PR-16).** `design.ts` sigue con `subnav` de páginas
  de marca y las secciones una debajo de otra, sin índice propio.
- **`feat/imagen-encuadre`.** No hay rama local ni remota con ese nombre.
  El autoguardado de Identidad ya no depende de esperarla.
- **`SectionNav` reutilizable (PR-2).** No existe
  `web/src/components/ui/SectionNav.tsx`. Hay un `SectionNav` en
  `web/src/components/test/SectionNav.tsx`, solo para el test.

Legal (fila 51, PR-16): `terminos.html` y `privacidad.html` ya tenían
`legal-toc` en `87c0ddd`, con índice sticky a la izquierda desde `lg`
(`web/src/legal.css`). Esa parte del plan ya estaba en el código cuando se
midió; no es un cambio posterior.

Sin reabrir en esta pasada (siguen «a verificar» o son visuales): Servicios
con sesión, Seguimiento y Postulaciones con datos, test empezado,
`/servicios/:slug`, tema oscuro, chips del tablero, hueco de la ficha,
Contacto, salario en `$ 0`, directorio en móvil, alturas.

## Cómo se midió

- Base: `origin/develop` `87c0ddd` (v0.87.0, con el header y pie nuevos de #230).
  API en `127.0.0.1:3101`, web en `127.0.0.1:5273` (Vite, `VITE_SERVICES_ENABLED=true`
  para ver Servicios), con una copia local de la base y del feed como fixture;
  sesiones de panel y admin sembradas solo en esa copia. Ambos servidores se
  apagaron al terminar.
- Chromium con `playwright-core`, **1440×1000** y **390×844**, tema claro.
  Panel y admin también en oscuro en una tanda previa (v0.79); esta pasada no
  re-revisó el oscuro.
- **Alturas = contenido hasta el pie** (`footerTop`), en píxeles y en
  viewports (vp). El pie de JobIt mide ~570 px en escritorio y ~815 px en móvil:
  contarlo infla toda pantalla casi un viewport y hacía parecer largo lo que no
  lo es. Donde no hay pie (admin, configuración) es el alto total.
- Umbral de A: más de ~1,3 vp de contenido **con varios temas** en la misma
  vista. Una lista de un solo tema (ofertas, directorio) no es por sí misma una
  violación; se anota aparte.
- Las capturas son locales (no se versionan): `scratchpad/auditoria` y
  `scratchpad/shots` de la sesión. El fixture no tiene logos ni banners
  cargados (imágenes rotas en el header del panel y en la vista previa de
  Identidad) ni servicios; eso es del fixture, no un hallazgo.
- Sin ver, y por lo tanto marcado «a verificar»: Servicio público
  (`/servicios/:slug`), el test de autoconocimiento ya empezado y sus
  resultados, Seguimiento y Postulaciones con datos, y el formulario de alta de
  servicios con sesión.

## Resumen por pantalla

Prioridad: **P0** roto o bloquea, **P1** rompe una regla en una pantalla de uso
central, **P2** rompe una regla o se ve mal en una pantalla secundaria, **P3**
detalle. `A ok` = cumple o no aplica (un solo tema).

| #   | Pantalla                                            | A                                                                             | B                                     | Problemas visuales                                                                       | Prio    |
| --- | --------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------- | ------- |
| 1   | Tablero `?view=all`                                 | ok (lista, un tema)                                                           | ok                                    | tarjetas con 6–7 chips del mismo peso                                                    | P3      |
| 2   | Guardadas                                           | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 3   | Seguimiento                                         | ok (vacío; con datos a verificar)                                             | ok                                    | falta un espacio tras «;» en el texto vacío                                              | P3      |
| 4   | Servicios (flag)                                    | a verificar (formulario)                                                      | **2 manuales**                        | filtros en 7 selects apilados antes del primer resultado                                 | P2      |
| 5   | Mercado                                             | ok (6 pestañas por tema, 1,1 vp)                                              | ok                                    | ninguno                                                                                  | ninguno |
| 6   | Novedades                                           | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 7   | Analista                                            | ok                                                                            | ok (enviar)                           | ninguno                                                                                  | ninguno |
| 8   | Autoconocimiento                                    | ok (intro; test por pasos)                                                    | ok                                    | «Importar resultado» compite con «Empezar»                                               | P3      |
| 9   | Salario                                             | ok                                                                            | ok                                    | desglose de `$ 0` sin estado vacío                                                       | P3      |
| 10  | Ayuda                                               | **viola** (7 tarjetas, 2,0 vp / 3,2 vp móvil)                                 | ok                                    | ninguno                                                                                  | P2      |
| 11  | Novedades de la app (changelog)                     | **viola grave** (22 vp / 38 vp móvil)                                         | ok                                    | todo desplegado, sin índice                                                              | **P1**  |
| 12  | Postulaciones                                       | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 13  | Configuración · Sobre vos                           | **viola** (5 tarjetas apiladas, 2,8 vp / 4,4 móvil)                           | ok, sin estado visible                | «Descargar mis datos» dentro de Tu CV                                                    | **P1**  |
| 14  | Configuración · Qué buscás                          | **viola** (3 apiladas, 2,4 vp / 4,4 móvil)                                    | ok                                    | ninguno                                                                                  | **P1**  |
| 15  | Configuración · Autoconocimiento                    | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 16  | Configuración · Cuenta y privacidad                 | **viola** (8 tarjetas, 3,9 vp / 6,3 móvil)                                    | **1 manual** (renombrar dispositivo)  | «Privacidad y borrado» es un muro de texto; pestañas de grupo cortadas en móvil          | **P1**  |
| 17  | Onboarding                                          | ok (capa por pasos)                                                           | ok                                    | a verificar sobre el listado                                                             | P3      |
| 18  | Ficha de oferta (modal)                             | ok (un tema, 1,5 vp con scroll interno)                                       | **1 manual** (guardar mi versión)     | el texto se asoma bajo la barra de acciones                                              | P3      |
| 19  | Hoja de filtros (móvil)                             | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 20  | Diálogo de cuenta                                   | ok (una vista por vez)                                                        | ok (seguridad)                        | **campos invisibles en tema claro**                                                      | **P0**  |
| 21  | Panel · Resumen                                     | ok (1,2 vp)                                                                   | ok                                    | pie de ~570/815 px en una herramienta de trabajo                                         | P2      |
| 22  | Panel · Publicaciones                               | ok (un tema)                                                                  | ok                                    | 7 botones del mismo peso por oferta; paneles que se abren dentro de la tarjeta           | P2      |
| 23  | Panel · Formulario de oferta                        | **viola en móvil** (2 temas, 2,9 vp)                                          | **viola** (editar)                    | claves crudas `panel.level.none`; sin labels; fecha `mm/dd/yyyy`                         | **P1**  |
| 24  | Panel · Preguntas de la oferta                      | ok                                                                            | **viola**                             | ninguno                                                                                  | **P1**  |
| 25  | Panel · Postulaciones a la oferta                   | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 26  | Panel · Empresa · IA                                | ok                                                                            | clave: excepción propuesta            | solo Anthropic / ElevenLabs                                                              | **P1**  |
| 27  | Panel · Empresa · Imagen                            | ok                                                                            | ok (sube al elegir)                   | (en `feat/imagen-encuadre`)                                                              | ninguno |
| 28  | Panel · Empresa · Identidad                         | **viola leve** (2 temas: datos y dominio)                                     | **viola**                             | «Bajada» sin ejemplo; «Guardar» entre el formulario y la verificación                    | **P1**  |
| 29  | Panel · Empresa · Redes                             | ok                                                                            | **viola**                             | separación irregular entre filas                                                         | **P1**  |
| 30  | Panel · Empresa · Correos                           | ok                                                                            | **viola** (4 «Guardar»)               | el título queda fuera de la tarjeta                                                      | **P1**  |
| 31  | Panel · Empresa · Privacidad                        | ok                                                                            | **viola** (4 interruptores + Guardar) | ninguno                                                                                  | **P1**  |
| 32  | Panel · Empresa · Miembros                          | ok                                                                            | ok                                    | título fuera de tarjeta                                                                  | P3      |
| 33  | Panel · Empresa · Seguridad                         | **viola** (4 temas en una columna)                                            | ok (seguridad)                        | ninguno                                                                                  | **P1**  |
| 34  | Panel · navegación (3 pestañas + 8 áreas)           | **viola** (dos filas de pastillas con scroll)                                 | ninguno                               | «Seguridad» y «IA» cortadas                                                              | **P1**  |
| 35  | Panel · Ingreso / alta / recupero                   | ok (por pasos)                                                                | ok (auth)                             | ninguno                                                                                  | ninguno |
| 36  | Admin · navegación (8 pestañas)                     | **viola leve** (fila con scroll)                                              | ninguno                               | cabecera vieja, distinta del panel nuevo                                                 | P2      |
| 37  | Admin · Empresas                                    | **viola** (una tarjeta con textarea por empresa, 1,6 vp con 7)                | **viola** (nota)                      | alta con placeholders sin label                                                          | P2      |
| 38  | Admin · Ofertas / Servicios / Destacados / Admins   | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 39  | Admin · Métricas                                    | **viola** (2,9 vp / 5,8 móvil)                                                | ok                                    | resumen + 5 bloques repiten las mismas cifras; gráfico «Eventos de demanda por día» roto | **P1**  |
| 40  | Admin · Uso                                         | viola leve (1,6 vp / 3,1 móvil)                                               | ok                                    | ninguno                                                                                  | P2      |
| 41  | Admin · Changelog                                   | **viola grave** (18,5 vp / 37 móvil)                                          | ok                                    | 69 entradas sin filtro                                                                   | **P1**  |
| 42  | Admin · Ingreso / enrolamiento                      | ok                                                                            | ok                                    | ninguno                                                                                  | ninguno |
| 43  | SSR · Directorio `/empresas`                        | ok (paginado, un tema)                                                        | ok                                    | banner gradiente vacío en todas; 16 vp en móvil (48 por página)                          | P2      |
| 44  | SSR · Página de empresa                             | ok                                                                            | ok                                    | sin logo, banner ni identidad: solo tablas                                               | P2      |
| 45  | SSR · Ficha `/empleo/:id`                           | ok (3,4 vp, un tema)                                                          | ok                                    | hueco en blanco antes de «Fuente»                                                        | P3      |
| 46  | SSR · Mercado                                       | ok (lectura, 2,8 vp)                                                          | ok                                    | no revisada en detalle                                                                   | P3      |
| 47  | SSR · Publicar / Puesto / Recursos / Contacto / 404 | ok                                                                            | ok                                    | Contacto: 4.ª tarjeta huérfana en grilla de 3                                            | P3      |
| 48  | SSR · Rubro / Departamento                          | **viola leve** (lista de 100 ofertas, 8,2 vp / 9,5 móvil)                     | ok                                    | ninguno                                                                                  | P2      |
| 49  | SSR · Entrevista                                    | **viola** (FAQ + habilidades + guías + 100 ofertas, 9,1 vp)                   | ok                                    | ninguno                                                                                  | P2      |
| 50  | SSR · Diseño / Prensa / Inversores                  | Diseño **viola** (6,0 vp, 9 temas sin índice); Prensa 2,8 y Inversores 2,5 ok | ok                                    | ninguno                                                                                  | P2      |
| 51  | SSR · Legal (términos, privacidad)                  | texto corrido: índice de anclas (4,7 vp / 11,4 vp)                            | ok                                    | ninguno                                                                                  | P2      |
| 52  | SSR · Servicio `/servicios/:slug`                   | a verificar (sin captura)                                                     | ok                                    | ninguno                                                                                  | ninguno |

**Conteo.** 52 filas. Violaciones de **A**: 18 filas (Ayuda, changelog de la
app, Configuración ×3, formulario de oferta, Identidad, Seguridad, navegación
del panel, navegación y Empresas de admin, Métricas, Uso, Changelog de admin,
Rubro/Departamento, Entrevista, Diseño, Legal); Servicios y Seguimiento quedan
«a verificar» y no se suman. **Guardado manual indebido (B): 13 lugares**, más la
clave de IA, que se propone como excepción de seguridad. Prioridades: P0 ×1,
P1 ×15.

## Hallazgos transversales

### T1. El panel navega con filas de pastillas, no con menú a la izquierda

- Las 3 pestañas (Resumen / Publicaciones / Empresa) van en una fila bajo la
  isla del header; las 8 áreas de Empresa en otra fila con `overflow-x-auto`
  (`web/src/empresas/settings/Settings.tsx:91-93`). Una por vez (bien), pero el
  índice no es el menú fijo de Configuración, y a 1440 px las últimas quedan
  cortadas («Segur…», «A»).
- Propuesta de menú (escritorio fijo a la izquierda; móvil, lista que abre la
  sección):
  - **Tu empresa**: Identidad · Imagen · Redes · Correos
  - **Visibilidad**: Privacidad · Miembros
  - **Herramientas**: IA
  - **Seguridad**: Segundo paso · Contraseña · Sesiones y emergencia · Desactivar cuenta
- Honestidad sobre «scrollea demasiado»: sin contar el pie, ninguna área pasa de
  ~1,4 vp en escritorio (Seguridad es la mayor, 1390 px; en móvil 1527 px). Lo
  que se siente largo es la suma de **4 temas en una columna** (Seguridad) más
  **el pie de ~570 px / ~815 px** que cierra cada pantalla (T5).

### T2. `/admin`: fila de 8 pestañas y pestañas que crecen sin límite

- `web/src/admin/Admin.tsx:15-24` (`TABS`, Empresas … Changelog) y `:63-81`.
  Menú propuesto: **Operación** (Empresas · Ofertas · Servicios · Destacados),
  **Datos** (Resumen · Oferta · Empresas · Demanda · Servicios · Salud · Uso) y
  **Sistema** (Admins · Changelog). Métricas deja de ser una página de 2,9 vp con
  bloques repetidos y pasa a una sección por familia, sin duplicar el «Resumen».
- Changelog (69 entradas, 18,5 vp): lista por serie (0.87.x, 0.86.x…) a un lado
  y las entradas de esa serie a la derecha. Empresas: lista a la izquierda,
  ficha a la derecha (la nota deja de ser un textarea por tarjeta).
- La cabecera del admin sigue siendo la barra blanca vieja (`Admin.tsx:44`);
  el panel de empresa ya usa la isla de #230. Unificar.

### T3. Configuración: el índice existe pero apila el grupo entero

- Escritorio: índice fijo correcto (`SettingsPage.tsx:187-191`). Pero al abrir un
  grupo se renderizan todas sus tarjetas apiladas (`:268-287`) y el índice salta
  con `scrollIntoView` (`:114-115`). Móvil: pestañas de grupo en una fila con
  scroll horizontal, cortada («…scón») y con 4–6 vp de scroll debajo.
- Menú propuesto, una sección por vez:
  - **Perfil**: Datos básicos · Tu CV · Tus datos · Tus redes · Referencias y más
  - **Búsqueda**: Puesto buscado · Preferencias y salarios · Fuentes
  - **Autoconocimiento**
  - **Cuenta y datos**: Cuenta y sincronización · Dispositivos · Agentes ·
    Privacidad · Borrar mis datos (con «Descargar mis datos (JSON)», hoy dentro
    de Tu CV)
  - **Esta app**: Apariencia · Idioma · Accesibilidad
- «Privacidad y borrado» hoy es una tarjeta con 7 interruptores y párrafos de
  hasta 5 líneas: partirla en «Qué sale del navegador» (interruptores con una
  línea cada uno y «Ver exactamente qué se envía» aparte) y «Borrar datos».
- Móvil: lista de secciones → abre una (no pestañas con scroll).

### T4. Falta la infraestructura de autoguardado

Estado v0.93.0: `useAutosave` y `SaveStatus` ya existen. El párrafo de abajo describe v0.87.0.

- `useDraftForm` (`web/src/lib/useDraft.ts:75`) solo guarda un borrador local;
  `submitWithRetry` (`web/src/lib/offlineSubmit.ts:57`) se usa en un único sitio
  (alta de empresa, `empresas/Login.tsx:285`). No existe un `useAutosave` con
  debounce + estado + cola. El estado visible hoy es un `Saved` suelto
  (`empresas/settings/shared.tsx:40`).
- Lo que ya guarda bien, sin estado visible uniforme: perfil, CV, preferencias,
  privacidad, tema e idioma del buscador (`useJobPrefs.ts:423` local inmediato +
  `useAccountSync.ts:94-99` a la cuenta con espera), filtros, guardar/descartar
  ofertas, estados de seguimiento, respuestas del test (`lib/selfTest.ts:695`),
  imagen de empresa (sube al elegir, `Image.tsx:63`).
- Propuesta: un hook `useAutosave` (debounce, `idle|saving|saved|error`, reintento
  y cola sin conexión sobre `submitWithRetry`) y un componente de estado único
  (`SaveStatus`) para reemplazar `Saved` y los mensajes ad hoc.

### T5. El pie: ya baja bien, pero es demasiado grande para una herramienta

- #230 arregló el empuje del pie: la app usa `app-shell` y el SSR
  `body{display:flex;min-height:100dvh}` (`api/src/pages/css/base.css:43-49`); el
  ingreso/recupero del panel pasó a `app-shell` (`empresas/Panel.tsx:122-131`).
  El apartado de «footer arriba» del borrador anterior queda cerrado.
- Quedan dos cosas: el admin sigue sin pie (`min-h-svh` en bloque,
  `Admin.tsx:44`; razonable en una herramienta interna) y el pie completo
  (arte + 4 columnas, ~570 px / ~815 px) cierra **cada** pantalla del panel de
  empresa: pesa más que muchas áreas. Variante compacta (una línea con
  Privacidad · Términos · Contacto) en panel y admin; el pie completo queda
  para lo público.
- El pie ocupa 232–1208 px y el contenido del panel 357–1083 px: bordes
  distintos en la misma pantalla.

### T6. IA de empresa: solo Anthropic (texto) o ElevenLabs (voz)

Reclamo del dueño confirmado, con causa en tres capas:

- **Claves**: `web/src/empresas/settings/AiKeys.tsx:22` define
  `type Kind = 'text' | 'voice'`: dos casilleros, sin proveedor.
- **Guardado**: `api/src/ai/keys.ts:13-18` (`KEY_KINDS`, columnas
  `byok_text_enc` / `byok_voice_enc`); no hay dónde anotar «de qué proveedor es».
  Una clave de OpenAI se trataría como de Anthropic.
- **Servidor**: `api/src/ai/providers.ts:47,51,63,67` instancia siempre
  `AnthropicText` / `ElevenLabsVoice`; las claves de plataforma son solo
  `ANTHROPIC_API_KEY` / `ELEVENLABS_API_KEY` (`api/src/ai/config.ts:43-45`). Las
  interfaces ya son por capacidad (`api/src/ai/types.ts`: `TextProvider`,
  `VoiceProvider`): el desacople existe, falta el selector y los adaptadores.

Propuesta:

- **Texto**: OpenAI, Anthropic, Google (Gemini), DeepSeek, OpenRouter, Mistral.
  **Voz**: ElevenLabs, OpenAI, Google. El proveedor es una decisión por
  capacidad, libre: ninguno fijo.
- UI: en cada tarjeta (Texto / Voz) una lista de proveedores con su marca y
  nombre (radio visual), luego el campo de clave del elegido, con estado «clave
  guardada» (la clave nunca vuelve al cliente). Cambiar de proveedor pide clave
  nueva: no se reaprovecha la anterior.
- Datos: columnas `text_provider` / `voice_provider` en `company_ai` (columna
  agregada a tabla existente → también en `migrate()`, ver `docs/database.md`);
  `providers.ts` resuelve por (proveedor, clave) y la clave de plataforma por
  proveedor (`OPENAI_API_KEY`, …). Sin clave del proveedor elegido no se cae en
  silencio a otro.
- Adaptadores: OpenAI, DeepSeek, OpenRouter y Mistral hablan el formato
  compatible con OpenAI (un cliente con URL base y modelo); Anthropic y Gemini
  tienen el suyo.
- La clave sigue con botón explícito: es un secreto, no un campo para
  autoguardar con espera (se documenta como excepción de seguridad en B).

### T7. Marcas de proveedores: excepción documentada al «solo lucide-react»

- Hoy `DESIGN.md:99-102` ya admite una excepción acotada: las marcas de redes
  van incrustadas como SVG de Simple Icons (CC0) en
  `web/src/empresas/SocialIcons.tsx`, sin CDN ni paquete.
- Propuesta: extenderla en el mismo texto de `DESIGN.md` a las marcas de
  proveedores de IA: un **set chico y cerrado** de SVG oficiales, monocromos
  (`fill="currentColor"`, heredan el color del texto y el tema), incrustados en
  el repo (`AiProviderIcons.tsx` junto a `SocialIcons.tsx`), `aria-hidden` con el
  nombre del proveedor en texto al lado; **sin CDN, sin paquete nuevo, sin
  color de marca**; todo lo demás sigue siendo lucide-react. Agregar una marca
  nueva requiere editar la lista de `DESIGN.md`.
- A verificar al implementar: que cada glifo exista en Simple Icons y su
  licencia (CC0 el dibujo; las marcas siguen siendo de sus dueños: uso para
  identificar al proveedor, sin sugerir aval).

### T8. Diálogo de cuenta: los campos no se ven en tema claro (P0)

Estado v0.93.0: cerrado. El diálogo lleva `.on-card`.

- En «Crear cuenta» los 5 campos existen (medidos: 406×38 px cada uno) pero son
  invisibles: `accountFieldClass`
  (`web/src/components/account/controls.ts:5`) usa `text-onpanel`, borde
  `onpanel/20` y fondo `onpanel-wash`, es decir los tokens para texto sobre el
  panel azul oscuro, y el diálogo es blanco. Resultado medido: texto blanco,
  fondo blanco translúcido, borde blanco. Se ve el título y un párrafo de
  ayuda sobre un recuadro vacío, y el botón «Crear cuenta» queda deshabilitado.
- Reproducible en el worktree sobre `87c0ddd`; no se bisecó si es regresión de
  #230 o anterior. Bloquea crear cuenta y entrar. Mismo estilo en
  `DevicesSection.tsx:232`, a revisar junto.

### T9. Texto y etiquetas

Estado v0.93.0: las claves crudas del formulario de oferta y los literales de
la foto ya están corregidos. El espacio del texto vacío de Seguimiento sigue
faltando. La fecha de cierre sigue en `type="date"`.

- Claves de traducción crudas en el formulario de oferta del panel:
  `OfferForm.tsx:245,264,271` imprime `{option.label}` sin `t()` y se ve
  `panel.level.none`, `panel.remote.onSite`, `panel.jobType.fullTime` (las
  claves existen en los tres idiomas).
- Campos con solo placeholder y sin `<label>`: formulario de oferta del panel,
  alta de empresa y de oferta en admin. La fecha de cierre usa el formato del
  navegador (`mm/dd/yyyy`) en una app en español.
- Literales en español en el editor de foto (`PhotoField.tsx:157-169`, «Acercar»,
  «Mover…», «Usar esta foto», «Cancelar»): fuera de en/pt.
- Texto vacío de Seguimiento: «…estás pensando;Seguimiento…» sin espacio tras
  «;» (`tracking.empty.*`, `Tracking.tsx:114-116`).

## Por pantalla

Alturas = contenido hasta el pie (escritorio 1440×1000 / móvil 390×844).

### App del buscador

**1. Tablero**: lista virtualizada de ofertas de un tema (14,7 vp / ~19 vp con
carga al scrollear). A ok. B ok. Visual: cada tarjeta lleva 6–7 chips del mismo
peso (fecha, rubro, «Sin experiencia», jornada, modalidad, nivel); sin jerarquía
entre lo que decide y lo accesorio. P3.

**2. Guardadas · 3. Seguimiento**: 779 / 728 px, una lista; Seguimiento vacío
con aviso claro. A ok (con datos, a verificar). B ok. Seguimiento: espacio
faltante en el texto vacío (T9). P3.

**4. Servicios (flag)**: 873 px vacío; arriba 7 selects en dos filas (220 px)
antes de ver un resultado. A: formulario de alta (`ServiceForm.tsx`, ~500 líneas)
no se vio con sesión: a verificar; si trae varios temas, secciones. B: borrador
(`ServiceForm.tsx:522`) y editar reseña (`Reviews.tsx:205`) guardan con botón.
Filtros: «Más filtros» como el tablero. P2.

**5. Mercado**: 496 px en «Resumen»; ya parte por tema en 6 pestañas. A ok en el
espíritu (una por vez, 1,1 vp). Decisión abierta: `DESIGN.md:118` define las
pestañas de dentro de una sección como pestañas, no menú izquierdo; propongo que
Mercado siga así por ser lectura corta. B ok.

**6. Novedades · 7. Analista · 12. Postulaciones · 19. Hoja de filtros**: 1,1 /
1,1 / 1,0 vp y la hoja con 7 filtros bajo un solo tema. A ok, B ok.

**8. Autoconocimiento**: 895 px, intro con «Empezar» y «Importar un resultado»
debajo con un textarea de placeholder que parece un dato real. A ok. B ok. P3.

**9. Salario**: 1419 px; Calculadora / Comparador en pestañas. A ok. B ok. Con
`$ 0` muestra el desglose entero en ceros: mejor un estado vacío. P3.

**10. Ayuda**: 1988 px / 2686 px: 7 tarjetas (Cómo buscar, Atajos, Secciones,
Instalar, Beta, Qué se guarda, Contacto). A viola leve. División: menú a la
izquierda con esos 7 y una sección por vez. P2.

**11. Novedades de la app (changelog)**: **22 046 px (22 vp) / 31 947 px (38 vp)**:
las 69 entradas desplegadas. A viola grave. División: índice a la izquierda por
serie (0.87.x, 0.86.x…) o mes, una serie por vez; en móvil, lista de series →
lista de entradas. P1 (se hace junto con el Changelog de admin, T2).

**13–16. Configuración**: Sobre vos 2797 / 3722 px; Qué buscás 2372 / 3728 px;
Autoconocimiento 1 vp; Cuenta y privacidad 3943 / 5277 px. A viola en tres
grupos (T3), con menú y secciones propuestos allí. B: ok en lo que edita el
perfil; falta estado visible uniforme (T4). Manual: renombrar dispositivo
(`DevicesSection.tsx:227,245`). Visual: muro de texto en Privacidad y borrado;
«Descargar mis datos» mal ubicado; en móvil, pestañas cortadas. P1.

**17. Onboarding**: capa por pasos sobre el listado; guarda todo al terminar
(`useJobPrefs.ts:560-565`). A ok, B ok. A verificar el encuadre sobre el
listado. P3.

**18. Ficha de oferta (modal)**: hoja con scroll interno de 1113 px sobre 745
de alto (1,5 vp; en móvil 1243 sobre 625). Un tema (la oferta). A ok. B: «Guardar
como mi versión» (`ComposeForm.tsx:167`) es un guardado manual del mensaje; a
confirmar si cuenta como acción (guardar un texto propio) o va a autosave.
Visual: el cuerpo se asoma bajo la barra de acciones («presencial.» se ve debajo
de ella). P3.

**20. Diálogo de cuenta**: P0, ver T8.

### Panel de empresa (`/empresas/<slug>/admin`)

**21. Resumen**: 1242 px con datos, 833 móvil. Métricas de solo lectura de un
tema. A ok. Visual: pie de ~570 px que pesa más que el contenido (T5). P2.

**22. Publicaciones**: 979 px con 4 ofertas. Cada tarjeta tiene hasta 7
botones del mismo peso (Editar, Volver a borrador, Archivar, Preguntas,
Postulaciones, Video, Borrar); «Preguntas» y «Postulaciones» se abren dentro de
la tarjeta. Propuesta: acciones frecuentes (Editar, Publicar/Pausar) a la vista,
el resto en un menú; «Preguntas», «Postulaciones» y «Video» como secciones de la
oferta (menú izquierdo dentro de la oferta). A ok. B ok. P2.

**23. Formulario de oferta**: 1709 px nueva / 1506 px editar (escritorio); 2424
px nueva / 2100 px editar (móvil). Datos + descripción + requisitos + preguntas
en una columna. A viola en móvil. Secciones: **Puesto** (título, rubro, jornada,
nivel, modalidad), **Ubicación y sueldo**, **Descripción y requisitos**,
**Preguntas**, **Cierre y publicación**. B: `OfferForm.tsx:352`; crear = publicar
es excepción, editar debe autoguardar. Visual: claves crudas (T9), sin labels,
fecha en inglés. P1.

**24. Preguntas de la oferta**: 1105 px; «Guardar preguntas»
(`OfferQuestions.tsx:284`) guarda todo junto: debe guardar por pregunta al salir
del campo. P1 con la 23.

**25. Postulaciones a la oferta**: se abren inline: 0 postulaciones en el fixture.
A ok. B ok (descartar es destructivo con confirmación).

**26. Empresa · IA**: 743 px; ver T6/T7. B: clave con botón explícito
(excepción de seguridad). P1.

**27. Empresa · Imagen**: ok; es el patrón inmediato que falta en el resto.
Fuera de esta auditoría: `feat/imagen-encuadre` (plan abajo).

**28. Empresa · Identidad**: 1245 px; 9 campos + verificación DNS. A viola
leve (2 temas): **Datos** (nombre, teléfono, web, bajada, tamaño) · **Marca**
(color, vista previa, destacados) · **Dominio** (verificación). B:
`Identity.tsx:333-337`. «Bajada» sin ejemplo. **Depende de `feat/imagen-encuadre`
(toca este archivo).** P1.

**29. Redes**: 765 px. A ok. B: `Socials.tsx:96-100`. Las filas con enlace
verificado tienen más aire que las sin enlace: ritmo irregular. P1.

**30. Correos**: 804 px. 4 bandejas con su propio «Guardar»; tres grises
(deshabilitados) y el de Recuperación habilitado, mismo aspecto, distinto
estado. B: `CompanyEmails.tsx:140-142`. El título «Correos» queda fuera de la
tarjeta, a diferencia de las demás áreas. P1.

**31. Privacidad**: 512 px. 4 casillas + «Guardar»
(`Privacy.tsx:72-76`): deben guardar al tocar. P1.

**32. Miembros**: 345 px. Invitar/quitar inmediato. A ok, B ok. Título fuera
de tarjeta (como Correos). P3.

**33. Seguridad**: 1390 px / 1527 px: Segundo paso · Contraseña · Sesiones y
emergencia · Desactivar cuenta en una columna (`Security.tsx:73-82`). A viola.
Cuatro secciones en el grupo «Seguridad» de T1. B: los 5 submits son seguridad o
destructivo: se quedan. P1.

**34. Navegación del panel**: T1. P1.

**35. Ingreso / alta / recupero**: 1 vp; el pie ahora baja (T5). A ok (por
pasos). B ok (auth); el alta ya usa `submitWithRetry` y `useDraftForm`.

### Admin (`/admin`)

**36. Navegación**: T2. **37. Empresas**: 1609 px con 7 empresas (crece con N):
una tarjeta por empresa con textarea de nota. A viola. B: `CompanyRow.tsx:77-84`.
Alta con 3 placeholders sin label. P2.

**38. Ofertas / Servicios / Destacados / Admins**: 1 vp cada una (con 4 ofertas
y 0 de lo demás). A ok, B ok.

**39. Métricas**: 2934 px / 4910 px. Un «Resumen» enorme seguido de Oferta,
Empresas, Demanda, Servicios y Salud que repiten las mismas cifras en tarjetas;
gráfico «Eventos de demanda por día» roto (una sola barra pegada al borde).
A viola. División en T2. P1.

**40. Uso**: 1598 px / 2597 px, resúmenes por día. A viola leve. Va como sección
de «Datos». P2.

**41. Changelog**: 18 494 px / 31 546 px, ver 11. P1.

**42. Ingreso / enrolamiento**: una tarjeta por paso. A ok, B ok (auth).

### SSR

**43. Directorio**: 3609 px (48 tarjetas, paginado); en móvil 12 683 px
(16 vp). Cada tarjeta lleva un banner de gradiente vacío cuando no hay imagen, y
es el 100 % de las tarjetas hoy: espacio sin información. Móvil: 12–16 por
página o tarjeta compacta. P2.

**44. Página de empresa**: 1058 px: título, resumen en dos tablas y lista de
ofertas; sin logo, banner, descripción ni redes aunque la empresa los tenga en
el panel. Rompe la promesa de «tu página pública». P2.

**45–47. Ficha, Mercado, Publicar, Puesto, Recursos, Contacto, 404**: 0,7 a 3,4
vp, un tema. A ok. Hueco en blanco previo a «Fuente» en la ficha. Contacto: 4
tarjetas en grilla de 3 deja la última sola. P3.

**48. Rubro / Departamento**: 8215 px (100 ofertas por página, «mostrando las
primeras 100»). Un tema pero sin paginar; sin índice a la oferta N. P2: paginar
(20–25) con URL propia (`?pagina=`), manteniendo `canonical` y los enlaces
rastreables (ver `docs/paginas-indexables.md`).

**49. Entrevista**: 9134 px: FAQ + habilidades + guías + 100 ofertas. A viola;
orden propuesto: FAQ, habilidades y guías arriba (la razón de la página); las
ofertas, 10 y «Ver más ofertas».

**50. Diseño / Prensa / Inversores**: Diseño 6018 px, 9 temas (principios,
color, contraste, tipografía, esquinas, movimiento, botones, accesibilidad, marca)
sin índice propio; Prensa 2843 y Inversores 2517 ok. Índice de anclas a la
izquierda en escritorio; ya hay barra de páginas hermanas arriba (no es el
índice). P2.

**51. Legal**: Términos 4,7 vp, Privacidad 11,4 vp (20 vp móvil): texto corrido.
Los títulos ya son anclas; índice fijo a la izquierda en escritorio, sin cambiar
el texto. P2.

**52. Servicio público**: sin captura (el fixture no tiene servicios).

## Botones «Guardar» y submits: inventario

### Manuales que deberían ser autosave (13)

| #   | Dónde                             | Archivo:línea                                       | Hoy                                                             |
| --- | --------------------------------- | --------------------------------------------------- | --------------------------------------------------------------- |
| 1   | Panel · Identidad                 | `web/src/empresas/settings/Identity.tsx:337`        | `panel.save` (submit); `useDraftForm` (:47) solo borrador local |
| 2   | Panel · Redes                     | `web/src/empresas/settings/Socials.tsx:100`         | `panel.save` (submit)                                           |
| 3   | Panel · Privacidad                | `web/src/empresas/settings/Privacy.tsx:76`          | `panel.save` para 4 casillas                                    |
| 4   | Panel · Correos                   | `web/src/empresas/CompanyEmails.tsx:142`            | `panel.save` ×4 (uno por bandeja)                               |
| 5   | Panel · Oferta (editar)           | `web/src/empresas/OfferForm.tsx:352`                | `panel.form.save` (crear = publicar, excepción)                 |
| 6   | Panel · Preguntas                 | `web/src/empresas/OfferQuestions.tsx:284`           | `panel.q.save`, guarda todo junto                               |
| 7   | Panel · Guion de video            | `web/src/empresas/VideoPanel.tsx:267`               | `ai.video.saveScript` solo si cambió                            |
| 8   | Admin · Nota de empresa           | `web/src/admin/CompanyRow.tsx:84`                   | `admin.company.saveNote`                                        |
| 9   | Cuenta · Nombre de dispositivo    | `web/src/components/account/DevicesSection.tsx:247` | `account.devices.renameSave`                                    |
| 10  | Seguimiento · Respuesta de correo | `web/src/components/followup/MailReplyArea.tsx:249` | `followup.mail.save`                                            |
| 11  | Servicios · Borrador              | `web/src/components/service/ServiceForm.tsx:522`    | `save('draft')` a clic (publicar :511 es excepción)             |
| 12  | Servicios · Editar reseña         | `web/src/components/service/Reviews.tsx:205`        | `svc.reviews.save` (publicar es excepción)                      |
| 13  | Mensaje de postulación            | `web/src/components/job/ComposeForm.tsx:167`        | `message.keep` «Guardar como mi versión» (a confirmar, ver 18)  |

Excepción propuesta (secreto): `web/src/empresas/settings/AiKeys.tsx:189`
(`ai.key.save`).

### Explícitos correctos (excepción de la regla B)

- **Seguridad / destructivo**: las 5 acciones de `empresas/settings/Security.tsx`
  (2FA, contraseña, bloqueo, baja); el diálogo de cuenta (`account.save` para
  contraseña y correo, `AccountDialog.tsx:127-128`); código de sincronización
  (`DeviceSyncSection.tsx`); abrir la copia local cifrada (`ApplyQuestions.tsx`,
  `MyApplicationsPage.tsx`).
- **Autenticación**: `admin/Login.tsx`, `admin/Enrol.tsx`, invitaciones de
  `admin/Panel.tsx`; ingreso, alta y recupero de empresa en `empresas/Login.tsx`;
  cuenta de servicios (`service/AccountPanel.tsx`).
- **Publicar / enviar**: postularse y responder preguntas, conversar en una
  postulación, responder reseñas, publicar oferta o servicio, generar audio,
  «Crear» en las altas de admin.
- **Agregar ítems** (no es guardar): fuentes a medida, idiomas, links y
  referencias del perfil; nota o entrevista nueva en seguimiento; «Usar esta
  foto» al recortar.

## Plan de implementación en PRs independientes

Reglas comunes a todos: ramas desde `develop`, un PR por fila, cada uno con su
entrada de changelog y la documentación al día en el mismo PR; claves de
traducción nuevas **junto a las de su grupo** en `web/src/lib/locales/*.ts`
(nunca al final del archivo); `bun run check` en verde; pasar el «Checklist antes
de dar una pantalla por terminada» de `DESIGN.md`. **A** = sin scroll largo con
menú a la izquierda; **B** = autoguardado con estado visible y cola sin conexión.

**Rama aparte en vuelo: `feat/imagen-encuadre`** (trabajo sin commitear en su
worktree) toca `web/src/empresas/settings/Image.tsx`, `Identity.tsx` y
`DirectoryCardPreview.tsx`. Ningún PR de abajo toca `Image.tsx` ni
`DirectoryCardPreview.tsx`; **`Identity.tsx` se deja para el PR-5b, después de
que esa rama mergee** (o se rebasa sobre ella). El PR-5 (Redes, Privacidad,
Correos) no necesita esperarla.

### Fundaciones (en paralelo, archivos nuevos, sin conflicto)

**PR-1 · `feat(web): autoguardado compartido`**

- Estado v0.93.0: hecho. Existen `useAutosave.ts` y `SaveStatus.tsx`.

- Archivos: nuevos `web/src/lib/useAutosave.ts`, `web/src/components/ui/SaveStatus.tsx`
  (y sus tests); `web/src/empresas/settings/shared.tsx` (`Saved` pasa a usar
  `SaveStatus`); claves `save.*` en locales.
- Alcance: hook con debounce, estados `idle | saving | saved | error`, reintento
  manual y cola sin conexión sobre `submitWithRetry`; componente de estado
  único. Sin cambiar pantallas todavía.
- Aceptación: tests de debounce, de error con reintento y de cola sin red;
  documentado en `docs/` (patrón y excepciones de B); B cumplida por
  construcción para los PR que lo usen.
- Capturas: el estado en sus 4 fases en una pantalla de ejemplo (panel Redes).

**PR-2 · `feat(ui): SectionNav (menú a la izquierda reutilizable)`**

- Estado v0.93.0: abierto. No existe `web/src/components/ui/SectionNav.tsx`.

- Archivos: nuevo `web/src/components/ui/SectionNav.tsx` + tests. No toca
  `SettingsPage.tsx`.
- Alcance: índice fijo con grupos y secciones en escritorio; en móvil, lista de
  secciones que abre una (vuelta atrás); una sección montada a la vez; foco y
  `aria-current` correctos; hash `#sección` opcional.
- Aceptación (A): a 1440×1000 y 390×844, una sola sección visible, sin scroll
  horizontal del índice; teclado completo; claro y oscuro.
- Capturas: la demo en ambos tamaños y temas.

### Panel de empresa (después de PR-1 / PR-2 según el caso)

**PR-3 · `feat(panel): Empresa con menú a la izquierda y Seguridad en secciones`** (PR-2)

- Estado v0.93.0: abierto. El panel sigue con pastillas horizontales y Seguridad en una columna.

- Archivos: `web/src/empresas/settings/Settings.tsx`,
  `web/src/empresas/settings/Security.tsx` (solo partir el renderizado en 4
  secciones), locales `panel.area.*`.
- Alcance: grupos **Tu empresa / Visibilidad / Herramientas / Seguridad** de T1;
  Seguridad en Segundo paso · Contraseña · Sesiones y emergencia · Desactivar
  cuenta. Los botones de seguridad no cambian.
- Aceptación: A en las 8 áreas y las 4 subsecciones (ninguna pasa de ~1,3 vp, ni
  escritorio ni móvil); cambiar de sección no pierde lo editado; B sin cambios.
- Capturas: cada área a 1440 y 390, claro y oscuro (especialmente Seguridad).

**PR-4 · `feat(panel): pie compacto y alineación de bordes`** (independiente)

- Estado v0.93.0: abierto. El panel sigue montando el `SiteFooter` completo.

- Archivos: `web/src/components/page/SiteFooter.tsx` (variante `compact`),
  `web/src/empresas/Dashboard.tsx`, `web/src/empresas/Panel.tsx`.
- Alcance: pie de una línea en el panel; mismo ancho que el contenido; el pie
  completo queda en las páginas públicas y la app.
- Aceptación: el pie del panel mide ≤ 80 px a 1440 y a 390; borde izquierdo y
  derecho alineados con la columna del panel.
- Capturas: Resumen, Seguridad y ingreso, 1440 y 390, claro y oscuro.

**PR-5 · `feat(panel): Redes, Privacidad y Correos sin «Guardar»`** (PR-1)

- Estado v0.93.0: hecho en código. Las tres áreas autoguardan y muestran `SaveStatus`. El título de Correos sigue fuera de la tarjeta.

- Archivos: `web/src/empresas/settings/Socials.tsx`,
  `web/src/empresas/settings/Privacy.tsx`, `web/src/empresas/CompanyEmails.tsx`,
  locales. No toca `Identity.tsx` ni `Image.tsx`.
- Alcance: Redes y Correos guardan al salir del campo (con validación antes de
  enviar); Privacidad guarda al tocar cada casilla. Desaparece `panel.save` en
  los tres. Correos: el título entra a la tarjeta como en las demás áreas;
  «Reenviar verificación» queda como acción.
- Aceptación (B): editar, recargar y ver el dato; estado visible; sin red, la
  cola envía al volver; sin botón «Guardar». (A): sin cambios de tamaño.
- Capturas: cada área con el estado «Guardando… / Guardado / error».

**PR-5b · `feat(panel): Identidad sin «Guardar»`** (PR-1 y merge de `feat/imagen-encuadre`)

- Estado v0.93.0: el autoguardado está hecho. Falta partir Datos / Marca / Dominio. La rama `feat/imagen-encuadre` no está en el remoto.

- Archivos: `web/src/empresas/settings/Identity.tsx` (más un posible
  `useDraftForm` → `useAutosave`).
- Alcance: autoguardado de Datos y Marca; la verificación de dominio sigue como
  acción («Verificar ahora»). Partir en **Datos / Marca / Dominio** como
  secciones de A si PR-3 ya merge.
- Aceptación: B y A como en PR-5; rebasada sobre la rama de imagen.
- Capturas: Identidad 1440 y 390, claro y oscuro, con y sin imagen.

**PR-6 · `feat(panel): ofertas con autoguardado y formulario por secciones`** (PR-1, PR-2)

- Estado v0.93.0: parcial. Labels y `t()` de los selects están. Siguen el Guardar de editar, preguntas y guion, las acciones todas visibles y el formulario en una columna.

- Archivos: `web/src/empresas/OfferForm.tsx`, `web/src/empresas/OfferQuestions.tsx`,
  `web/src/empresas/VideoPanel.tsx`, `web/src/empresas/Offers.tsx`, locales.
- Alcance: editar una oferta existente autoguarda; crear sigue con botón
  explícito (publicar). Preguntas guardan una a una; guion de video autoguarda,
  «Generar audio» sigue siendo acción. Formulario con secciones Puesto /
  Ubicación y sueldo / Descripción y requisitos / Preguntas / Cierre y
  publicación. Arreglos: `t()` en los select de nivel, modalidad y jornada,
  `<label>` en cada campo, fecha en el formato de la interfaz. Acciones por
  oferta: 2 visibles, el resto en menú.
- Aceptación: sin `panel.level.none` ni similares en pantalla; editar → recargar
  conserva el cambio sin «Guardar»; A en móvil (≤ 1,3 vp por sección).
- Capturas: lista, editar, preguntas y video, 1440 y 390, claro y oscuro.

### IA con proveedor a elección (dos PR, en orden)

**PR-7a · `feat(ia): proveedor de texto y voz a elección (servidor)`**

- Estado v0.93.0: abierto. El servidor sigue fijo en Anthropic y ElevenLabs.

- Archivos: `api/src/ai/providers.ts`, `api/src/ai/config.ts`,
  `api/src/ai/keys.ts`, `api/src/ai/types.ts`, adaptadores nuevos
  (`openai-compat.ts`, `gemini.ts`), `api/src/db.ts` (`company_ai.text_provider`,
  `voice_provider` también en `migrate()`), `api/src/ai/routes.ts`,
  `api/src/ai/providers.test.ts`, `docs/ia-empresas.md`, `docs/database.md`,
  `docs/api.md`.
- Alcance: T6; sin clave del proveedor elegido no se cae a otro.
- Aceptación: cada proveedor de texto y voz con cliente falso en tests; clave
  atada a su proveedor; la clave nunca vuelve al cliente; migración con datos
  existentes (las claves actuales quedan como Anthropic / ElevenLabs).

**PR-7b · `feat(ia): selector de proveedor con marcas`** (PR-7a)

- Estado v0.93.0: abierto. `AiKeys.tsx` sigue con dos casilleros, sin selector de proveedor.

- Archivos: `web/src/empresas/settings/AiKeys.tsx`,
  `web/src/empresas/ai-api.ts`, nuevo `web/src/empresas/AiProviderIcons.tsx`,
  `DESIGN.md` (excepción de marcas ampliada, T7), locales `ai.key.*`.
- Alcance: lista de proveedores por capacidad con marca (SVG monocromo
  `currentColor`), estado «clave guardada», cambiar de proveedor pide clave
  nueva. La clave sigue con botón explícito (excepción de B, documentada en el
  PR).
- Aceptación: las marcas heredan color y tema (claro/oscuro); sin CDN ni
  paquete; `bun run check` verde; texto del proveedor siempre visible al lado
  de la marca.
- Capturas: IA con cada proveedor elegido, 1440 y 390, claro y oscuro.

### Admin

**PR-8 · `feat(admin): menú a la izquierda y empresas en lista/detalle`** (PR-1, PR-2)

- Estado v0.93.0: parcial. La cabecera ya es la isla, la nota autoguarda y el alta tiene labels. Siguen la fila de pestañas y la lista de tarjetas.

- Archivos: `web/src/admin/Admin.tsx`, `web/src/admin/Companies.tsx`,
  `web/src/admin/CompanyRow.tsx`, `web/src/admin/CompanyForm.tsx`, locales
  `admin.tab.*` / `admin.company.*`.
- Alcance: grupos Operación / Datos / Sistema (T2) con la isla de #230 como
  cabecera; Empresas en lista + ficha; la nota autoguarda y desaparece
  `admin.company.saveNote`; el alta con labels.
- Aceptación: A (una sección, sin scroll horizontal de índice); B (editar la
  nota y recargar la conserva); contadores de pestaña se mantienen.
- Capturas: cada sección, 1440 y 390, claro y oscuro.

**PR-9 · `feat(admin): Métricas, Uso y Changelog por secciones`** (PR-2; puede ir antes o después de PR-8)

- Estado v0.93.0: parcial. Métricas muestra una familia por vez con pestañas. El changelog de admin sigue entero. Uso no se volvió a medir. No hay menú a la izquierda.

- Archivos: `web/src/admin/Metrics.tsx`, `web/src/admin/Usage.tsx`,
  `web/src/admin/Changelog.tsx`, locales.
- Alcance: Métricas por familia (Resumen · Oferta · Empresas · Demanda ·
  Servicios · Salud) sin repetir cifras; arreglar el gráfico «Eventos de demanda
  por día»; Changelog por serie. Se conectan al menú de PR-8 al mergear.
- Aceptación: cada sección ≤ 1,3 vp a 1440 y a 390; el gráfico se ve con
  datos y vacío.
- Capturas: cada sección 1440 y 390, claro y oscuro.

### Buscador

**PR-10 · `feat(settings): una sección por vez en Configuración`** (PR-2)

- Estado v0.93.0: abierto. Configuración sigue apilando las tarjetas del grupo. Renombrar dispositivo sigue con botón.

- Archivos: `web/src/components/settings/SettingsPage.tsx`,
  `web/src/components/settings/settings-groups.ts`,
  `web/src/components/profile/profile-sections.ts` y los componentes que se
  muevan (`DevicesSection.tsx` por el autosave del nombre; la exportación de
  datos de «Tu CV» a «Borrar mis datos»), locales.
- Alcance: T3: grupos Perfil / Búsqueda / Autoconocimiento / Cuenta y datos /
  Esta app, una sección por vez; «Privacidad» partida; móvil con lista; las
  anclas viejas (`#cv`, `#tema`, `#cuenta-y-privacidad`) siguen abriendo su
  sección; renombrar dispositivo autoguarda.
- Aceptación: ninguna sección pasa de ~1,3 vp a 1440 ni a 390; estado visible de
  guardado en las que escriben; `bun run check` verde.
- Capturas: cada sección 1440 y 390, claro y oscuro.

**PR-11 · `feat(web): Novedades de la app y Ayuda por secciones`** (PR-2)

- Estado v0.93.0: parcial. Novedades tiene filtros, pero sigue listando todas las entradas visibles. Ayuda sigue apilada.

- Archivos: `web/src/components/changelog/ChangelogPage.tsx`,
  `web/src/components/help/HelpPage.tsx`, locales.
- Alcance: Novedades de la app por serie (lista → entradas); Ayuda con sus 7
  temas en menú izquierdo.
- Aceptación: Novedades ≤ 1,3 vp por vista; «lo nuevo desde la última visita»
  sigue marcando lo no visto.

**PR-12 · `fix(web): guardados manuales del buscador`** (PR-1)

- Estado v0.93.0: abierto, salvo la foto. Siguen Guardar en correo, borrador de servicio, reseña y «Guardar como mi versión». El espacio de Seguimiento sigue faltando. Los literales de la foto ya están en el diccionario.

- Archivos: `web/src/components/followup/MailReplyArea.tsx`,
  `web/src/components/service/ServiceForm.tsx`,
  `web/src/components/service/Reviews.tsx`,
  `web/src/components/job/ComposeForm.tsx`,
  `web/src/components/profile/PhotoField.tsx` (solo literales a diccionario),
  `web/src/components/board/Tracking.tsx` (espacio), locales.
- Alcance: respuesta de correo, borrador de servicio y edición de reseña
  autoguardan; «Guardar como mi versión» se resuelve con el dueño; literales de
  la foto al diccionario.
- Aceptación: ninguno de los 4 muestra «Guardar»; el borrador de servicio
  sobrevive a recargar; publicar sigue explícito.

**PR-13 · `fix(account): campos del diálogo de cuenta`** (**P0, sin dependencias**)

- Estado v0.93.0: hecho. El diálogo lleva `.on-card` y hay test que lo vigila.

- Archivos: `web/src/components/account/controls.ts`
  (y `DevicesSection.tsx:232` si hace falta).
- Alcance: tokens de superficie clara/oscura en lugar de `onpanel`; probar los
  4 estados (crear, entrar, recuperar, cambiar) en ambos temas.
- Aceptación: los campos se ven en claro y oscuro; contraste AA; probado en
  1440 y 390.
- Capturas: cada vista del diálogo, claro y oscuro.

### SSR (`api/src/pages/`, independiente de `web/`)

**PR-14 · `feat(ssr): listados paginados y directorio compacto`**

- Estado v0.93.0: abierto. Los listados SSR siguen cortando en 100 ofertas.

- Archivos: `api/src/pages/listing.ts`, `api/src/pages/employer-page.ts`,
  `api/src/pages/css/` (listados), `docs/paginas-indexables.md`.
- Alcance: Rubro / Departamento / Entrevista con 20–25 ofertas por página
  (`?pagina=`) y «Ver más en JobIt»; directorio con tarjeta sin banner cuando
  no hay imagen y 12–16 por página en móvil.
- Aceptación: `canonical` y enlaces rastreables intactos (test de HTML); cada
  página de listado ≤ 3 vp a 1440 y ≤ 5 vp a 390.

**PR-15 · `feat(ssr): página de empresa con identidad`**

- Estado v0.93.0: abierto. La página pública sigue sin logo, banner ni redes.

- Archivos: `api/src/site.ts` (`:210`) y el módulo de la página de empresa.
- Alcance: logo, banner (si hay), descripción y redes según la privacidad de la
  empresa, y lista de ofertas.
- Aceptación: respeta la privacidad del panel; sin datos personales; HTML
  válido; capturas con y sin imagen.

**PR-16 · `feat(ssr): índice de anclas en Diseño y Legal`**

- Estado v0.93.0: parcial. Legal ya tenía índice lateral en v0.87.0. Diseño sigue sin índice propio.

- Archivos: `api/src/pages/design.ts`, `web/terminos.html`,
  `web/privacidad.html`, `api/src/pages/css/` (legal).
- Alcance: índice fijo a la izquierda en escritorio, en móvil lista colapsable
  arriba; el texto legal no cambia.
- Aceptación: el texto legal es byte a byte el mismo; teclado y anclas
  funcionan; 1440 y 390.

### Orden y conflictos

PR-13 primero (P0). PR-1 y PR-2 en paralelo (archivos nuevos). Después, en
paralelo por conjuntos de archivos disjuntos: PR-3, PR-4, PR-5, PR-6, PR-7a,
PR-8, PR-9, PR-10, PR-11, PR-12, PR-14, PR-15, PR-16. PR-5b y PR-7b esperan a su
dependencia. Los locales son el único archivo compartido: cada PR agrega sus
claves junto a las de su grupo y se rebasa tras cada merge.

## Pendientes de verificar (no vistos en esta pasada)

- Servicios con sesión (formulario de alta y modal), Seguimiento y
  Postulaciones con datos, test de autoconocimiento empezado y su resultado,
  `/servicios/:slug`.
- Tema oscuro de panel y admin tras #230.
- Si el campo invisible del diálogo de cuenta (T8) es regresión de #230.
- Decisión del dueño: si las pestañas de Mercado (fila 5 del resumen) cuentan
  como «secciones» o pasan a menú izquierdo, y qué hacer con «Guardar como mi
  versión» (fila 13 del inventario).
