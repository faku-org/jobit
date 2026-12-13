# Publicar sin cuenta: ofertas, emprendimientos y servicios

Plan para publicar en JobIt desde un enlace, sin crear cuenta: el formulario
la pide al correo, un enlace de un solo uso confirma la dirección, y otro
enlace secreto —también por correo— permite editar, renovar o cerrar sin
entrar a ningún panel. El mismo mecanismo cubre los tres tipos que hoy no
tienen puerta: una oferta de trabajo, un emprendimiento y un servicio.

## Objetivo

El buscador ya funciona sin cuenta. Lo que no tiene entrada es la oferta del
otro lado: quien quiere publicar tiene que crear una cuenta de empresa
(contraseña y 2FA obligatorio) o una cuenta de persona (handle y contraseña),
y quien tiene un emprendimiento o un oficio no tiene dónde aparecer. La
oferta de esta pieza es bajar esa puerta a «un formulario y un correo», sin
bajar la revisión: nada se publica sin confirmar el correo, y todo abuso
conocido queda retenido (`held`) para una persona en `/admin`.

Fuera de alcance, por decisión cerrada del dueño:

- **Scrapear personas** que ofrecen servicios: son datos personales
  (Ley 18.331) y escribirles a correos cosechados es spam.
- **Escribir a direcciones personales scrapeadas** para invitar a publicar.
  Solo se escribe a quien cargó el formulario, o a correos públicos de
  negocio publicados por la propia organización en un directorio
  institucional (ver «Suministro») siempre con confirmación y baja.
- Una cuarta identidad: sin cuenta no hay cookie ni sesión. La prueba de
  propiedad es el enlace del correo, no una credencial nueva.

## Para un pitch

- **El problema:** quien busca su primer empleo en Uruguay usa JobIt sin
  cuenta, pero quien tiene un puesto para ofrecer —una empresa, un
  emprendimiento o un oficio— tiene que crear una cuenta con contraseña y
  2FA antes de publicar la primera oferta.
- **Lo que ya funciona:** el tablero ya carga del orden de 2.400 ofertas
  desde 5 portales uruguayos más las páginas propias de las empresas
  (`worker.md`); las empresas publican desde su panel con aprobación previa
  y métricas, y los servicios ya tienen ficha pública con precios,
  horarios y moderación — todo sin registrar a quien busca trabajo
  (Zero Data Policy).
- **Lo que agrega este plan:** publicar desde un enlace confirmando solo el
  correo —sin cuenta—, para ofertas, emprendimientos y servicios;
  gestión y renovación por enlace secreto, y reclamo de la ficha a una
  cuenta cuando hace falta. La oferta que hoy exige el alta pasa a ser un
  formulario de un minuto.
- **Suministro con reglas claras:** las fichas se pueblan con directorios
  institucionales (Uruguay XXI, incubadoras) y los sitios públicos de las
  empresas — nunca scrapeando personas ni escribiendo a correos personales
  (Ley 18.331). Cada ficha queda reclamable por su dueño.

## Qué existe hoy

| Pieza                   | Dónde vive                                                                                                                                   | Estado                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Página `/publicar`      | `api/src/pages/publish.ts` (`publishPageHtml`, en el pie de toda página SSR)                                                                 | Es una landing indexable: texto para empresas y un botón a `/empresas/entrar`. **No hay formulario**: dice «Solo promete lo que el panel hace hoy».                                                                                                                                                                                                                                                                       |
| Ofertas de empresas     | `api/src/empresas.ts` (`POST/PATCH/DELETE /api/empresas/offers`, cookie `jobit_company`), tabla `offers`                                     | Solo con cuenta de empresa aprobaba: `canPublish` exige `companies.status = 'approved'` para pasar a `published`; empresa nueva nace `pending` y aprueba el admin. Sin vencimiento automático: `closes_at` es un campo más.                                                                                                                                                                                               |
| Servicios               | `api/src/publish.ts` (guard: sin `jobit_session`, 401 en todo), `api/src/services.ts`, tabla `services` + `service_skills/prices/hours`      | Hoy **pide cuenta de persona**: `POST /api/services` crea en `draft`; publicar es pedir `pending` y la moderación decide. Máximo 10 por persona. Lectura pública en `api/src/catalog.ts`; ficha en la web con `ServiceModal` (solo muestra y reporta, no crea) y alta en `ServiceForm`/`MyServices` (`web/src/components/service/`). Páginas SSR `/servicios/<slug>` con JSON-LD `Service` en `api/src/pages/service.ts`. |
| Emprendimientos         | —                                                                                                                                            | **No existe código**: ni tabla, ni rutas, ni `kind`. Solo está diseñado en [`plan-implementacion.md`](plan-implementacion.md) (fase 4: tipos `established/in_formation/startup/venture`, responsable cifrado, límites de 3 ofertas) y sigue abierto quién publica un servicio.                                                                                                                                            |
| Moderación de servicios | `api/src/moderation.ts` + `api/src/queue.ts`, tablas `moderation_reviews`/`moderation_prints`                                                | Al mandar a publicar, `queue.submit` corre heurísticas, coherencia y duplicados (MinHash contra lo publicado y lo rechazado) y pone un puntaje. **Hoy nada se autopublica**: la decisión `queue` espera a una persona en `/admin` (`decide`: `approved → published`); solo se rechaza solo la copia casi exacta de algo ya rechazado con puntaje ≥ 85.                                                                    |
| Límites                 | `api/src/limit.ts` (`take` + `clientKey`)                                                                                                    | Ventana fija en memoria por clave; `clientKey` confía en `CF-Connecting-IP` primero (lo escribe Cloudflare), después el último `X-Forwarded-For` (el de nginx) y por último el socket. Se usa en login de admin, panel de empresa, FAQ/IA y el corte global de `index.ts`. **No hay límite por correo ni Turnstile en ningún lado.**                                                                                      |
| Correo                  | `api/src/mail.ts` (`sendMail`, Cloudflare Email o Resend) + `api/src/mail-layout.ts` (`renderMail`, `codeMail`, `linkMail`)                  | Ya mandan enlaces de un solo uso (recuperación y correos verificados de empresa, con `token_hash` + vencimiento en `company_emails`) y códigos. Sin proveedor configurado no se manda y el log va sin destinatario ni cuerpo.                                                                                                                                                                                             |
| Cifrado en reposo       | `api/src/crypto.ts` (`encrypt`/`decrypt` AES-256-GCM, `sign` HMAC)                                                                           | El correo de la cuenta de persona va cifrado (`users.email_enc`) y el resumen de uso va sin identificador y con día, nunca hora (Zero Data, [`../Architecture.md`](../Architecture.md)). Ojo: `companies.email` y `company_emails.email` hoy se guardan en claro — el correo sin cuenta **no** debe copiar ese patrón.                                                                                                    |
| Scrapers                | `worker/src/sources/` (Buscojobs, Empleo, Uruguay Concursa, sitio propio, Treg) y `worker/src/careers/` + `discovery/` (ATS, Firecrawl, Exa) | Solo ofertas a `worker/output/jobs.json`. No hay scraper de servicios ni de emprendimientos, y por lo decidido arriba no lo va a haber de personas.                                                                                                                                                                                                                                                                       |

Pendientes ya escritos sobre esto: el roadmap (§8) dice «publicar un
servicio pide cuenta; buscarlos no», y el plan (fases 4 y 5) deja abierto si
el servicio personal sigue saliendo de la cuenta de usuario o pasa al panel
del emprendimiento. Este documento propone resolverlo así: **sin cuenta
primero, con cuenta después** — la ficha nacida del enlace se reclama y pasa
al panel que ya existe.

## Qué se puede publicar y con qué mínimo

| Tipo                  | Campos mínimos (obligatorios)                                                                                                                                                                                             | Opcionales                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Oferta de trabajo** | Correo de contacto · nombre visible de la empresa u organización · título · descripción · departamento · categoría (vocabulario del tablero) · enlace de postulación **o** correo público de contacto visible en la ficha | Ciudad, modalidad, jornada, requisitos, sueldo mínimo/máximo, fecha de cierre (por defecto, 30 días) |
| **Emprendimiento**    | Correo · nombre · qué hace (una línea + descripción) · rubro · departamento o ciudad                                                                                                                                      | Sitio web, redes, teléfono público, tamaño, logo (fase 2)                                            |
| **Servicio**          | Correo · nombre visible (persona, equipo o negocio) · título · descripción · categoría · departamento/ciudad o «remoto»                                                                                                   | Precios (los mismos `service_prices` de hoy), habilidades, horarios, tiempo de respuesta             |

El correo **nunca** se muestra: es el canal de confirmación y de gestión. Lo
visible es lo que la ficha necesita para que alguien responda (enlace de
postulación, web o contacto público declarado en el formulario).

## El flujo

1. **Formulario** en `/publicar` (la landing pasa a ofrecerlo además del
   panel). Se valida contra los vocabularios que ya usa el saneo
   (`departments`, `categories`) y se manda a crear.
2. **Queda sin verificar.** Se guarda la publicación con estado
   `unverified`, el correo cifrado y un token de confirmación de un solo uso
   (solo su hash sha256, como las sesiones; vence a las 48 horas). Sale un
   correo con `linkMail`: «confirmá tu publicación». Sin confirmar, no se
   muestra en ningún lado y a los 7 días se borra entera.
3. **Al confirmar**, corre el mismo filtro que hoy revisa los servicios
   (`moderation.review`: heurísticas + coherencia + duplicados MinHash) y
   según el puntaje (ver «Anti-abuso») queda **publicada** o **retenida**
   (`held`, invisible) en la cola de `/admin`. El correo de confirmación
   dice cuál de las dos cosas pasó; si quedó retenida, que se está revisando.
4. **Publicada**, aparece donde corresponde: la oferta entra al tablero y a
   su página `/empleo/<id>`; el emprendimiento, a su ficha de empresa; el
   servicio, a `/servicios/<slug>`. Cada una con su JSON-LD (ver «SEO»).
5. **Gestión sin cuenta.** El correo de confirmación trae además un **enlace
   secreto de gestión** (token largo, solo hash guardado): editar campos,
   cerrar la publicación o, en una oferta, **renovarla** (otros 30 días
   desde el enlace). Cambiar el correo destino exige confirmar el nuevo.
6. **Reclamarla.** Desde el enlace de gestión, «Crear cuenta y reclamar»:
   hace el alta que ya existe (empresa con 2FA, o persona) sobre la misma
   ficha, invalida el enlace secreto y la publicación pasa a vivir en el
   panel con su aprobación normal. Nada se duplica.

## Reúso de lo que ya hay

- **Aprobación de empresa**: la empresa sin cuenta no pasa por
  `companies.status` del panel — nace de una confirmación y queda marcada
  como publicada desde el enlace. Al reclamarse, entra al circuito normal
  (`pending → approved` en `/admin`) y el candado `canPublish` vuelve a
  gobernarla. Lo que no cambia es la regla de lectura: lo que se ve es lo
  moderado, venga de donde venga.
- **Moderación**: el puntaje y las señales de `moderation.ts` ya existen y
  ya saben reconocer copias de lo rechazado (`moderation_prints`). La cola
  de `/admin` (`queue.pending`) ya muestra puntaje y motivos; la
  publicación sin cuenta entra a esa misma cola con su tipo.
- **Correo**: `linkMail` para confirmar y para gestionar; `sendMail` ya
  resuelve proveedor y el modo apagado sin filtrar tokens al journal.
- **Límites**: `take`/`clientKey` con dos claves nuevas (por IP y por
  correo, ver abajo). No se guarda la IP: la clave vive solo en el bucket
  en memoria, como hoy.
- **Cifrado**: `crypto.encrypt` para el correo (mismo criterio que
  `users.email_enc`) y `crypto.sign` (HMAC) para la huella de búsqueda por
  correo que usan los límites — la huella no se puede invertir al correo.

## Anti-abuso y moderación (fase 1)

Lo que la fase 1 necesita para operar con una sola persona revisando, sin
depender de nada que no exista hoy en el repo. En orden de aplicación:

1. **Límites de velocidad** con el bucket actual (`limit.ts`): por IP
   (`clientKey`, o sea `CF-Connecting-IP` detrás de Cloudflare) —p. ej.
   5 envíos por hora— y por correo (huella HMAC, nunca el correo en claro
   como clave) —p. ej. 2 publicaciones confirmadas por día—. Sin clave de
   cifrado configurada, el flujo responde 503 como el alta de empresas:
   falla cerrado.
2. **Lista de correos descartables**: dominios desechables conocidos
   rechazados en el servidor, en el mismo espíritu que los vocabularios.
   Una lista corta en código, revisable a mano; no un servicio externo.
3. **Turnstile (Cloudflare)** en el formulario, detrás de variable de
   entorno: con clave configurada se exige el widget; sin clave, mandan
   los límites de los puntos 1 y 2. Es la pieza que frena el formulario
   automatizado antes de que llegue a crear filas.
4. **Reglas automáticas de retención al confirmar**, reusando el filtro que
   hoy revisa los servicios (`moderation.review`: heurísticas, coherencia
   y duplicados MinHash contra lo publicado y lo rechazado). La regla marca,
   no bloquea en silencio, y siempre avisa por correo:

   | Señal (puntaje de `moderation.review`)                                 | Decisión                                                   |
   | ---------------------------------------------------------------------- | ---------------------------------------------------------- |
   | Sin señales                                                            | Publica al confirmar el correo                             |
   | Señales medias (enlaces, texto incoherente, parecido a algo publicado) | `held`: invisible, a la cola de `/admin`; aviso por correo |
   | Copia de algo rechazado con puntaje ≥ 85                               | Rechazada, como hoy en `queue.submit`                      |

   Ojo con la diferencia: hoy **nada se autopublica** — todo servicio espera
   decisión de una persona en `/admin`. Que el puntaje cero publique tras
   confirmar el correo es la decisión nueva de esta pieza (pregunta
   abierta 1); si el volumen lo exige, el modo conservador es mandar todo
   a `held` y no cambiar ninguna regla.

5. **Review en `/admin`**: la misma cola que ya muestra servicios
   pendientes, con puntaje y motivos por ítem (`queue.pending`), para
   aprobar, rechazar o suspender. La persona autora recibe aviso cuando su
   publicación queda retenida o rechazada.
6. **Lo que ya frena hoy**: saneo contra vocabularios, tope por dueño,
   duplicados por MinHash, denuncias con motivo de lista cerrada y sin
   autor guardado (`service_reports`), y la indistinción 404 entre «no
   existe» y «es de otra persona» en las rutas de gestión.

Un clasificador automático (IA) **no** entra en la fase 1: queda como opción
posterior, solo si el volumen de la cola supera lo que una persona puede
revisar. Si algún día se suma, su salida es una señal más para el puntaje de
arriba — nunca publica ni borra sola.

## Encaje con la Zero Data Policy

Publicar sin cuenta guarda **lo declarado para publicar**, nada más:

| Se guarda                                                                                            | Nunca se guarda                                                                                                               |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| La ficha tal como se publicó (lo que cualquiera puede leer)                                          | IP ni agente de usuario en disco (la IP solo es clave del bucket en memoria del límite)                                       |
| El correo de contacto, **cifrado en reposo** (`encrypt`), y su huella HMAC para límites y duplicados | Quién leyó, buscó o postuló desde el servidor: las vistas siguen siendo contadores por día (`offer_daily`), nunca por persona |
| Hash sha256 de los tokens (confirmación y gestión), con vencimiento                                  | La hora: las filas se estampan con el día, como el resto                                                                      |
| Puntaje y motivos de moderación, y el día de cada estado                                             | El correo en ninguna página pública, sitemap ni JSON-LD                                                                       |
| Contadores agregados por día de la ficha publicada                                                   | Nada de la publicación sin verificar pasado el plazo (ver abajo)                                                              |

**Retención y vencimiento.** Sin confirmar: se borra a los 7 días. Una
oferta publicada **vence a los 30 días** (`closes_at` por defecto
`hoy + 30`): deja el tablero y su URL responde 410 hasta que se renueve
desde el enlace de gestión, que la vuelve a publicar por otros 30. Al
cerrar o vencer definitivamente se borra el correo cifrado, la huella y el
token de gestión; queda solo la ficha archivada sin contacto, en el mismo
espíritu de la poda de uso de 395 días (`retention.ts`), que hoy no toca
ofertas ni servicios. Emprendimiento y servicio vencen igual, con su propio
plazo declarado en la ficha.

## Reclamar una publicación

La ficha sin cuenta es reclamable sin perder nada: el enlace de gestión
ofrece crear la cuenta (empresa o persona, con el alta y el 2FA que ya
existen) y asociarla a la misma empresa/servicio. El correo ya está
confirmado, así que el reclamo no pide verificaciones nuevas; al completarse
se invalida el enlace secreto. Una empresa reclamada pasa a `pending` en
`companies` hasta que `/admin` la apruebe, y desde ahí `canPublish` manda
como hoy. Reclamar es la conversión natural: quien publica sin cuenta y le
va bien, termina en el panel — y quien nunca reclama, igual publicó.

## Suministro: de dónde sale la oferta

Publicar sin cuenta baja la fricción, pero no llena el tablero solo. El
plan de carga, en orden de legitimidad:

1. **Alianzas e institucional**: el directorio de startups de Uruguay XXI y
   las incubadoras (Ingenio, Sinergia, programas de ANII) ya tienen listados
   públicos de emprendimientos. Se les propone cargar o importar sus
   fichas: el emprendimiento aparece y **confirma su correo** para quedar
   publicado (correo institucional publicado por la propia organización) o
   reclama la ficha después. Sin confirmación, la ficha importada queda
   como borrador no público.
2. **Empresas desde el scraper**: el worker ya descubre páginas de empleo
   de empresas (`worker/src/careers/`, `discovery/`). De ahí salen perfiles
   de empresa reclamables (nombre, sitio, rubro) **sin datos de contacto
   personales**: nadie recibe un correo por existir en el scrape; la ficha
   muestra solo lo público de su propio sitio y se reclama desde el enlace
   que la empresa ve en su perfil.
3. **Personas y oficios: solo carga propia.** Servicios de personas se
   publican únicamente desde el formulario sin cuenta (o con cuenta, como
   hoy). Nada de scraping de perfiles personales ni de listados de oficios
   con correo: es el lado de la Ley 18.331 que no se cruza.

## SEO

- `/publicar` sigue siendo la puerta indexable: conserva canonical y el
  texto buscable, y suma el formulario (o el enlace a él) sin perder lo que
  ya rankea.
- Oferta: la misma página `/empleo/<id>` con su `JobPosting` actual
  (`api/src/pages/job.ts`, `hiringOrganization` como `Organization`); la
  empresa sin cuenta es esa organización, con el nombre visible y nada más.
- Emprendimiento: ficha `/empresas/<slug>` con `Organization` y, si declara
  sede y rubro comerciales, `LocalBusiness`; el perfil ya existe para
  empresas del panel y se reusa tal cual.
- Servicio: `/servicios/<slug>` con el `Service` + `ProfilePage` que ya
  emite `api/src/pages/service.ts`.
- Sin verificar, retenida (`held`) o vencida: fuera del sitemap y con
  respuesta `404`/`410` como el resto de lo no publicado; solo lo publicado
  y confirmado entra al sitemap.

## Fases

### Fase 1 — Ofertas sin cuenta

- **Entrega**: formulario en `/publicar`, confirmación por correo, decisión
  automática (publica / `held` / rechaza), oferta en el tablero y en
  `/empleo/<id>`, enlace de gestión (editar, cerrar, renovar a 30 días) y
  cola en `/admin` con puntaje y motivos. Límites por IP y por correo,
  lista de descartables y Turnstile detrás de variable de entorno.
- **Toca**: `api/src/pages/publish.ts` (copy + formulario), un módulo nuevo
  de rutas sin cuenta (espejo de `publish.ts` pero sin sesión), `offers.ts`
  (lectura: la oferta sin cuenta entra a `publishedJobs`), `queue.ts`/
  `moderation.ts` (decisión al confirmar), `mail-layout.ts` (dos correos
  nuevos), `admin.ts` (ítem en la cola), web (vista de alta y textos por el
  diccionario, `useT`).
- **Migración**: tabla nueva `guest_posts` (tipo, estado, correo cifrado,
  huella HMAC, hashes de tokens y vencimientos, día de creación/vencimiento,
  refs a la empresa y la oferta creadas al publicar) y mínima aditiva en
  `offers`/`companies` si hace falta marcar origen. Nada de tocar
  migraciones aplicadas.
- **Tests**: flujo completo sin cuenta (crear sin confirmar no publica;
  confirmar publica o retiene según puntaje; token de un solo uso y vencido
  no sirve; gestionar con el enlace ajeno responde lo mismo que inexistente;
  límites por IP y por correo cortan; correo descartable rechazado; al
  vencer deja de listarse y la renovación desde el enlace la revive).

### Fase 2 — Emprendimientos sin cuenta

- **Entrega**: tipo «emprendimiento» en el formulario; al confirmar, ficha
  pública de empresa reclamable (`/empresas/<slug>`, `Organization`/
  `LocalBusiness`), con el `kind` de emprendimiento del plan (fase 4) solo
  para las nacidas sin cuenta. Importación institucional (Uruguay XXI,
  incubadoras) como borradores que confirman correo o se reclaman.
- **Toca**: `companies.ts`/`db.ts` (columna aditiva `kind`), la página de
  empresa SSR, `guest_posts` (mismo flujo, otro tipo), un importador en el
  worker para los directorios institucionales (solo datos públicos de la
  organización).
- **Migración**: columna aditiva `companies.kind` (`established` por
  defecto para las del panel; `venture` para las sin cuenta). Sin tabla
  nueva.
- **Tests**: alta y confirmación de emprendimiento, ficha pública con
  JSON-LD, importado sin confirmar no es público, reclamo con cuenta
  invalida el enlace de gestión.

### Fase 3 — Servicios sin cuenta

- **Entrega**: tipo «servicio» en el formulario con los campos de hoy
  (precios, horarios, habilidades); ficha en `/servicios/<slug>` con el
  `Service` actual; quién está atrás como texto declarado (persona, equipo
  o negocio) sin cuenta de usuario.
- **Toca**: `services.ts` (hoy `user_id` es obligatorio: la migración es la
  decisión de la fase), `publish.ts` (la misma maquinaria sin sesión),
  `web/src/components/service/` (alta sin cuenta reutilizando `ServiceForm`).
- **Migración**: a definir en la fase — `services.user_id` nullable con
  columna de nombre visible del dueño sin cuenta, o la ficha sin cuenta
  vive en `guest_posts` hasta reclamarse. Es la única fase que puede pedir
  reconstruir una tabla; se decide con el diseño de la época.
- **Tests**: alta sin cuenta sobre el saneo actual, moderación previa igual
  que con cuenta, ficha pública sin correo, reclamo a cuenta de persona.

Cada fase es un PR contra `develop` con su entrada de changelog y los docs
actualizados (`api.md`, `database.md`, `privacidad.md`, `legal.md`) en el
mismo cambio, como el resto del repo.

## Preguntas abiertas

Las que bloquean la fase 1; el resto se decide en su fase:

1. ¿Publica automático al confirmar si el puntaje es cero, o todo entra a
   revisión de una persona en `/admin` como hoy los servicios? (Publicar
   automático es lo nuevo: hoy `queue.ts` no autopublica nada.)
2. ¿El contacto de la oferta sin cuenta es siempre un enlace de postulación
   (`apply_url`), o se acepta también un correo público visible en la
   ficha? Y ¿el vencimiento es 30 días renovable sin límite desde el
   enlace, o hay un máximo de renovaciones?
3. ¿Quién mantiene la lista de correos descartables y con qué criterio se
   suma un dominio (lista propia corta en código o una fuente externa)?
