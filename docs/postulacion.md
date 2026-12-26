# Postulación con mensaje armado

Junto al botón "Postularme" de cada oferta (tarjeta y hoja de detalle) hay un
"Armar mensaje". Lleva a la segunda página de la misma hoja: una plantilla que
se completa con tu perfil y la oferta, con una vista previa del mensaje
completo al lado.

## Una sola hoja, dos páginas

No hay un modal dentro de otro. La hoja (`JobModal`) es un único
`[role=dialog]` con dos páginas que se deslizan:

- **Ficha**: la oferta de siempre. Ancho 672 px.
- **Armar mensaje**: el compositor. La hoja se ensancha en X hasta 1040 px.

La transición (deslizar + ensanchar) usa el spring `islandTransition` y con
`prefers-reduced-motion` pasa sin animación. La página inactiva queda `inert`.
La de armar se monta la primera vez que se visita y después se queda montada:
el borrador y el scroll sobreviven a ir y volver. Al cambiar de página el foco
va al título de la activa y `aria-labelledby` pasa de una a otra.

"Volver a la ficha" (o Esc) regresa a la ficha; Esc en la ficha cierra. En
mobile el botón dice "Volver".

El botón "Armar mensaje" de la tarjeta abre la hoja directo en la segunda
página.

## Cómo se usa

1. Tocá "Armar mensaje" en la oferta.
2. Elegí la variante: Formal, Corta o Primer empleo.
3. Poné tu nombre (obligatorio) y qué adjuntás (por defecto "mi CV";
   separalos con coma, `;`, " y " o " e ").
4. Editá la plantilla si querés. La vista previa se actualiza sola.
5. Mandalo desde el pie flotante:
   - La oferta trae un mail: "Enviar con mi correo" arma un `mailto:` con asunto
     y cuerpo.
   - No trae mail: "Copiar y abrir el aviso" copia el mensaje y abre la oferta.
   - "Copiar" copia sin salir.
6. Al mandar, la hoja vuelve a la ficha y sigue el "¿Te postulaste
   finalmente?" de siempre.

Los botones de mandar nunca están deshabilitados. Si falta el nombre, el pie
lo dice (región `aria-live`), el campo se marca inválido y el foco va a él.

El `mailto:` no puede llevar adjuntos: los sumás vos en tu correo.

## Vista previa

`MessagePreview` muestra el mensaje como lo ve quien lo recibe: Para, Asunto
(sólo si hay mail), cuerpo ya completo y los adjuntos como chips
(`attachmentList` en `lib/message.ts`). Es de solo lectura.

- Escritorio (`lg`): dos columnas. Izquierda, el formulario (variante, nombre,
  adjuntos, plantilla). Derecha, la vista previa.
- Mobile: una columna con un selector Editar / Vista previa.

## URL

`?job=<id>&apply=1` abre la hoja en la página de armar. Igual que `job`, se
escribe con `replaceState` (no agrega historia) y se ignora salvo que el
`job` de la URL sea la oferta que se abrió, así un `apply=1` viejo no abre
el compositor de otra oferta. Los helpers están en `lib/url.ts`
(`readApplyOpen`, `writeApplyOpen`, `applyApplyOpen`).

## Plantilla

Llaves que se completan solas:

| Llave        | Sale de                                              |
| ------------ | ---------------------------------------------------- |
| `{nombre}`   | Tu nombre (`resume.name`)                            |
| `{puesto}`   | El título de la oferta                               |
| `{empresa}`  | La empresa; sin dato, "su empresa"                   |
| `{adjuntos}` | Lo que cargaste en "Qué adjuntás"; sin dato, "mi CV" |
| `{idiomas}`  | Tus idiomas con nivel, "Inglés (avanzado)"           |
| `{links}`    | Tus links del perfil, separados por coma             |

Una llave desconocida queda tal cual la escribiste. "Guardar como mi versión"
reemplaza la plantilla de esa variante; "Volver al original" restaura la de
fábrica (`lib/message.ts`, `DEFAULT_TEMPLATES`).

## Detección del mail

`findContactEmail` (`lib/message.ts`) usa sólo lo que la oferta ya trae, no
inventa nada:

1. Un `contact_email` válido ya resuelto en el scraping (de la oferta o del
   sitio de la empresa) gana siempre. Si no tiene forma de mail o es de las
   que no leen (`noreply`, ejemplo), se ignora y sigue la lista de siempre.
2. Un `mailto:` en el enlace de postulación. Si está roto, no se adivina en el
   texto.
3. Si no, busca en la descripción y los requisitos. Ignora `noreply`, archivos
   (`logo@2x.png`) y dominios de ejemplo.
4. Con más de una dirección distinta devuelve nada: la persona usa "Copiar".

De dónde salió lo dice `contactEmailSource`: el aviso o el sitio de la empresa
(con su dominio). La tarjeta y la ficha lo muestran junto al correo, y el
compositor con un chip junto al "Para".

## Postular por correo en ofertas scrapeadas

Cuando una oferta abierta tiene un correo resoluble, el "Postularme" de la
tarjeta y de la ficha abre el compositor directo —sin salir a la fuente— y el
correo de la empresa se ve en una línea sutil sobre los botones. Recién al
enviar (`mailto:`) cuenta la salida a postular, como siempre. Sin un correo
verificado queda el flujo de siempre: enlace externo a la oferta y "Copiar y
abrir el aviso" si se arma el mensaje.

Si la empresa pide preguntas de filtro (`source_questions`, las de la fuente),
el compositor las muestra en una tarjeta "Preguntas de la empresa" (radio en
las simples, casillas en las múltiples). Las respuestas viven sólo en el
compositor, aparecen en vivo en la vista previa y se pegan al final del
cuerpo (`Preguntas de la empresa:` numeradas), sin tocar la plantilla. Las
obligatorias hay que responderlas: el botón de enviar nunca se deshabilita;
al apretarlo, el pie dice cuántas faltan, las preguntas faltantes se marcan y
el foco va a la primera. Respondidas, se envía como siempre. Con preguntas y
sin correo rige el mismo armado y el fallback de copiar y abrir el aviso.

## Largo del `mailto`

Algunos clientes de correo cortan URLs de más de ~1800 caracteres. Si el
mensaje no entra, `buildMailto` devuelve `null` (no se trunca: se mandaría una
postulación cortada) y el compositor ofrece copiar. Los saltos de línea van
como CRLF (RFC 6068).

## Dónde se guarda

Sólo en este navegador, dentro del `resume` de `jobit.prefs.v1`: `name`,
`attachments` y `messages` (una plantilla por variante, hasta
`MAX_MESSAGE_CHARS`). Queda fuera del sync y de las estadísticas, y "Borrar
todo" lo limpia. El export JSON lleva el nombre en `contacto`, no las plantillas.

Zero Data Policy: no llega nada nuevo a la API. El mensaje y la vista previa
se arman en el dispositivo; `apply=1` es sólo estado de la URL local. El evento
de postulación es el de siempre, sin `user_id`.

## Postulaciones con preguntas (ofertas de JobIt)

Esto es otra cosa que el mensaje armado de arriba: postularse sin salir de
JobIt, solo a ofertas propias de empresas aprobadas que cargaron preguntas.
Buscar ofertas y abrir el aviso original siguen sin pedir cuenta.

### El flujo, punta a punta

1. **La empresa carga las preguntas.** Hasta 10, de tres tipos (`yes_no`,
   `choice`, `text`). Una pregunta con `discard_on` es un requisito: esa
   respuesta no cumple. Se cargan al crear la oferta (`OfferForm` +
   `OfferQuestions`) o después, oferta por oferta (`OfferQuestionsPanel` en
   el panel). La API valida en `api/src/offer-questions.ts`
   (`GET/PUT /api/empresas/offers/:id/questions`, solo la empresa dueña).
2. **Quien busca las ve antes de postularse, sin cuenta.**
   `GET /api/offers/:id/questions` contesta solo si la oferta está publicada
   y la empresa aprobada; cualquier otro caso contesta lista vacía.
   La ficha las muestra (`OfferQuestionsSection`) con el aviso de qué
   respuesta descarta, sin texto del lado del servidor.
3. **Postularse pide cuenta de persona.** `ApplyQuestions` junta las
   respuestas y un mensaje opcional (hasta 1000 caracteres). Las obligatorias
   hay que responderlas; responder algo que descarta igual deja enviar, y el
   servidor devuelve los requisitos no cumplidos (`unmet`) para mostrárselo.
   `POST /api/offers/:id/apply` guarda todo **cifrado** (AES-256-GCM con la
   clave del servidor, `api/src/crypto.ts`); una sola postulación por persona
   y oferta. Sin clave de cifrado configurada, no se guarda nada.
4. **La empresa lee y descarta.** El panel lista las postulaciones de su
   oferta ya descifradas, con las que no cumplen marcadas, filtro por
   respuesta y descarte en bloque (las marcadas o todas las que no cumplen):
   `GET/POST /api/empresas/offers/:id/applications[/discard]` y
   `DELETE /api/empresas/applications/:id`. Descartar **borra** la
   postulación del servidor y deja un aviso sin texto a la persona.
5. **La persona sigue las suyas en `?view=postulaciones`.**
   `GET /api/me/applications` lista las propias sin respuestas, con hasta
   cuándo se conservan, más los avisos de descarte. Retirar
   (`DELETE /api/me/applications/:id`) también borra del servidor.
6. **Retención y purga.** La postulación vive mientras la oferta está
   abierta y **30 días después del cierre** (fecha de cierre o archivo, lo
   primero). Vencido el plazo, `purgeExpired` la borra de verdad
   (`api/src/purge-applications.ts`, timer en `deploy/jobit-purge.*`), sin
   copia. Los avisos de descarte se purgan a los 30 días.
7. **Conversación.** Cada postulación puede abrir un hilo con la empresa
   (`api/src/conversation.ts`, rutas espejo en
   `/api/me/applications/:id/conversation*` y
   `/api/empresas/applications/:id/conversation*`): mensajes cifrados, solo
   el día de cada uno, hasta 200 por hilo. Conservarlo más allá de la purga
   pide propuesta de una punta y aceptación de la otra (`kept`); cualquiera
   puede cortarlo, y cortar borra los mensajes. Reportar un mensaje guarda
   el motivo y el hash del texto, nunca el texto ni quién es quién.

### Exportar y copia local

- **Exportar (servidor).** `GET /api/me/applications/:id` devuelve el detalle
  propio con preguntas, respuestas y mensaje. Desde «Mis postulaciones» se
  baja como Markdown o se imprime (la vista `.jobit-print-area` + el diálogo
  del navegador, que ofrece «Guardar como PDF»).
- **Copia local (dispositivo).** Al enviar, `ApplyQuestions` ofrece guardar
  una copia de lo que se escribió en `jobit.postulaciones.local.v1`, cifrada
  con una frase que elige la persona (PBKDF2 + AES-GCM, `lib/postulaciones.ts`).
  **La frase no se guarda en ningún lado** y no es la contraseña de la cuenta
  (la app solo conserva la cookie de sesión tras el login): si se olvida, la
  copia no se abre. Una frase que no abre la copia anterior no toca nada: el
  sobre guardado queda intacto. La copia se abre desde «Mis postulaciones».

## Pegar una respuesta (etapa 2 del #74)

En el panel de seguimiento de cada postulación hay una tercera área,
"Respuestas": se pega el texto completo del correo y un análisis local
(`lib/mailReply.ts`, palabras clave en es/en/pt, sin red ni IA generativa) lo
clasifica como rechazo, invitación a una entrevista o sin clasificar,
extrae la fecha/hora si están escritas y arma un resumen de las primeras
líneas. La interfaz lo dice tal cual y pide revisar el resumen antes de
guardar; el resumen se puede editar y el registro se puede borrar. El texto
pegado no se guarda: solo el resumen revisado, en el mismo store local de
siempre (`jobit.followup.v1`, sin entrar al sync). Con fecha sugerida se
puede crear la entrevista desde ahí; si parece un rechazo, se puede dejar
como nota de la postulación. No lleva categoría de privacidad nueva: nada
sale del navegador, así que el modo ZDR no tiene nada que bloquear.

Bloqueado, no hecho:

- **Etapa 1 (mandar el correo desde acá)** necesita las apps OAuth de Faku y,
  para Google, la verificación de la pantalla de consentimiento. Hasta
  entonces el envío sigue siendo por el cliente de correo de cada quien
  (la sección de arriba).
- **Etapa 3 (leer la bandeja de entrada)** necesita una auditoría CASA paga
  para el alcance de lectura de Gmail; no se empezó.

## Pendiente

- El import de CV no completa el nombre.
- Sin verificar en un navegador real con cliente de correo y portapapeles
  (la verificación visual fue en Edge headless).
