# Perfil desde sitios enlazados

Completar el perfil con lo que la persona ya publicó: su GitHub y su web. Es
opcional, es por link y **nada se aplica sin que la persona lo confirme**.

- [Cómo se usa](#cómo-se-usa)
- [Qué se pide y qué se manda](#qué-se-pide-y-qué-se-manda)
- [Qué no se guarda](#qué-no-se-guarda)
- [Qué se propone](#qué-se-propone)
- [GitHub](#github)
- [Una web o portfolio: el proxy](#una-web-o-portfolio-el-proxy)
- [LinkedIn](#linkedin)
- [Privacidad y ZDR](#privacidad-y-zdr)
- [Dónde está en el código](#dónde-está-en-el-código)
- [Cómo se prueba](#cómo-se-prueba)

## Cómo se usa

Configuración → Perfil → CV: tus redes → **Web y redes**.

1. Al agregar un link de GitHub, de portfolio o de otro sitio propio aparece la
   casilla **Que JobIt lea este sitio para proponerme datos del perfil**. Sin
   marcar, el link es solo un link: no se hace ninguna consulta.
2. Un link ya cargado se marca o se desmarca con **Que JobIt lo lea**, debajo
   de la lista.
3. **Leer ahora** hace la lectura. Nunca se lee sola ni al abrir la pantalla.
4. Aparecen las **Propuestas**: cada dato con **Aceptar** y **Descartar**. Aceptar
   cambia solo ese dato; si ya había uno distinto, se muestra "Ahora: …" antes de
   decidir.

La marca de lectura es `ResumeLink.read` (`true` o ausente) y vive con el resto
del `resume`, solo en este navegador.

## Qué se pide y qué se manda

Dos permisos, los dos necesarios: la marca del link y la categoría `links` de
privacidad (Configuración → Privacidad → **Leer los sitios que enlazás**). Con
el modo ZDR la categoría queda apagada y bloqueada y no se lee nada.

| Link                   | A quién se le pide                                         | Qué sale del navegador                                                                                   |
| ---------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| GitHub                 | `api.github.com`, directo desde el navegador               | El usuario en la ruta. GitHub ve la IP y el `User-Agent` del navegador. Sin token, cookies ni `Referer`. |
| Portfolio o sitio      | La API de JobIt (`POST /api/link-read`), que lee la página | La URL del sitio, en el cuerpo de un `POST` (no en la ruta). El sitio ve la IP del **servidor**.         |
| LinkedIn y otras redes | Nadie                                                      | Nada. No se leen.                                                                                        |

El aviso dice esto mismo en tres lugares: junto a la casilla al agregar, en el
bloque de lectura y en el interruptor de Privacidad.

## Qué no se guarda

- **En el servidor, nada.** `api/src/link-reader.ts` no importa la base, el
  disco ni el log; la respuesta lleva `cache-control: no-store`. Ni la URL, ni
  la página, ni lo extraído. Un test lo vigila.
- **En el navegador**, las propuestas viven en el estado de la pantalla y se van
  al cambiar de sección. Lo único que queda es lo que la persona aceptó, en su
  `resume` o su `profile`, como cualquier dato que cargue a mano.
- Sin identificador y sin evento de uso: leer un link no suma a las
  estadísticas.

## Qué se propone

Cada propuesta es un dato por separado, con su id, y se acepta o se descarta sola:

| Propuesta   | Sale de                                                                               | Va a                                     |
| ----------- | ------------------------------------------------------------------------------------- | ---------------------------------------- |
| Nombre      | `name` de GitHub; `Person.name` (JSON-LD) o `author` de una web                       | `resume.name`                            |
| Puesto      | La bio de GitHub si es corta (hasta 80 caracteres); `Person.jobTitle`                 | `resume.role`                            |
| Dónde vivís | `location` de GitHub; `Person.address`                                                | `resume.department` y `resume.city`      |
| Links       | La web declarada en GitHub; perfiles de redes conocidas que enlaza la página          | `resume.links` (sin la marca de lectura) |
| Habilidades | Los lenguajes de los repos propios (sin forks); el puesto y la descripción de una web | `profile.skills`, solo las del catálogo  |

No se propone lo que ya está cargado igual, ni más links de los que entran
(`MAX_LINKS`). No se leen correos ni teléfonos aunque estén en la página. Los
repos destacados no se proponen: el perfil no tiene un campo de proyectos.

## GitHub

`web/src/lib/linkRead.ts`. Dos pedidos a la API pública, sin autenticación:
`/users/<usuario>` y `/users/<usuario>/repos?per_page=100&sort=pushed&type=owner`
(solo para los lenguajes; si falla, igual se propone el perfil). `credentials:
'omit'`, `referrerPolicy: 'no-referrer'`, tope de 8 segundos. La API sin token
admite 60 pedidos por hora por IP: si GitHub frena (`403`/`429`) se dice y se
sugiere probar más tarde.

## Una web o portfolio: el proxy

`POST /api/link-read` con `{ "url": "https://…" }`. Contesta
`{ "site": { title, name, role, summary, city, links } }` o `{ "error": … }`. Es
lo más delicado de la API, así que está armado en capas
(`api/src/ssrf.ts` y `api/src/link-reader.ts`):

1. **URL**: solo `http` y `https`, sin usuario ni contraseña, solo los puertos 80
   y 443. Sin nombres que nunca son públicos (`localhost`, `.local`,
   `.internal`, `.lan`, `.corp`, `.test`…). El parser WHATWG normaliza
   `2130706433`, `0x7f.1` o `127.1` a `127.0.0.1` y de ahí se rechaza.
2. **Resolución**: se resuelve el nombre y se revisan **todas** las IPs. Si una
   sola es privada, loopback, link-local (incluye `169.254.169.254`, la
   metadata de la nube), CGNAT (`100.64.0.0/10`, la metadata de Alibaba),
   multicast, reservada o de documentación, se rechaza todo. En IPv6 solo pasa
   unicast global (`2000::/3`): fuera `::1`, `fc00::/7` (la metadata de AWS por
   IPv6), `fe80::/10`, Teredo, NAT64 local y las IPv4 envueltas (`::ffff:…`,
   6to4, NAT64) que apunten a algo privado.
3. **Conexión a la IP revisada**: la conexión va a la IP que pasó la revisión,
   no al nombre; el nombre solo se usa para `Host` y el certificado (SNI). Un
   DNS que cambia de respuesta entre la revisión y la conexión (_rebinding_) no
   sirve.
4. **Redirecciones**: hasta 3, a mano. Cada salto repite 1 a 3 completos, así que
   una redirección a `127.0.0.1`, a la metadata, a `file:`, a un puerto raro o a
   un nombre que resuelve a algo interno se corta.
5. **Topes**: 256 KB de cuerpo (se corta la lectura, no se descarga el resto),
   8 segundos para todo el recorrido (3 para el DNS), solo `text/html` o
   `application/xhtml+xml` con estado 200, y `Accept-Encoding: identity`. Sin
   cookies, sin `Authorization`, sin `X-Forwarded-For`: no se manda nada de quien
   pidió.
6. **Salida mínima**: no se devuelve la página, solo los campos de arriba, sin
   etiquetas y con tope de largo.
7. **Presupuesto propio**: 30 pedidos por hora por dirección (bucket aparte en
   `index.ts`).

Los errores que ve el navegador no cuentan lo que pasó adentro: `invalid_url`
(422), `blocked` (422, el sitio resuelve a algo que no es público),
`unreachable` (502), `not_html` (502) y `timeout` (504).

**Límites conocidos.** No hay lista de dominios permitidos: cualquier sitio
público se puede leer. La revisión es de la aplicación y se apoya en el
resolver del sistema; como defensa en profundidad conviene que el usuario del
servicio de la API no tenga ruta de salida a los rangos privados ni a
`169.254.169.254` (regla de egreso en el firewall de la VPS). Esa regla no
está en el repo y no se verificó en producción.

## LinkedIn

No hay una API abierta usable y JobIt no hace scraping. En la interfaz, al
agregar o tener un link de LinkedIn, se explica el camino: entrar al perfil,
“Más” → “Guardar como PDF”, y subir ese archivo en **Importar CV**
(`CvImport`, que ya lee ese PDF en el navegador, sin subirlo a ningún lado).

## Privacidad y ZDR

La categoría es `links` en `web/src/lib/privacy.ts`. Viene prendida, como las
demás, pero **no lee nada por sí sola**: hace falta la marca de cada link y el
clic en **Leer ahora**. Apagarla deja los links guardados y sin lectura; con ZDR
`allows(privacy, 'links')` es `false` y el interruptor se ve bloqueado. Ver
[`privacidad.md`](privacidad.md).

## Dónde está en el código

| Archivo                                     | Qué hace                                                        |
| ------------------------------------------- | --------------------------------------------------------------- |
| `api/src/ssrf.ts`                           | Las revisiones de URL, host e IP. Puro.                         |
| `api/src/link-reader.ts`                    | La conexión fijada, redirecciones, topes, extracción y la ruta. |
| `web/src/lib/linkRead.ts`                   | GitHub, el pedido a la API, las propuestas y cómo se aplican.   |
| `web/src/components/profile/LinkReader.tsx` | Las marcas, "Leer ahora", las propuestas y la nota de LinkedIn. |
| `web/src/components/profile/LinksField.tsx` | La casilla de opt-in al agregar un link.                        |

## Cómo se prueba

```bash
bun test api/src/ssrf.test.ts api/src/link-reader.test.ts
bun test web/src/lib/linkRead.test.ts web/src/components/profile
```

`ssrf.test.ts` y `link-reader.test.ts` cubren cada rechazo por separado (cada
esquema, puerto, nombre reservado, forma numérica, rango IPv4 e IPv6, DNS privado
o mezclado, redirección a cada destino prohibido, ciclo, tipo de contenido,
tiempo y tamaño) y comprueban que **no se llegó a conectar**. También hay una
prueba contra un servidor local real que confirma que la conexión va a la IP
fijada y que el tope de bytes corta. En la web, `linkRead.test.ts` verifica que
sin la marca, con la categoría apagada o con ZDR **no se llama a `fetch`**.
