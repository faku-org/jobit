# Privacidad granular y modo privado total

Lo opcional que sale del navegador, interruptor por interruptor, y un modo que
lo apaga todo de una. La decisión vive en `web/src/lib/privacy.ts` y **todo lo
que manda algo la consulta antes de mandar**: no hay permisos sueltos por
componente.

- [Qué sale hoy](#qué-sale-hoy)
- [Los cinco interruptores](#los-cinco-interruptores)
- [Modo privado total](#modo-privado-total)
- [El módulo](#el-módulo)
- [Dónde se consulta](#dónde-se-consulta)
- [Lo que no pasa por acá](#lo-que-no-pasa-por-acá)
- [Dónde se guarda](#dónde-se-guarda)
- [Cómo se prueba](#cómo-se-prueba)

## Qué sale hoy

Inventario leído del código, no del producto que quisiéramos. Todo es
`same-origin` contra la API salvo las fuentes propias y la fuente por API que
abre CORS, que van a un servidor de terceros.

| Qué sale                                                                                                                                                                                       | Categoría  | Cuándo                                                     | Dónde                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Resumen anónimo: nivel educativo, cuántos títulos, cursos, guardadas, postulaciones, entrevistas y cerradas, fuentes                                                                           | `stats`    | Una vez por día                                            | `lib/api.ts` (`sendStats`)                                                        |
| Eventos de uso: puesto buscado, filtros, avisos con "Postularme" o clic al aviso original, test terminado (sin respuestas)                                                                     | `stats`    | Al salir de la pestaña, en lote                            | `lib/api.ts` (`sendEvents`)                                                       |
| Estado de la cuenta: guardadas, descartadas, postulaciones, preferencias, fuentes, empresas y perfil                                                                                           | `sync`     | Al cambiar algo, con pausa                                 | `lib/sync.ts` (`pullSync`/`pushSync`)                                             |
| Estado cifrado en el navegador entre dispositivos vinculados (misma lista que la cuenta) y el código de emparejamiento                                                                         | `sync`     | Al emparejar, al abrir la app y al cambiar algo, con pausa | `lib/deviceSync.ts` (`createPairing`, `claimPairing`, `pullLinked`, `pushLinked`) |
| Pedido a la URL de cada fuente propia (el servidor de esa fuente ve la IP y el `User-Agent` del navegador)                                                                                     | `feeds`    | Al abrir el tablero                                        | `lib/feed.ts` (`fetchFeed`)                                                       |
| Consulta a una fuente por API con la clave de la persona: JSearch va directo a RapidAPI (ve la IP y el `User-Agent`); Treg pasa por el reenvío de JobIt, que no guarda ni registra la consulta | `feeds`    | Al abrir el tablero, si está prendida y tiene clave        | `lib/sources/jsearch.ts`, `lib/sources/treg.ts`                                   |
| `sort=match` con `rank_*`: nivel educativo, años de experiencia, sueldo objetivo y las preferencias                                                                                            | `ranking`  | Al pedir cualquier lista con encaje                        | `lib/api.ts` (`buildQuery`)                                                       |
| Lectura de un link del perfil que la persona marcó: el usuario de GitHub (directo a `api.github.com`) o la URL del sitio (`POST /api/link-read`)                                               | `links`    | Solo al tocar "Leer ahora"                                 | `lib/linkRead.ts` (`readLink`)                                                    |
| Conexión OAuth y creación de una entrevista en Google Calendar u Outlook, directo del navegador al proveedor; el token vive solo en `sessionStorage` y nunca pasa por la API                   | `calendar` | Solo al tocar conectar o crear, entrevista por entrevista  | `lib/calendarConnect.ts`                                                          |

Lo que **no** sale: el CV (`resume`), la foto, las habilidades, los links (salvo el
que la persona marcó para leer, ver `links`), la discapacidad, el texto que se escribe en el buscador y el puntaje de cada
oferta. Ver [`perfil.md`](perfil.md) y [`recomendador.md`](recomendador.md).

## Los seis interruptores

Configuración → Privacidad (`?view=settings#privacidad`), con el mismo
interruptor que usa Accesibilidad (`components/ui/Switch.tsx`). Cada uno dice
qué se manda y qué se pierde al apagarlo.

| Categoría  | Viene                           | Apagado                                                                   |
| ---------- | ------------------------------- | ------------------------------------------------------------------------- |
| `stats`    | prendido (`profile.shareStats`) | no sale el resumen ni los eventos                                         |
| `sync`     | prendido                        | este navegador no lee ni escribe la cuenta ni los dispositivos vinculados |
| `feeds`    | prendido                        | las fuentes quedan guardadas, no se piden                                 |
| `ranking`  | prendido                        | la lista se ordena por fecha, no por encaje                               |
| `links`    | prendido                        | los links quedan guardados, no se lee ninguno                             |
| `calendar` | prendido                        | no se conecta ningún calendario; queda el `.ics` para bajar               |

Ninguno se apaga solo: **la privacidad es opt-in**. El sync además necesita la
cuenta y su propio interruptor en Cuenta y sincronización; el de privacidad es
lo que este navegador permite, y gana el que dice que no.

## Modo privado total

Todo lo opcional apagado y bloqueado. Se ofrece en el onboarding (la tarjeta
del primer paso) y se prende y se apaga en Privacidad.

- Mientras está prendido, `allows()` contesta `false` para **todas** las
  categorías, aunque sus interruptores estén prendidos.
- Los interruptores se ven apagados y no se pueden tocar (`locked()`), así que
  no hay forma de prender uno "por arriba" del modo.
- El modo **no pisa** lo que la persona había elegido: guarda solo `zdr: true`.
  Al apagarlo vuelve exactamente la elección anterior.
- Lo que queda funcionando: buscar, filtrar, guardar, descartar, postularse,
  el perfil, el CV y el test. Deja de viajar lo opcional, nada más.

## El módulo

`web/src/lib/privacy.ts`, puro: sin React, sin `fetch`, sin almacenamiento.

```ts
type PrivacyCategory = 'stats' | 'sync' | 'feeds' | 'ranking' | 'links' | 'calendar'

interface PrivacySettings {
  zdr: boolean
  sync: boolean
  feeds: boolean
  ranking: boolean
  links: boolean
  calendar: boolean
}

interface Privacy extends PrivacySettings {
  shareStats: boolean // el interruptor que vive en el perfil
}

allows(privacy, category): boolean      // la única pregunta antes de mandar
locked(privacy): boolean                // modo privado total prendido
withCategory(privacy, category, on)     // con el modo privado total no cambia nada
withZdr(privacy, on)                    // no toca la elección guardada
privacyOf(settings, profile)            // arma la decisión completa
settingsOf(privacy) / readPrivacy(raw)  // lo que va y vuelve del almacenamiento
```

`stats` sale de `profile.shareStats` y no de `PrivacySettings` a propósito: es
el interruptor que ya existía, viaja con la cuenta y su merge (`sync.ts`) está
probado. `privacyOf` junta las dos mitades en un objeto y `setPrivacy` en
`useJobPrefs` las vuelve a separar al guardar.

## Dónde se consulta

Cada transporte pregunta antes de armar el pedido:

| Archivo             | Línea                                                                                        | Qué frena                                       |
| ------------------- | -------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `lib/api.ts`        | `sendStats`                                                                                  | el resumen anónimo                              |
| `lib/api.ts`        | `sendEvents`                                                                                 | los eventos de uso                              |
| `lib/api.ts`        | `buildQuery`                                                                                 | `sort=match` y los `rank_*`                     |
| `lib/sync.ts`       | `pullSync`, `pushSync`                                                                       | leer y escribir la cuenta                       |
| `lib/deviceSync.ts` | `createPairing`, `claimPairing`, `cancelPairing`, `pullLinked`, `pushLinked`, `unlinkRemote` | emparejar y sincronizar dispositivos sin cuenta |
| `lib/feed.ts`       | `fetchFeed`                                                                                  | el pedido a la fuente de terceros               |
| `lib/track.ts`      | `setTracking`, `track`, `flush`                                                              | juntar y mandar la cola de eventos              |
| `lib/linkRead.ts`   | `readLink`                                                                                   | leer GitHub o un sitio enlazado                 |

`links` es la única categoría con un segundo permiso: prendida no lee nada por
sí sola, hace falta además la marca `read` del link y el clic en "Leer ahora"
(ver [`perfil-desde-sitios.md`](perfil-desde-sitios.md)). La lectura de un sitio
propio pasa por `POST /api/link-read`, que no guarda nada.

Los hooks (`useStats`, `useTracking`, `useAccountSync`, `useCustomFeeds`) y
`App` solo pasan la decisión; ninguno decide por su cuenta. `disableSync` no
consulta: borrar lo guardado es justamente lo que deja de mandar. Desenlazar
un dispositivo **sí** consulta: borra la clave local siempre, pero el pedido
que borra el blob del servidor no sale con la categoría apagada (ver
[`sync-dispositivos.md`](sync-dispositivos.md#privacidad)).

## Lo que no pasa por acá

Las acciones que la persona pide con un clic no son categorías: publicar un
servicio, reseñar una empresa, reportar una, entrar o crear cuenta
(`lib/account.ts`, `lib/session.ts`, `lib/reviews.ts`, `lib/services.ts`), y
mandar feedback con el botón de la app (`lib/feedback.ts`). Sin ese pedido no
hay producto, y todas llevan solo lo que la persona acaba de escribir (en el
feedback, además, la URL y el selector del elemento si lo marcó; si venía con
la sesión iniciada, la fila queda asociada a esa cuenta y el panel puede ver
el perfil visible y la actividad de la cuenta —dispositivos, servicios,
reseñas, postulaciones y sincronización, desde las tablas propias de cuentas,
sin correo ni contenido cifrado—, más un contexto reciente acotado de la visita
(título, tamaño de pantalla, scroll y últimas acciones) y una captura
opcional, recodificada a WebP antes de guardarse; nunca IP ni user agent, y
siempre por el clic explícito de la persona). Los `GET` de contenido público (`/api/content`, las páginas
legales) tampoco: no llevan nada de quien mira.

Tampoco pasa por un interruptor abrir un mapa: es una acción explícita (Ver en
el mapa de la ficha o Lista | Mapa en Ofertas) y el aviso al lado dice que los
mosaicos se piden a CARTO/OpenStreetMap —o al estilo propio si el build lo
configura—. En el mapa de búsqueda, «Cerca de mí» usa la ubicación solo en el
navegador, calcula la distancia en el cliente y no la envía, no la guarda y no
la manda a la API; el filtro de sueldo también es local.

Tampoco pasa por estos interruptores preguntarle a Ether (cuentas con plan
premium): es una acción explícita que exige aceptar antes el aviso de que
Anthropic procesa el mensaje, y el servidor no guarda ni el mensaje ni la
respuesta (`api/src/ether.ts`, `web/src/lib/ether.ts`). En `localStorage` solo
queda el booleano de esa aceptación (`jobit.ether.consent.v1`), fuera de
`jobit.prefs.v1` y de la sincronización, y "Borrar todos mis datos" lo borra.

## Dónde se guarda

En `localStorage`, dentro de `jobit.prefs.v1`, campo `privacy`. Es de este
navegador, como el tema: no viaja por la cuenta. `profile.shareStats` sigue
viajando con el perfil y su merge es "si en alguno de los dos está apagado,
gana apagado". La configuración de la calculadora de sueldo vive aparte
(`jobit.salary.v1`) y "Borrar todos mis datos" la borra también. "Borrar todos mis datos" vuelve todo a los defaults.

## Cómo se prueba

`bun test web/src/lib/privacy.test.ts` cubre las categorías, el modo privado total
bloqueando, la precedencia al apagarlo y que un envío desactivado **no llama a
`fetch`** (mockeado, por transporte). Para `links`, `linkRead.test.ts` verifica lo
mismo (sin marca, con la categoría apagada o con el modo privado total no hay `fetch`). El resto lo cuida `bun run check`.
