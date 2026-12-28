# Revisión legal: términos y privacidad

Qué dicen `web/terminos.html` y `web/privacidad.html` y dónde se verifica cada
afirmación. Las dos páginas son html estático, sin React y sin diccionario
(ver [Deuda conocida](#deuda-conocida)). Cookies no es una página aparte: es el
punto 7 de la privacidad.

- [Cómo se mantiene](#cómo-se-mantiene)
- [Afirmaciones de la privacidad](#afirmaciones-de-la-privacidad)
- [Afirmaciones de los términos](#afirmaciones-de-los-términos)
- [Lo que se corrigió](#lo-que-se-corrigió)
- [Lo que depende de otros cambios](#lo-que-depende-de-otros-cambios)
- [Sin respaldo en el código](#sin-respaldo-en-el-código)
- [Deuda conocida](#deuda-conocida)

## Cómo se mantiene

- Una afirmación que no se puede señalar en el código no va. Si el código cambia
  y la página no, la página miente: el PR que toca lo que se guarda, lo que sale
  del navegador, las cookies o los terceros toca también la página y su fecha
  ("Última actualización" arriba de cada una).
- Los números de punto (`punto 5`, `punto 6`) se citan desde afuera:
  `deploy/nginx.conf` y `deploy/README.md` dicen "punto 6 de
  `web/privacidad.html`". No renumerar sin cambiar esas citas.
- Decisiones que cambian obligaciones (plazos de conservación, base legal, edad
  mínima, transferencias fuera de Uruguay) no se toman en el texto: se dejan como
  pregunta y el texto describe lo que el código hace hoy.

## Afirmaciones de la privacidad

Estado: **ok** (verificado en este repo), **host** (depende de la configuración
del servidor, que vive fuera del repo) o **PR** (depende de un cambio que todavía
no está en `develop`).

| Punto | Afirmación                                                                                                                                                             | Respaldo                                                                                                                                          | Estado     |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 2     | El navegador guarda en `jobit.prefs.v1`, `jobit.followup.v1` y `jobit.selftest.v1`                                                                                     | `hooks/useJobPrefs.ts` (`STORAGE_KEY`), `lib/followup.ts`, `lib/selfTest.ts`                                                                      | ok         |
| 2     | El CV (nombre, foto, lugar, idiomas, puesto, links, referencias, discapacidad) es local                                                                                | `lib/resume.ts` (`Resume`); `lib/sync.ts` (`SyncedState`) no lo incluye; `lib/stats.ts` tampoco                                                   | ok         |
| 2     | Notas y entrevistas no viajan con la cuenta ni con el QR                                                                                                               | `lib/followup.ts` (cabecera); `SyncedState` no las nombra                                                                                         | ok         |
| 2     | Las respuestas del test no tienen camino a la API                                                                                                                      | `docs/autoconocimiento.md`; `lib/selfTest.ts`; el único evento es `test_done`                                                                     | ok         |
| 2     | La copia local de una postulación va cifrada con una frase propia en `jobit.postulaciones.local.v1`; la frase no se guarda                                             | `lib/postulaciones.ts` (`saveLocalCopy`, `loadLocalCopy`), `components/job/ApplyQuestions.tsx`                                                    | ok         |
| 2     | "Borrar todos mis datos" borra prefs, notas, test y sueldo; deja `jobit.byok.v1`, la copia local de una postulación y los borradores                                   | `useJobPrefs.eraseEverything`, `useFollowUp.erase`, `App.tsx`                                                                                     | ok         |
| 2     | También guarda `jobit.salary.v1`, `jobit.byok.v1`, `jobit:draft:*` y, en la sesión, la bienvenida y el calendario                                                      | `lib/byok.ts`, `lib/useDraft.ts` (sin contraseñas ni códigos), `lib/salary/`                                                                      | ok         |
| 2     | El aviso de Anthropic para Ether se recuerda solo como booleano local en `jobit.ether.consent.v1`, que "Borrar todos mis datos" también limpia                         | `lib/ether.ts` (`ETHER_CONSENT_KEY`), `hooks/useJobPrefs.ts` (`eraseEverything`)                                                                  | ok         |
| 2     | "Descargar mis datos (JSON)" se arma en el navegador                                                                                                                   | `lib/resume.ts` (`buildExport`), `ResumeSections.tsx`                                                                                             | ok         |
| 2, 5  | La clave del vínculo por QR vive en `jobit.link.v1`                                                                                                                    | `docs/sync-dispositivos.md`, decisión 7                                                                                                           | PR #153    |
| 2, 5  | La clave de una fuente por API vive en el navegador y no entra en la sincronización                                                                                    | `docs/integraciones.md` ("Qué queda en el navegador"), `hooks/useJobPrefs.ts`                                                                     | PR #141    |
| 3     | Cuenta de persona: handle, nombre visible, hash argon2id, email cifrado opcional, TOTP cifrado                                                                         | `api/src/db.ts` (`users`), `password.ts`, `crypto.ts`                                                                                             | ok         |
| 3     | El email de una cuenta solo se usa para mandar el código de confirmación; no recupera la cuenta                                                                        | `users.startEmailChange`, `resendEmailCode`; `account.ts` `/auth/recover` solo acepta código de respaldo                                          | ok         |
| 3     | Un correo nuevo queda pendiente y cifrado hasta confirmarlo con un código (sha256, 15 min, 5 intentos)                                                                 | `users.ts` (`confirmEmail`), `db.ts` (`email_pending_enc`, `email_code_*`)                                                                        | ok         |
| 3     | Sesión: sha256 del token, creada, última vez, vence; 30 días con renovación; se borra al vencer                                                                        | `users.ts` (`createSession`, `sessionUser`, `destroySession`), `db.ts` (`user_sessions`)                                                          | ok         |
| 3     | No se guarda IP, user agent ni historial de inicios; la sesión lleva navegador, sistema, país y nombre a mano                                                          | `device.ts` (`describeClient`), `db.ts` (`user_sessions`), ADR "Lista de dispositivos" en `Architecture.md`                                       | ok         |
| 3     | Servicios públicos solo tras moderación; de un texto rechazado queda hash y firma                                                                                      | `db.ts` (`moderation_prints`), `moderation.ts`                                                                                                    | ok         |
| 3     | Reseña: autor, nota, comentario, día; una denuncia no guarda quién denunció                                                                                            | `db.ts` (`service_reviews`, `service_reports`, `review_reports`)                                                                                  | ok         |
| 3     | El sync de cuenta va cifrado con la clave del servidor, que puede descifrarlo                                                                                          | `sync.ts` (`encrypt`/`decrypt`), `crypto.ts` (`JOBIT_SECRET_KEY_FILE`)                                                                            | ok         |
| 3     | El sync de cuenta lleva perfil, preferencias, guardadas, descartadas, postulaciones, fuentes, empresas; no el CV                                                       | `lib/sync.ts` (`SyncedState`)                                                                                                                     | ok         |
| 3     | Una URL de fuente propia con clave adentro viaja con el sync                                                                                                           | `SyncedState.feeds` (`CustomFeed.url`)                                                                                                            | ok         |
| 3     | Borrar la cuenta borra usuario, sesiones, códigos, sync y servicios; la reseña pierde autor                                                                            | `account.ts` (`DELETE /me` → `users.remove`), `db.ts` (`ON DELETE CASCADE`/`SET NULL`, `foreign_keys = ON`)                                       | ok         |
| 3     | El alta de persona y de empresa exige aceptar los Términos y la Política; se guarda la versión y el día                                                                | `legal.ts` (`TERMS_VERSION`), `account.ts` y `empresas.ts` (`/auth/register`), `db.ts` (`terms_version`, `terms_accepted_on`), `TermsConsent.tsx` | ok         |
| 3, 10 | "Descargar los datos de mi cuenta" trae lo que el servidor guarda de una cuenta de persona, sin hashes ni secretos                                                     | `account-export.ts`, `account.ts` (`POST /me/export`); `account-export.test.ts` recorre las tablas atadas a `users`                               | ok         |
| 3     | Cuenta de empresa: datos, correos verificados, miembros, 2FA obligatorio, sesiones                                                                                     | `db.ts` (`companies`, `company_*`), `docs/company-panel.md`                                                                                       | ok         |
| 3     | Teléfono, correo, sitio y miembros tienen interruptor de visibilidad por empresa                                                                                       | `companies.ts` (`Privacy`, todo `true` por defecto), `empresas/settings/Privacy.tsx`                                                              | ok         |
| 3     | Alertas por correo a la empresa, prendidas por defecto, a correos verificados                                                                                          | `db-metrics.ts` (`company_alert_settings`), `alerts.ts`, `docs/metricas-empresa.md`                                                               | ok         |
| 3     | Una empresa puede desactivar su cuenta pero no borrarla; la borra el admin                                                                                             | `empresas.ts` (`/me/deactivate`; no hay `DELETE` de cuenta), `admin.ts` (`DELETE /companies/:id`)                                                 | ok         |
| 3     | Postulaciones con preguntas: respuestas y mensaje cifrados con la clave del servidor; en el sitio los leen la empresa y su dueño                                       | `api/src/applications.ts`, `crypto.ts`, `api/src/postulaciones.ts`                                                                                | ok         |
| 3     | Los requisitos solo marcan (`unmet`); descarta una persona de la empresa. Descarte y retiro borran y avisan sin texto                                                  | `api/src/offer-questions.ts`, `api/src/postulaciones.ts`                                                                                          | ok         |
| 3     | Conversación cifrada por postulación; conservarla más allá de la purga pide acuerdo de las dos partes; cualquiera la corta y borra; reportar guarda solo motivo y hash | `api/src/conversation.ts`, `api/src/postulaciones.ts`                                                                                             | ok         |
| 4     | El CV se lee en el navegador (hasta 8 MB); propone catálogos, idiomas y links                                                                                          | `CvImport.tsx` (`MAX_FILE_BYTES`), `lib/cv.ts` (`CvReading`)                                                                                      | ok         |
| 5     | Cada envío consulta `allows()`; el modo ZDR gana sobre los interruptores                                                                                               | `lib/privacy.ts`, `docs/privacidad.md`                                                                                                            | ok         |
| 5     | Resumen diario y eventos: contenido, recorte, día sin hora                                                                                                             | `api/src/stats.ts`, `api/src/events.ts`                                                                                                           | ok         |
| 5     | Los eventos salen al dejar la pestaña o al juntar veinte; lo juntado se descarta al apagar                                                                             | `lib/track.ts` (`MAX_QUEUE`, `setTracking`)                                                                                                       | ok         |
| 5     | "Ver exactamente qué se envía" muestra el resumen y la cola                                                                                                            | `ProfileBlocks.tsx` (`anonymousStats`, `pendingEvents`)                                                                                           | ok         |
| 5     | `test_done` lleva minutos de 1 a 60 y nunca respuestas                                                                                                                 | `events.ts` (`testMinutesOf`, `normalise`)                                                                                                        | ok         |
| 5     | El ranking envía preferencias, sueldo, sin experiencia, nivel educativo y años                                                                                         | `lib/api.ts` (`buildQuery`), `index.ts` (`readRanking`)                                                                                           | ok         |
| 5     | El texto del buscador viaja en la query y no se registra ni se guarda                                                                                                  | `deploy/nginx.conf` (`$uri` sin query); no hay tabla ni archivo de búsquedas                                                                      | ok         |
| 5     | Ether (plan premium): el mensaje va a Anthropic solo tras aceptar el aviso; ni mensaje ni respuesta se guardan; el cupo diario es un contador en memoria por cuenta    | `api/src/ether.ts`, `web/src/components/command/EtherChat.tsx`, `docs/ether.md`                                                                   | ok         |
| 5, 8  | Asistente de una oferta: la pregunta va a Anthropic tras aceptar; no se guarda; respuesta en memoria hasta 24 h                                                        | `api/src/ai/faq.ts`, `api/src/ai/cache.ts`, `components/job/OfferFaq.tsx`                                                                         | ok         |
| 5, 8  | IA de empresas: redacción a Anthropic, voz del video a ElevenLabs; claves propias cifradas                                                                             | `api/src/ai/`, `db.ts` (`company_ai`), `docs/ia-empresas.md`                                                                                      | ok         |
| 5     | Feedback: comentario, contacto, página, elemento, últimas acciones, captura y cuenta si hay sesión; sin IP                                                             | `api/src/feedback.ts`, `lib/feedback.ts`                                                                                                          | ok         |
| 5     | Calendario: OAuth directo del navegador, token solo en la sesión; interruptor `calendar`                                                                               | `lib/privacy.ts`, `docs/privacidad.md`                                                                                                            | ok         |
| 5     | JSearch: directo del navegador a RapidAPI con la clave de la persona                                                                                                   | `lib/sources/jsearch.ts`                                                                                                                          | ok         |
| 5     | Treg con clave compartida: cupo por cuenta y por día, sin hora ni consulta                                                                                             | `api/src/treg-quota.ts`, `db.ts` (`treg_usage`)                                                                                                   | ok         |
| 5     | El vector de la consulta se recuerda una hora, por hash del texto, sin nada por persona                                                                                | `search.ts` (`queryVectorOf`, `QUERY_VECTOR_TTL`), `cache.ts`                                                                                     | ok         |
| 5     | Las fuentes propias las pide el navegador directo, con `allows(…, 'feeds')`                                                                                            | `lib/feed.ts` (`fetchFeed`)                                                                                                                       | ok         |
| 5     | Vínculo por QR: bloque cifrado en el navegador, código de 5 min y un uso, sin IP ni cuenta                                                                             | `docs/sync-dispositivos.md`, `api/src/link.ts`, `api/src/sync.ts`, `web/src/lib/deviceSync.ts`                                                    | PR #153    |
| 5     | Un vínculo sin uso se borra a los 90 días, al crearse otro vínculo                                                                                                     | `api/src/sync.ts` (`STALE_LINK_DAYS`, `pushLinked`)                                                                                               | PR #153    |
| 5     | Fuentes por API: reenvío que no guarda ni registra, búsqueda fija, tope de costo del servidor                                                                          | `api/src/fuentes.ts`, `docs/integraciones.md`                                                                                                     | PR #141    |
| 5     | Leer sitios enlazados: opt-in por link, GitHub directo, web por el servidor, no se guarda                                                                              | `api/src/link-reader.ts`, `api/src/ssrf.ts`, `docs/perfil-desde-sitios.md`                                                                        | PR #152    |
| 6     | Registro: fecha, método y ruta sin query, código, tamaño, referer; IP truncada; sin user agent                                                                         | `deploy/nginx.conf` (`jobit_anon`)                                                                                                                | ok         |
| 6, 11 | Rotación diaria, dos semanas                                                                                                                                           | `/etc/logrotate.d/nginx` del host (`daily`, `rotate 14`), visto el 26/12/2026; ver `deploy/README.md`                                             | host       |
| 6     | El límite por IP vive en memoria                                                                                                                                       | `api/src/limit.ts`                                                                                                                                | ok         |
| 6, 8  | Cloudflare está delante como proxy                                                                                                                                     | comentarios de `deploy/nginx.conf` y `deploy/README.md`                                                                                           | host       |
| 7     | Cookies: `jobit_session`, `jobit_company`, `jobit_admin`, `jobit_2fa`, `jobit_company_2fa` con sus atributos                                                           | `api/src/account.ts`, `empresas.ts`, `admin.ts`, `session.ts`, `auth.ts`                                                                          | ok         |
| 7     | `Secure` en producción                                                                                                                                                 | `ADMIN_INSECURE_COOKIES` en `session.ts`, `empresas.ts`, `account.ts`                                                                             | ok         |
| 8     | El correo sale por Resend                                                                                                                                              | `api/src/mail.ts` y el `.env` del servidor (solo está `RESEND_API_KEY`), visto el 26/12/2026. Cambiar de proveedor cambia este punto y el 16      | host       |
| 8     | `Referrer-Policy: no-referrer`                                                                                                                                         | `index.ts` (`onAfterHandle`); para el html, el snippet del host (`deploy/nginx.conf`)                                                             | ok / host  |
| 8     | El mapa pide mosaicos a CARTO al tocar "Ver en el mapa" o al abrir Mapa en Ofertas (aviso visible; estilos propios por `VITE_MAP_STYLE_*`)                             | `components/map/Map.tsx`, `components/map/SearchMap.tsx`, `islands/job-map.tsx`                                                                   | ok         |
| 8     | Enlaces a Google Maps y a Uber                                                                                                                                         | `api/src/place.ts` (`directionsUrl`, `uberUrl`)                                                                                                   | ok         |
| 8     | Ubicación de ofertas: Google Places o Serper, desde el proceso de scraping                                                                                             | `worker/src/geo.ts`                                                                                                                               | ok         |
| 8     | Compartir usa el menú del sistema o WhatsApp                                                                                                                           | `lib/share.ts`                                                                                                                                    | ok         |
| 8     | Apoyo voluntario: enlace sin registro                                                                                                                                  | `api/src/support.ts`                                                                                                                              | ok         |
| 8     | El MCP solo lee                                                                                                                                                        | `mcp/README.md`                                                                                                                                   | ok         |
| 8     | Moderación en el servidor propio                                                                                                                                       | `api/src/moderation.ts`                                                                                                                           | ok         |
| 5, 13 | El vector de la búsqueda lo calcula Cloudflare Workers AI o un modelo propio                                                                                           | `api/src/embeddings.ts` (depende de `EMBEDDER_URL`, en el `.env` del servidor)                                                                    | host       |
| 8     | Anthropic procesa el mensaje puntual de Ether después de aceptar el aviso                                                                                              | `api/src/ether.ts`, `web/src/components/command/EtherChat.tsx`                                                                                    | ok         |
| 9     | Nada pide edad, documento ni fecha de nacimiento                                                                                                                       | búsqueda en `web/src` sin campos de ese tipo                                                                                                      | ok         |
| 11    | Las filas anónimas y los contadores por día se borran a los 395 días                                                                                                   | `api/src/retention.ts` (`RETENTION_DAYS`), al arrancar la API y cada 24 h                                                                         | ok         |
| 11    | El feedback y las huellas de moderación no tienen borrado automático                                                                                                   | `api/src/feedback.ts`, `db.ts` (`moderation_prints`)                                                                                              | ok         |
| 11    | El borrado de postulaciones vencidas corre todos los días                                                                                                              | `jobit-purge.timer`, activo en el servidor desde el 26/12/2026                                                                                    | host       |
| 14    | El calendario conectado solo crea el evento de la entrevista; el permiso pedido es más amplio                                                                          | `web/src/lib/calendarConnect.ts` (`scope` y los dos únicos pedidos, de creación)                                                                  | ok         |
| 14    | No se venden datos ni se usan para publicidad ni para entrenar modelos                                                                                                 | Compromiso, no código: `docs/roadmap.md` y `es.ts` ya lo decían                                                                                   | compromiso |
| 15    | La empresa ve handle, nombre visible, respuestas, mensaje y conversación, y nada más                                                                                   | `api/src/applications.ts` (`OfferApplication`), `api/src/conversation.ts`                                                                         | ok         |
| 15    | Reportar un mensaje no dice quién es quién                                                                                                                             | `api/src/conversation.ts` (`report`)                                                                                                              | ok         |
| 15    | Suspender una empresa le corta el panel y saca sus ofertas                                                                                                             | `api/src/empresas.ts`, `api/src/offers.ts`                                                                                                        | ok         |
| 16    | Transferencia a WeFaber SAS y cambio de proveedor de correo                                                                                                            | Decisión de Faku del 26/12/2026 (#408). Son planes: al cumplirse, pasan a los puntos 1 y 8                                                        | plan       |
| 12    | argon2id, sha256 de tokens, AES-256-GCM, 2FA obligatorio en empresas                                                                                                   | `password.ts`, `db.ts`, `crypto.ts`, `docs/company-panel.md`                                                                                      | ok         |
| 12    | HSTS y CSP                                                                                                                                                             | comentario de `deploy/nginx.conf`; el snippet vive en el host                                                                                     | host       |
| 12    | Aviso a la URCDP y a las personas si hay una brecha                                                                                                                    | `docs/brechas.md` (decreto 64/020)                                                                                                                | ok         |

## Afirmaciones de los términos

| Punto | Afirmación                                                                                                                                                                             | Respaldo                                                                                                                | Estado        |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------- |
| 2     | Hoy no se cobra; "Destacado" va marcado y lo otorga el admin a mano                                                                                                                    | `boosts.ts`, `payments.ts` (ningún proveedor registrado), `lib/services.ts` (`FEATURED_LABEL`)                          | ok            |
| 2     | El apoyo voluntario no da ventaja                                                                                                                                                      | `support.ts` (cabecera y su test)                                                                                       | ok            |
| 2     | El sueldo líquido es una estimación con valores del año indicado, sin aguinaldo ni extras                                                                                              | `docs/sueldo.md`, `lib/salary/params-2026.ts`                                                                           | PR #143       |
| 2     | El test no es un psicotécnico ni un diagnóstico; ninguna empresa lo ve                                                                                                                 | `docs/autoconocimiento.md`                                                                                              | ok            |
| 3     | Servicios piden cuenta de persona; ofertas, cuenta de empresa aprobada                                                                                                                 | `docs/company-panel.md` (nace pendiente), `publish.ts`                                                                  | ok            |
| 5     | Lo local salvo sync de cuenta o QR; sin recuperación si se pierden todos los dispositivos                                                                                              | `docs/sync-dispositivos.md` ("Lo que no hace")                                                                          | PR #153       |
| 6     | No usar los reenvíos contra direcciones internas ni probar códigos ajenos                                                                                                              | `api/src/ssrf.ts`, `api/src/link-reader.ts`, `api/src/link.ts`                                                          | PR #152, #153 |
| 7     | Una fuente propia no se guarda salvo que viaje con el sync de cuenta                                                                                                                   | `SyncedState.feeds`                                                                                                     | ok            |
| 7     | Fuente por API: clave y costo son de la persona y del proveedor; "De tus fuentes"                                                                                                      | `docs/integraciones.md`                                                                                                 | PR #141       |
| 8     | `?embed_service=<slug>`                                                                                                                                                                | `main.tsx`                                                                                                              | ok            |
| 9     | Cuenta de empresa pendiente, 2FA obligatorio, dominio verificado por DNS                                                                                                               | `docs/company-panel.md`, `Architecture.md`                                                                              | ok            |
| 9     | Filtro automático que solo rechaza lo inequívoco; una reseña por persona y servicio                                                                                                    | `moderation.ts` (cabecera), `db.ts` (`UNIQUE (service_id, author_user_id)`)                                             | ok            |
| 9     | La empresa puede cargar preguntas y requisitos descartables, filtrar por respuesta y descartar en bloque; la persona acepta al enviar el cifrado y el borrado a los 30 días del cierre | `api/src/offer-questions.ts`, `api/src/applications.ts`, `web/src/empresas/OfferQuestions.tsx`, `OfferApplications.tsx` | ok            |
| 9     | Qué puede hacer una empresa con los datos de quien se postula y qué pasa si no cumple                                                                                                  | Reglas de uso (#409), no código. JobIt puede suspender la cuenta (`companies.status`)                                   | compromiso    |
| 10    | La marca la publica Facundo Presa con el nombre WeFaber                                                                                                                                | Decisión de Faku del 26/12/2026 (#408); `NOTICE` sigue diciendo "Faber"                                                 | pregunta      |

## Lo que se corrigió

Cosas que el texto anterior prometía y el código no sostiene:

- **"No tienen copia en ningún servidor"** (términos 5, privacidad 2): hay dos
  opciones que sí guardan un bloque cifrado, el sync de cuenta y el vínculo por
  QR. "Borrar todos mis datos" borra el navegador, no la cuenta.
- **"Lo único que sale son números anónimos"** (privacidad, resumen): también
  salen el ranking por perfil, la sincronización y los reenvíos de fuentes y
  sitios, y el texto del buscador viaja para buscar.
- **"No hay proveedores procesando datos" y "un único servidor"**: Cloudflare
  está delante, el correo sale por el proveedor de correo (Cloudflare Email
  Service o Resend), el mapa pide mosaicos a CARTO y la ubicación de ofertas
  pasa por Google Places o Serper.
- **"Hay dos cookies"**: hay cinco (la de empresa y los dos desafíos de segundo
  paso no figuraban).
- **"El email solo sirve para recuperar la cuenta"**: hoy no se usa para nada
  (la recuperación es con códigos de respaldo). La UI de la cuenta
  (`AccountDialog.tsx`, `AccountSection.tsx`) todavía dice lo contrario.
- **"No se guarda la hora de tus acciones"** en la sesión: se guardan cuándo se
  abrió, la última vez que se usó y cuándo vence, hasta que se cierra o vence.
- **"La sesión dura 30 días desde que entrás"**: se renueva con el uso.
- **"Borrar la cuenta … ni copia de respaldo"**: `docs/database.md` documenta
  cómo respaldar la base; el texto ya no promete que no hay copias.
- **"jobit.sections.v1"**: esa clave no existe en el código; se sacó.
- **"Del CV solo queda lo que coincide con los catálogos"**: también propone
  idiomas y links (`CvReading`).
- **"Ni scripts ni fuentes tipográficas cargadas desde afuera"**: no se verificó
  y el mapa carga mosaicos de CARTO; se sacó la frase.
- **"Faber"** pasa a **WeFaber**; las fechas pasan al 4 de diciembre de 2026.
- **La privacidad vivía en "Perfil"**; hoy es Configuración → Privacidad.
- **"No mandamos nada a terceros":** la página ya no lo promete en absoluto:
  Ether (cuentas premium) manda el mensaje a Anthropic solo después de que la
  persona acepta el aviso; ni el mensaje ni la respuesta se guardan. La fecha de
  `web/privacidad.html` pasó al 20 de diciembre de 2026.
- **Faltaban**: las cuentas de empresa, el ranking, el modo ZDR, el test
  terminado como evento, el reenvío de fuentes por API, la lectura de sitios, el
  vínculo por QR, Cloudflare, Resend, CARTO, Google/Uber y la sección Servicios
  en los términos.

### 26 de diciembre de 2026

- **"JobIt lo opera WeFaber"** (privacidad 1): WeFaber es la marca. El texto
  dice que responde la persona que creó y administra JobIt.
- **"Las filas anónimas no tienen un plazo de borrado"**: se borran a los 395
  días.
- **"Borrar todos mis datos" borra todo**: deja las claves propias de IA, la
  copia local de una postulación y los borradores de empresa.
- **"A las cuentas de persona hoy no se les escribe"**: se manda el código que
  confirma el email.
- **"La empresa y vos pueden leerlos, y nadie más"**: la clave es del servidor.
- **"El único envío a un proveedor externo es Ether"**: también van el asistente
  de una oferta, las herramientas de empresa y, según el servidor, el texto del
  buscador a Cloudflare Workers AI.
- **"Sin clave no sale ninguna consulta"** a Treg: hay una clave compartida.
- **Faltaban**: feedback, calendario, JSearch, la vista Mapa de la lista, los
  datos fuera de Uruguay, cómo ejercer los derechos y qué pasa ante una brecha.

Segunda pasada del mismo día, con las decisiones de Faku (#408, #409):

- **El responsable tiene nombre** (privacidad 1, términos 1 y 10): Facundo
  Presa, hasta que WeFaber sea una SAS.
- **"JobIt no recibe postulaciones"** (términos, resumen y punto 2): las recibe
  cuando una empresa publica acá con preguntas.
- **"Cloudflare Email Service o Resend"**: hoy es Resend.
- **"Se rota cada semana, hasta cuatro"**: el servidor rota todos los días y
  guarda dos semanas.
- **Puntos nuevos en la privacidad**: 14 (para qué se usa cada dato), 15 (las
  empresas y tus datos) y 16 (lo planeado). Cambios y Contacto pasan a 17 y 18;
  nadie los citaba por número desde afuera.

## Lo que depende de otros cambios

Las páginas describen lo que el producto hace con #141, #143, #152 y #153
integrados. Con `develop` solo, esos párrafos describen funciones que todavía
no existen. El PR de esta revisión no debería entrar antes que ellos.

Las fuentes por API ya consultan `allows(…, 'feeds')` (`hooks/useApiSources.ts`):
el interruptor de fuentes y el modo ZDR las frenan.

## Sin respaldo en el código

No se escribió porque no hay cómo verificarlo desde este repo:

- El domicilio del responsable, que el artículo 13 de la ley 18.331 pide
  informar: falta que Faku diga cuál se publica. Hoy la página dice que se pide
  por correo. Tampoco está el número de inscripción de las bases ante la URCDP.
- Las reglas para empresas (términos 9) y el punto 15 de la privacidad no los
  revisó un abogado.
- Si los vectores salen de Cloudflare o del modelo propio: lo decide el `.env`
  del servidor.
- El consentimiento de las cuentas creadas antes de la casilla: quedan con
  `terms_version` vacío y no se les vuelve a preguntar.
- La edad mínima para tener cuenta.
- La retención de las copias de respaldo y la de los correos en el proveedor
  de correo (Resend).
- El país del servidor: la política dice Francia porque lo indicó Faku el
  26/12/2026; el repo no lo prueba. Si se muda, cambia ese párrafo.
- Si Cloudflare envía la IP real a nginx.

## Deuda conocida

Las páginas legales **solo están en español**. No pasan por el diccionario
(`useT`, ver [`i18n.md`](i18n.md)): se sirven estáticas desde `web/`, y
traducir tres documentos legales es una decisión que no se tomó. Mientras tanto,
la interfaz que las enlaza sí está en es, en y pt (`settings.privacy.policy`,
`settings.privacy.terms`).
