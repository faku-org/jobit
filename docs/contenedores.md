# Contenedores

Cómo se separa JobIt en contenedores de Podman sin root, con una red interna
propia, y qué gana cada separación. La pregunta que ordena todo es: **si
alguien toma esta parte, ¿qué se lleva?**

- [Dónde estamos](#dónde-estamos)
- [Qué se lleva quien toma cada parte](#qué-se-lleva-quien-toma-cada-parte)
- [El plan completo](#el-plan-completo)
- [Qué no protege un solo servidor](#qué-no-protege-un-solo-servidor)
- [Etapa 1: la API y el MCP](#etapa-1-la-api-y-el-mcp)
- [Etapa 2: cerrar la salida](#etapa-2-cerrar-la-salida)
- [Etapa 3, paso a: la clave aparte](#etapa-3-paso-a-la-clave-aparte)
- [Etapa 4: las tareas diarias](#etapa-4-las-tareas-diarias)

## Dónde estamos

**Las etapas 1, 2 y 4 corren en producción**: la API y el MCP desde el 26 de
diciembre de 2026, la purga y las alertas desde el 28, y el cierre de la salida
de la API desde el 29. Todos son contenedores del usuario `jobit`, con la
configuración de [`../deploy/podman/`](../deploy/podman/). Las unidades de
systemd de `deploy/` quedan para volver atrás y para instalaciones sin
contenedores. Falta la etapa 3, separar los datos de la clave: su primer paso
está programado y **no está aplicado** (ver
[etapa 3, paso a](#etapa-3-paso-a-la-clave-aparte)).

- **Alertas a empresas**: el contenedor está instalado con el timer apagado, así
  que hoy no salen esos correos (ver
  [etapa 4](#etapa-4-las-tareas-diarias)).
- **Scrapeo**: corre en la PC y sube el resultado. En el servidor no se corre,
  así que no tiene contenedor (ver "Agenda" en [`worker.md`](worker.md)).

El deploy funciona con las dos formas: mira cuál está habilitada y reinicia esa.

## Qué se lleva quien toma cada parte

| Si toman…   | Sin contenedores                                                      | Con la etapa 1                                                                           | Con el plan completo                                                                                 |
| ----------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| El MCP      | Lo que pueda leer el usuario `jobit`: la base, la clave y `api/.env`. | Las ofertas públicas. No ve los datos ni los secretos y no tiene internet.               | Igual.                                                                                               |
| La API      | Todo lo de JobIt, y puede conectarse a las otras apps del servidor.   | **Todo lo de JobIt, igual que antes.** Deja de ver los archivos y puertos de otras apps. | Lo que pida mientras esté adentro, con tope y registro. No se lleva la clave ni sale a donde quiera. |
| El scraper  | Lo mismo que el MCP.                                                  | Igual que antes: sigue afuera.                                                           | Las ofertas que trajo. No ve los datos.                                                              |
| El servidor | Todo.                                                                 | Todo.                                                                                    | Todo lo que viva en ese servidor.                                                                    |

La etapa 1 **no protege los datos de quien se postula si entran por la API**:
la base y la clave que la descifra siguen en el mismo contenedor. Eso lo
cambian las etapas 2 y 3, que necesitan código.

## El plan completo

```mermaid
flowchart LR
  internet((Internet)) --> nginx[nginx del servidor]
  nginx --> api[jobit-api]
  nginx --> mcp[jobit-mcp]
  subgraph interna [Red interna, sin internet]
    mcp --> api
    api --> claves[jobit-claves]
    api --> proxy[jobit-proxy]
    api --> lector[jobit-lector]
  end
  proxy --> permitidos((Correo, IA, pagos))
  lector --> sitios((Sitios enlazados))
  scraper[jobit-scraper] --> portales((Portales de empleo))
  scraper -. jobs.json .-> api
```

| Contenedor      | Qué guarda                      | Con quién habla         | Internet                       | Etapa |
| --------------- | ------------------------------- | ----------------------- | ------------------------------ | ----- |
| `jobit-mcp`     | Nada                            | `jobit-api`             | No                             | 1     |
| `jobit-api`     | La base, sin la clave (desde 3) | Todos los de la red     | En la 1, sí. Desde la 2, no.   | 1     |
| `jobit-proxy`   | La lista de dominios            | Recibe de `jobit-api`   | Solo los dominios de la lista  | 2     |
| `jobit-lector`  | Nada                            | Recibe de `jobit-api`   | Sí, salvo direcciones internas | 2     |
| `jobit-claves`  | La clave (no es un contenedor)  | Recibe de `jobit-api`   | No                             | 3     |
| `jobit-scraper` | Las ofertas que trajo           | Nadie: deja `jobs.json` | Sí, en una red aparte          | 4     |
| `jobit-purge`   | Nada propio                     | La base                 | No tiene red                   | 4     |
| `jobit-alerts`  | Nada propio                     | La base y el correo     | Sí. Desde la 2, por `proxy`.   | 4     |

**Etapa 2, cerrar la salida.** La API queda solo en redes internas. Lo que va a
servicios conocidos sale por un proxy con una lista de dominios, y lo que va a
cualquier sitio lo hace un lector sin datos (ver
[etapa 2](#etapa-2-cerrar-la-salida)).

**Etapa 3, separar los datos de la clave.** Un servicio chico guarda la clave y
solo abre las postulaciones con un pase que sale del segundo paso o la contraseña
del dueño; además pone topes, se traba y avisa. Tomar la API deja de alcanzar
para leer lo guardado. El diseño, con lo que no protege, está en
[`claves.md`](claves.md).

**Etapa 4, el resto de los procesos.** La purga y las alertas van cada una en su
contenedor. El scraper lee páginas de terceros y no necesita ningún dato de
JobIt: si alguna vez vuelve al servidor, va en su contenedor, en otra red, y
solo deja `jobs.json`. Hoy corre en la PC.

**Etapa 5, construir afuera del servidor.** El deploy corre con permisos del
servidor, por encima de cualquier contenedor. Instalar dependencias, probar y
compilar en una máquina de GitHub, y que el servidor solo baje el resultado
fijado por digest, saca del servidor la parte que ejecuta código de terceros.

## Qué no protege un solo servidor

Los contenedores comparten el kernel, el disco y al administrador. No alcanzan
contra:

- una falla del kernel que permita salir del contenedor y tomar root;
- quien entre como administrador, por SSH o por el panel del proveedor;
- quien controle lo que se despliega;
- otra app del mismo servidor que llegue a root;
- el proveedor, o una orden judicial al proveedor: tiene el disco y la memoria.

Un segundo servidor hace falta para tres cosas, en este orden:

1. **Respaldos afuera**, cifrados, con la clave guardada en otro lado. Un
   respaldo que lleva la base y la clave juntas vale lo mismo que la base sin
   cifrar.
2. **El servicio de claves.** Con la clave en otra máquina, tomar entero el
   servidor de la web no alcanza para llevarse los datos en claro de una vez.
3. **Los datos de quien se postula**, si algún día se justifica el costo.

## Etapa 1: la API y el MCP

### Cómo está armado

| Archivo                 | Qué es                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `jobit-interna.network` | La red interna, sin ruta a internet.                                                                             |
| `jobit-salida.network`  | La red con internet: solo para el proxy y el lector.                                                             |
| `jobit-api.container`   | La API: código de solo lectura, escribe en `data/` y `worker/output/`. Mismo puerto que antes, `127.0.0.1:3200`. |
| `jobit-mcp.container`   | El MCP: solo su código. Mismo puerto que antes, `127.0.0.1:3301`.                                                |
| `verificar.sh`          | Comprueba en el servidor que el aislamiento sea el que dice esta página. Solo lee.                               |
| `cambiar.sh`            | Revisa, hace el cambio o lo vuelve atrás.                                                                        |

Son archivos de [Quadlet](https://docs.podman.io/en/latest/markdown/podman-systemd.unit.5.html):
systemd los convierte en servicios del usuario `jobit`. La imagen solo trae Bun,
fijada por digest; el código se monta desde `/srv/jobit`, así que el deploy sigue
siendo el mismo rsync. nginx no cambia y los datos no se mueven.

Los archivos van en `/etc/containers/systemd/users/`, que es de root: quien tome
`jobit` no puede reescribir su propio encierro.

El workflow [`contenedores.yml`](../.github/workflows/contenedores.yml) hace esta
misma instalación en una máquina descartable de GitHub y corre `verificar.sh` en
cada PR que toque algo de esto.

### Antes de cambiar

```bash
sudo deploy/podman/cambiar.sh --revisar
```

Solo lee, y muestra nombres de variables pero nunca sus valores. Cada línea que
empieza con `NO` hay que resolverla antes. Las que no se explican solas:

| Qué revisa                                | Por qué                                                                                                                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `jobit` puede leer `api/.env`             | Podman lo lee como `jobit`, no como root. Tiene que ser suyo, con modo 600.                                                                                                        |
| No hay valores entre comillas             | Podman deja las comillas adentro del valor y las claves no andarían. systemd lee igual los valores sin comillas.                                                                   |
| Nada apunta a otras apps de este servidor | Adentro del contenedor, `127.0.0.1` es el propio contenedor. Un `REDIS_URL` local, por ejemplo, dejaría de andar.                                                                  |
| La configuración queda igual              | En systemd, `api/.env` gana sobre la unidad; en Podman es al revés. Una variable puesta en los dos lados con distinto valor cambiaría sin avisar, y con `DB_FILE` sería otra base. |

### El cambio

```bash
sudo deploy/podman/cambiar.sh --hacer
```

Conviene correrlo desde una copia de `deploy/podman/` que no toque el deploy.
Hace esto, y **si algo falla vuelve atrás solo**:

1. **Revisa** lo de arriba y no sigue si algo no da.
2. **Respalda la base** en `/var/lib/jobit/respaldos/` y comprueba la copia. La
   clave no se copia ni se toca.
3. **Prepara el usuario**, con un corte de segundos. Su carpeta pasa a
   `/var/lib/jobit`: Podman guarda ahí sus imágenes y en `/srv/jobit` las
   borraría el rsync del deploy, que lleva `--delete`. Cierra `data/` para los
   demás usuarios y le da a `jobit` un rango de usuarios que no pisa a ninguno
   de los que ya están en `/etc/subuid`.
4. **Instala los contenedores** con lo de siempre todavía andando.
5. **Pasa de uno a otro**, con un segundo corte mientras arrancan.
6. **Comprueba** que contesten y corre `verificar.sh`.

**Dejar que el deploy los reinicie.** El runner corre como `deploy` y su
`sudo` pasa por `deploy-sudo`, que no admite `systemctl --user`. Cuando los
contenedores existen, el deploy instala `deploy/podman/jobit-quadlet-restart@.service`
en `/etc/systemd/system/` y reinicia `jobit-quadlet-restart@jobit-api.service` y
`jobit-quadlet-restart@jobit-mcp.service`: una unidad oneshot que corre como root
y le pide el reinicio al manager del usuario `jobit`.

Los logs quedan en `sudo journalctl _SYSTEMD_USER_UNIT=jobit-api.service`.

### Volver atrás

Los datos no cambiaron de lugar ni de dueño, así que volver es prender lo de
antes:

```bash
sudo deploy/podman/cambiar.sh --volver
```

## Etapa 2: cerrar la salida

### Cómo está armado

| Archivo                      | Qué es                                                                       |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `jobit-proxy.container`      | Proxy de salida: solo `CONNECT` al puerto 443 de los dominios de la lista.   |
| `jobit-lector.container`     | Lee páginas, imágenes y registros TXT de sitios ajenos. Sin datos ni claves. |
| `jobit-api-proxy.network`    | Red interna entre la API y el proxy.                                         |
| `jobit-alerts-proxy.network` | Red interna entre las alertas y el proxy.                                    |
| `jobit-api-lector.network`   | Red interna entre la API y el lector.                                        |

La API y las alertas usan el proxy por `HTTPS_PROXY`, que `fetch` de Bun
respeta. La API usa el lector por `LECTOR_URL`; sin esa variable (desarrollo, o
sin contenedores) lee los sitios ella misma, como antes. El lector usa la misma
protección contra SSRF que tenía la API: rechaza direcciones privadas, de
loopback, link-local y de metadatos.

El proxy y el lector corren cada uno con un UID que no es el de `jobit`, con el
código de solo lectura, y sin ver `data/` ni `api/.env`. Del `.env` al proxy
solo le llega `CF_ACCESS_TEAM_DOMAIN`. Los dos se reinician cuando se reinicia
la API, así que el deploy les pasa el código nuevo.

### La lista de dominios

Está en [`../api/src/egress-proxy.ts`](../api/src/egress-proxy.ts):

- `api.anthropic.com` y `api.elevenlabs.io`
- `api.cloudflare.com` y `<equipo>.cloudflareaccess.com`
- `api.dlocalgo.com` y `api-sbx.dlocalgo.com` (la de prueba, que se usa si no
  está `DLOCALGO_BASE_URL`)
- `api.indexnow.org`
- `api.resend.com`
- `cotizaciones.bcu.gub.uy`
- `oauth2.googleapis.com` y `searchconsole.googleapis.com`
- `treg.to`

**Un servicio externo nuevo hay que sumarlo acá**; si no, en el servidor no
contesta. `--revisar-salida` frena si `api/.env` apunta a un dominio que no está.
Cada pedido rechazado queda en el registro del proxy.

### Lo que no frena

- Que alguien que tomó la API mande datos a una cuenta suya en un servicio que
  está en la lista.
- Que los mande a su propio servidor **a través del lector**, que visita
  cualquier sitio público: es su trabajo. El tope de 120 pedidos por minuto lo
  hace más lento, no lo impide.

Lo que sí cambia: la API ya no abre conexiones a donde quiera, así que no se
puede usar para una consola remota ni para volcar la base de una sola vez.

### Aplicarla

Primero el código tiene que estar en `/srv/jobit` (release a `main` y deploy).
Después, desde una copia de `deploy/` entera, que no toque el deploy:

```bash
sudo deploy/podman/cambiar.sh --revisar-salida   # solo lee
sudo deploy/podman/cambiar.sh --salida           # cambia y comprueba
sudo deploy/podman/cambiar.sh --volver-salida    # vuelve atrás
```

`--salida` guarda las unidades actuales en `/etc/containers/jobit-antes-salida`,
instala las nuevas, reinicia la API (unos segundos sin contestar), corre
`verificar.sh` y **vuelve atrás solo si algo falla**. Una instalación nueva con
`--hacer` ya queda así.

```bash
sudo journalctl _SYSTEMD_USER_UNIT=jobit-proxy.service -n 20
```

## Etapa 3, paso a: la clave aparte

Hoy la clave está en `data/`, al lado de la base, y la API lee las dos. Con este
paso la clave pasa a `jobit-claves`: un proceso con su propio usuario, sin red y
sin ver la base. La API le pide que cifre o descifre un dato por vez, con un
[tope por tipo](claves.md#topes-traba-y-aviso).

**Qué gana:** quien tome la API ya no se lleva la clave ni puede descifrar una
copia de la base en otro lado. **Qué no gana:** mientras esté adentro puede pedir
datos hasta el tope. Eso lo cambian los pasos 3b a 3d.

| Archivo                       | Qué es                                                  |
| ----------------------------- | ------------------------------------------------------- |
| `../api/src/claves-server.ts` | El servicio. Se copia a `/usr/local/lib/jobit-claves/`. |
| `claves/jobit-claves.service` | Su unidad de systemd, encerrada.                        |
| `claves/jobit-claves.conf`    | La carpeta del socket.                                  |
| `claves/10-claves.conf`       | Lo que se le suma a `jobit-api.container`.              |

No cambia ningún dato: es la misma clave y el mismo formato. La clave queda en
`/var/lib/jobit-claves/secret.key` y desaparece de `data/`.

### Sacar la clave de la API

Antes: el código tiene que estar en producción (release y deploy). Se corre desde
una copia del repo entero que no sea `/srv/jobit`, porque de ahí sale el código
del servicio:

```bash
sudo deploy/podman/cambiar.sh --revisar-claves   # solo lee y dice si se puede
sudo deploy/podman/cambiar.sh --claves           # cambia y comprueba
sudo deploy/podman/cambiar.sh --volver-claves    # vuelve atrás
```

`--claves` hace esto, y **vuelve atrás solo si algo falla**:

1. Instala el servicio con una copia de la clave.
2. Comprueba que el servicio descifra todo lo que hay.
3. Reinicia la API para que lo use (unos segundos sin contestar).
4. Recién entonces borra `data/secret.key` y corre `verificar.sh`.

El deploy no actualiza el código del servicio. Para cambiarlo, desde una copia
nueva: `--volver-claves` y `--claves`.

Si `jobit-claves` está caído, lo que necesita descifrar contesta con error 503,
`/ready` falla y la API no arranca. Para mirarlo:

```bash
sudo systemctl status jobit-claves
sudo journalctl -u jobit-claves -n 50
```

## Etapa 4: las tareas diarias

| Contenedor     | Ve de `data/`                 | Red                       | Variables                  |
| -------------- | ----------------------------- | ------------------------- | -------------------------- |
| `jobit-purge`  | La base                       | Ninguna                   | `DB_FILE`                  |
| `jobit-alerts` | La base y el token del correo | Solo el proxy, sin la API | `DB_FILE` y las del correo |

Ninguna de las dos ve la clave de cifrado: la purga solo borra y las direcciones
de aviso de las empresas no van cifradas. Las dos corren como `jobit`, porque
escriben la base, con el código de solo lectura y sin capacidades.

Las alertas no comparten red con la API. Si la compartieran le llegarían directo
al puerto 3200, salteando nginx, y la API le cree el `X-Forwarded-For` a quien le
habla, así que se podría esquivar el límite de pedidos. Por eso tienen su propia
red hasta el proxy, con `isolate=strict`, y `verificar.sh` prueba por nombre y
por IP.

SQLite necesita la carpeta entera de la base, así que `data/` se monta y lo demás
se **tapa** en cada unidad (`--security-opt=mask`), incluido `api/.env`, que
viene dentro de `api/`. Es una lista: **un archivo nuevo en `data/` hay que
sumarlo en las dos unidades**. `--revisar-tareas` y `verificar.sh` frenan si
queda alguno a la vista, pero solo cuando se corren.

Las alertas reciben las variables del correo, que cada corrida saca de `api/.env`
a un archivo en memoria.

Los timers son los mismos archivos de `deploy/`, instalados para el usuario
`jobit`. El del servidor se apaga antes de prender el otro.

### Pasar las tareas

Desde una copia de `deploy/` entera, que no toque el deploy:

```bash
sudo deploy/podman/cambiar.sh --revisar-tareas   # solo lee
sudo deploy/podman/cambiar.sh --tareas           # cambia y comprueba
sudo deploy/podman/cambiar.sh --volver-tareas    # vuelve atrás
```

`--tareas` prende para `jobit` los timers que estaban prendidos en el servidor y
deja apagados los demás. Con `--con-alertas` prende además las alertas, que
mandan correos a las empresas. Para prenderlas después:

```bash
sudo systemctl --user -M jobit@ enable --now jobit-alerts.timer
```

Si algo falla, vuelve atrás solo. Corre la purga una vez para probarla (borra lo
mismo que cada noche); las alertas no las corre.

```bash
sudo systemctl --user -M jobit@ list-timers 'jobit-*'
sudo journalctl _SYSTEMD_USER_UNIT=jobit-purge.service -n 20
```

El deploy no instala las unidades: un cambio en un `.container` se aplica a mano,
con `--volver-tareas` y `--tareas`.
