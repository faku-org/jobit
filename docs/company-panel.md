# Panel de empresa

Con su propio bundle (`empresas.html`): quien busca trabajo no se baja el
código de administrar una empresa. La empresa entra con su cuenta, ve cómo
rinden sus publicaciones y administra su perfil. El alta es autogestionada y
**nace pendiente**: el admin la aprueba desde `/admin` y recién ahí puede
publicar.

## Dirección del panel

- Con sesión, el panel vive en `/empresas/<slug>/admin` (v0.75.0, #186): el
  mismo slug que el de la página pública de la empresa, `/empresas/<slug>`.
  Entrar —y terminar el alta o la configuración del segundo paso— navega ahí.
- `/empresas` es el directorio público de empresas, servido por la API
  (`api/src/employer-directory.ts`): lista las empresas con ofertas abiertas
  (la misma regla que hace pública su página), con búsqueda (`?q=`), orden
  (`?orden=nombre|ofertas`) y paginación de a 50 (`?pagina=`). Una cuenta
  pendiente, suspendida o desactivada no se lista; la aprobada suma su logo.
- `/empresas/entrar` es la entrada genérica: crear la cuenta, recuperar el
  acceso y los enlaces de correo para quien no tiene sesión
  (`/empresas/entrar?recuperar=…`, `/empresas/entrar?verificado=…`). Con
  sesión abierta, esa dirección redirige al panel de la propia empresa.
- Los enlaces viejos sobre `/empresas` con query que no es del directorio
  (`/empresas?recuperar=…` de un correo ya enviado) redirigen 302 a
  `/empresas/entrar` con la misma query, en la ruta del directorio.
- En `/empresas/<slug>/admin` sin sesión se muestra el ingreso con el
  identificador precargado con el slug (editable), exista o no la empresa:
  la dirección no revela si hay una cuenta con ese slug.
- Con sesión de otra empresa, esa dirección no muestra datos ajenos (la API
  ya acota todo a la sesión: es UX, no autorización): redirige al panel
  propio con `?aviso=otra-empresa`.
- Salir desde el panel vuelve a `/empresas/entrar`. Los correos de alertas
  enlazan directo a `/empresas/<slug>/admin`; los de verificación y
  recuperación van a `/empresas/entrar` porque son para quien no tiene sesión.
- `/admin` es solo el panel del equipo de JobIt (detrás de Cloudflare
  Access); ninguna dirección de empresa cae bajo `/admin`.
- Los slugs `entrar`, `admin`, `api`, `nueva` y `buscar` están reservados:
  el alta y el renombre los rechazan (`RESERVED_COMPANY_SLUGS` en
  `api/src/companies.ts`), porque son otra pantalla bajo `/empresas/…`.
- Infra: en producción, `= /empresas/entrar` y un regex
  `~ ^/empresas/[^/]+/admin/?$` en `deploy/nginx.conf` sirven
  `empresas.html`; el directorio y la pública van a la API por `= /empresas`
  y el prefijo `/empresas/` (común, sin `^~`: con `^~` el regex nunca se
  evaluaría), y `/empresa/` (singular) sigue a la API, que contesta el 301
  a la plural. En desarrollo, el plugin `pageRoutes` de `web/vite.config.ts`
  reescribe las rutas del panel a `/empresas.html` antes del proxy y la
  entrada `/empresas` lleva un `bypass` con la misma lista. La decisión de
  navegación es `decidePanelRoute` en `web/src/empresas/route.ts`, con su
  prueba.

## Cuenta y sesión

- La cuenta vive en `company_accounts` (más `company_sessions` para las
  sesiones) y es otra cookie: `jobit_company`, `HttpOnly`, `SameSite=Strict`,
  alcance `/api/empresas` y 30 días con renovación. No se cruza con la del panel
  ni con la de usuario.
- Se entra con el correo o con el slug. El correo es obligatorio.
- Todo lo de la API está acotado a la empresa de la sesión: una oferta ajena
  responde 404 igual que una que no existe.
- La app principal enlaza a `/publicar` («¿Contratás? Publicá gratis») en la
  isla, en `PageHeader` y en un pie discreto al final de la página (en
  Configuración no va: esa pantalla tiene alto fijo y no scrollea). La entrada
  de `/empresas` dice qué se hace desde el panel y enlaza a `/publicar` para
  quien todavía no tiene cuenta.
- Ningún botón de envío de la entrada se deshabilita por formulario incompleto
  (DESIGN.md, Formularios): al enviar con algo vacío, un resumen en vivo dice
  qué falta, marca esos campos (`aria-invalid`) y el foco va al primero. Qué
  falta por paso es `loginMissing` en `web/src/empresas/loginMissing.ts`, con
  su prueba. La recuperación es un paso propio de la tarjeta: título, una
  línea de explicación, la cuenta y el código de respaldo como camino
  principal, el enlace por correo como alternativa enmarcada y un «Volver»
  secundario que regresa al ingreso.

## Segundo paso obligatorio

El alta y el ingreso **no abren sesión**: devuelven un desafío firmado de diez
minutos y piden el código TOTP.

```
POST /api/empresas/auth/register  -> { status: "totp_setup_required" }
POST /api/empresas/auth/totp/setup            (sin code) -> { secret, otpauth }
POST /api/empresas/auth/totp/setup  { code }  -> sesión + recovery_codes
```

En el ingreso, si la cuenta ya tiene TOTP, el estado es `totp_required` y se
cierra con `POST /api/empresas/auth/totp`.

**Sin `JOBIT_SECRET_KEY_FILE` el 2FA sigue siendo obligatorio pero el alta no
falla**: no hay dónde guardar el secreto cifrado (y nunca se guarda en claro),
así que la cuenta se crea con estado `totp_unavailable`, sesión abierta al
panel y **sin publicar**: no se lista en el directorio, no tiene página pública
y no puede publicar ofertas. El panel avisa («Falta activar la verificación en
dos pasos») y el enrolamiento se ofrece en el próximo ingreso apenas el
servidor tenga la clave. Con el 2FA ya activo, sin clave no se puede verificar
ningún código: ahí sí se falla cerrado (503).

Los códigos de respaldo se muestran una sola vez y en la base queda su sha256.
Si se pierde el teléfono:

- `POST /api/empresas/auth/recover` con un código de respaldo, o
- `POST /api/empresas/auth/recover/email` manda un enlace al correo de
  recuperación **verificado**; `POST /api/empresas/auth/recover/reset` cambia la
  contraseña con ese token y vuelve a pedir el segundo paso.

## Contraseña

Mínimo de seguridad compartido con las cuentas de usuario: 10 caracteres y al
menos dos tipos entre mayúsculas, minúsculas, números y símbolos. El alta pide
repetirla y muestra un medidor de fuerza (barra **y** texto, nunca solo color).

Además —en el navegador y, autoritativo, en el servidor
(`api/src/password.ts`, con el nombre y el correo del alta como contexto)— se
rechaza lo que alguien mete cuando no se le ocurre otra cosa:

- un **número de cédula uruguayo** válido (7–8 dígitos, con o sin puntos o
  guion, verificador incluido);
- una **fecha con formato de cumpleaños** (`dd/mm/aaaa`, `aaaa-mm-dd`,
  `ddmmaaaa`, `ddmmaa`);
- el **nombre de la empresa** (entero o una palabra significativa) y la
  **parte local del correo** de contacto;
- las **contraseñas más usadas**, solas o adentro de otra.

## Alta: duplicados, borradores y sin conexión

- **Duplicados.** Al escribir, `GET /api/empresas/auth/check?email=&website=`
  (con límite por cliente) responde solo sí/no. El dominio se compara pelado
  (minúsculas, sin esquema, sin `www.`, sin ruta): `acme.com.uy` y
  `https://www.acme.com.uy/carreras` son el mismo. Al enviar,
  `POST /auth/register` vuelve a mirar y rechaza con `422` y código
  (`duplicate_email` / `duplicate_website`); la pantalla ofrece «¿Es tuya?
  Recuperá el acceso». Cambiar correo o sitio en Identidad chequea lo mismo
  contra las demás empresas.
- **Borradores.** `useDraftForm` (`web/src/lib/useDraft.ts`) guarda en
  `localStorage` lo escrito en el alta, en Identidad y en la oferta nueva, por
  formulario; sobrevive a una recarga y se limpia al guardar. Nunca guarda
  contraseñas, códigos TOTP, de respaldo ni tokens (la lista se aplica al
  guardar y al restaurar).
- **Sin conexión.** El envío espera y reintenta cuando la conexión vuelve
  (`submitWithRetry`, con backoff), con aviso visible y el botón ocupado. El
  alta manda `idempotency_key`: un reintento del mismo envío no crea otra
  empresa.
- **El sitio no pide esquema.** `empresa.com.uy`, `www.…`, `http://…` y
  barra final se aceptan en el alta y en Identidad; se guarda la URL
  normalizada (https salvo que venga http).

**Cambiarla pide 2FA y un código por correo** (además de la actual):

```
POST /api/empresas/me/password/email   -> manda un código de 6 dígitos al primer correo verificado
PATCH /api/empresas/me  { current_password, new_password, totp_code, email_code }
```

## Seguridad

La sección de Seguridad son cuatro acciones sueltas, cada una con su tarjeta y
su propio pedido. Ninguna comparte formulario con las demás.

- **Cambiar el segundo paso.** `POST /api/empresas/me/totp/setup { password }`
  genera un secreto nuevo y lo deja _pendiente_; con
  `{ password, code }` lo confirma. El secreto viejo sigue activo hasta ese
  momento, así que abandonar el cambio no deja la cuenta sin 2FA. Al confirmar
  se cierran las demás sesiones y se renuevan los códigos de respaldo.
- **Lockdown** (emergencia). `POST /api/empresas/me/lockdown { password, totp_code }`
  cierra la sesión en todos los dispositivos —esta incluida— y renueva los
  códigos de respaldo. Los códigos viajan en la respuesta para mostrarlos una
  sola vez antes de que la cookie desaparezca.
- **Desactivar la cuenta.** `POST /api/empresas/me/deactivate { password, totp_code }`
  apaga la cuenta hasta que se recupere. Pide que el correo de recuperación esté
  **verificado** y manda el enlace en el momento: sin esa puerta, nadie podría
  volver. Recuperar el acceso es el mismo `recover/reset` de siempre, que además
  la vuelve a encender.
- **Cambiar la contraseña.** La de arriba, con 2FA y código por correo.

Las cuentas desactivadas no entran ni con la contraseña ni con el código de
respaldo: la única salida es el enlace del correo de recuperación.

## Las áreas del panel

El panel de la empresa se divide en áreas separadas, una por vez, cada una con
su propio guardado. Nunca es un scroll largo.

| Área       | Qué tiene                                                                            | Endpoint                                                               |
| ---------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Imagen     | Logo y banner (se recodifican al subir: WebP sin metadatos, ver `docs/imagenes.md`). | `POST`/`DELETE /api/empresas/media/:kind`                              |
| Identidad  | Nombre, teléfono, sitio + verificación, bajada, tamaño, color y destacados.          | `PATCH /api/empresas/me`                                               |
| Redes      | LinkedIn, Instagram, Facebook, X, YouTube, TikTok, WhatsApp.                         | `PATCH /api/empresas/me`                                               |
| Correos    | Facturación, contacto, soporte y recuperación, con verificación.                     | `/api/empresas/emails/:kind`                                           |
| Privacidad | Qué se muestra en la ficha pública.                                                  | `PATCH /api/empresas/me`                                               |
| Miembros   | Usuarios de JobIt designados.                                                        | `/api/empresas/members`                                                |
| Seguridad  | Cambiar 2FA, cambiar contraseña, lockdown y desactivar cuenta.                       | `/api/empresas/me/totp/setup`, `/me/lockdown`, `/me/deactivate`, `/me` |

### Imagen: logo y banner

Lo que se sube no se guarda tal cual: pasa por el pipeline de
[`docs/imagenes.md`](imagenes.md), que lo recodifica a WebP (logo hasta
512×512, banner hasta 1600 px de ancho), le aplica la orientación de la foto y
le borra todos los metadatos (EXIF/GPS, XMP, comentarios). De entrada se
aceptan hasta 8 MB para el logo y 15 MB para el banner, así que una foto de
celular sube tal cual y se achica al guardar. La URL guardada en
la ficha lleva un hash del contenido, así que se sirve con caché inmutable;
la URL anterior sin hash sigue funcionando hasta que se sube otra imagen. Lo
mismo vale para el logo que el sistema baja solo del sitio de la empresa al
darla de alta: nunca se publica el archivo del sitio tal cual.

### Redes: usuario o URL

Se puede cargar el usuario (`acme`, `@acme`) o el enlace completo, con o sin
`https://`. El servidor decide y normaliza:

| Entrada                       | Resultado                               |
| ----------------------------- | --------------------------------------- |
| `acme` en Instagram           | `https://www.instagram.com/acme`        |
| `acme` en LinkedIn            | `https://www.linkedin.com/company/acme` |
| `in/alguien` en LinkedIn      | `https://www.linkedin.com/in/alguien`   |
| `facebook.com/acme`           | `https://facebook.com/acme`             |
| `+598 99 123 456` en WhatsApp | `https://wa.me/59899123456`             |

Un esquema que no sea http(s) (`javascript:`, `mailto:`) se rechaza.

### Teléfono

Se elige el país de un menú con banderas; el prefijo lo pone el sistema y el
teléfono se guarda completo (`+598 99 123 456`) con el país en
`phone_country`. Mientras se escribe, el número nacional se muestra separado
para leerlo —móvil uruguayo `098 232 233`, fijo de capital `2400 1234`, de
3-3-4 en EE. UU./Canadá, de a tres en el resto— sin que el cursor salte, y lo
que se guarda son los dígitos pelados del nacional.

### Bajada, tamaño, color y destacados

Cuatro campos de la tarjeta en el directorio público (`/empresas`), todos en
Identidad y por el mismo `PATCH /api/empresas/me` (con el límite de cambios por
empresa de siempre):

- **Bajada** (`tagline`): texto plano, recortado, hasta 60 caracteres. Vacía,
  la tarjeta muestra rubro · departamento de sus ofertas.
- **Tamaño** (`size`): uno de `''`, `1`, `2-10`, `11-50`, `51-200`, `201-1000`,
  `1000+`; se muestra como «2 a 10 personas». Vacío no se muestra.
- **Color de marca** (`brand_color`): `''` o un `#rrggbb`. Sin banner, tiñe
  como resplandor suave el recuadro superior de la tarjeta en el directorio.
  No tiñe la tarjeta entera y ningún texto va sobre ese color: la tarjeta es
  de JobIt y la marca es invitada (regla en `DESIGN.md`). En el panel se elige
  con un selector propio (saturación/brillo, tono, hex y sugerencias tomadas
  del logo y el banner en el navegador; nunca el selector del sistema).
- **Destacados** (`highlights`): hasta 3 textos de 1 a 24 caracteres, como
  pills separadas con Enter o comas en el panel. Con destacados, el chip principal de la tarjeta los
  muestra («JobIt, Cortex») y las ofertas abiertas quedan en la línea
  secundaria; sin destacados, el chip muestra las ofertas.

### Verificación del sitio (DNS TXT)

El sitio queda verificado mientras exista un registro TXT:

- **Nombre**: `_jobit.<dominio>` (por ejemplo `_jobit.acme.com`).
- **Valor**: `jobit-verify=<token>` (lo muestra el panel, con botón de copiar).

`POST /api/empresas/me/website/verify` consulta el DNS. Se re-verifica al
guardar, a pedido y cada 24 horas; si el registro se borra, la verificación se
cae. Cambiar el dominio pide un token nuevo.

**Qué bloquea mientras tanto** (verificación viva, no una marca): la cuenta
no aporta nada a lo público hasta estar lista —aprobada, con segundo paso y,
si cargó sitio, con el dominio verificado (`public_visible` en `companyView`,
y lo mismo en `buildEmployerDirectory`): sin logo, banner, bajada, tamaño,
color ni destacados, y sin publicar ofertas del panel. Pero tampoco oculta a
la empleadora: si tiene ofertas scrapeadas, sigue listada en el directorio y
su página `/empresas/<slug>` sale como empresa scrapeada, sin datos de la
cuenta (y sigue en el sitemap). Una cuenta sin ofertas scrapeadas no se lista
sola. Al terminar el alta con segundo paso, la pantalla de códigos de respaldo
recuerda el paso del TXT.

Los **códigos de respaldo** se pueden descargar (`.txt`), copiar (con
confirmación) e imprimir: la hoja lleva solo los códigos, la empresa y la
fecha (hoja de estilos de impresión en `BackupCodes.tsx`).

### Correos

Cada correo (facturación, contacto, soporte, recuperación) se confirma con un
enlace de un solo uso que vence a las 24 horas. El de recuperación es el alterno
al de contacto y es la salida para recuperar la cuenta. Los enlaces salen por
el proveedor de correo (Cloudflare Email Service o Resend); sin proveedor
configurado no se mandan y, con el correo apagado, el log lleva el correo
completo solo con `ADMIN_INSECURE_COOKIES=true` (desarrollo); en cualquier
otro caso, una línea sin destinatario ni cuerpo.

### Miembros

`POST /api/empresas/members { handle }` designa a un usuario de JobIt como parte
de la empresa. Es solo la designación: no entra al panel ni publica por estar
ahí.

## Métricas

`offer_daily` suma vistas, clics al aviso y postulaciones confirmadas por oferta
y por día: dice cuántas veces, nunca quién. Suben por el canal anónimo de
`/api/events` y solo para las publicadas acá. El embudo, la comparación con el
período anterior, el reporte CSV/XLSX y las alertas por correo están en
[`metricas-empresa.md`](metricas-empresa.md).

`GET /api/empresas/metrics?days=7|30|90` arma el Resumen:

- **Visitas a la empresa**, **publicaciones** y **postulaciones** en la ventana.
- **Serie diaria completa** (vistas y postulaciones), con los días en cero
  incluidos, que es lo que alimenta la gráfica.
- **Palabras clave**: las habilidades que nombran las publicaciones de la
  empresa, contadas con el catálogo de `worker/src/skills.ts` — la misma
  extracción que ya usa el informe de mercado. Es lo que después alimenta el
  recomendador.
- **Puestos más buscados**: los roles que la gente buscó en JobIt en la ventana,
  leídos de los eventos anónimos (`usage.ts`). Es un corte agregado: dice qué
  se busca, nunca quién.
- Los rankings de **más vistas** y **más postuladas**.

Ninguna de estas lecturas agrega una fila por persona: las visitas y las
postulaciones son contadores por oferta y por día, y lo buscado viene de las
búsquedas anónimas que ya se reciben.

## Probar en local

```bash
cp api/.env.example api/.env   # descomentá ADMIN_INSECURE_COOKIES y JOBIT_SECRET_KEY_FILE
bun -e 'await Bun.write("data/secret.key", Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"))'
bun run dev
```

Creá la empresa en `/empresas` (con su segundo paso), aprobala en `/admin` y
recién ahí publica. Los correos de verificación, sin proveedor de correo
configurado (Cloudflare Email Service o Resend) y con
`ADMIN_INSECURE_COOKIES=true`, quedan en la consola de la API con el enlace
para abrirlos a mano.
