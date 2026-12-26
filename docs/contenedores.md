# Contenedores

Cómo se separa JobIt en contenedores de Podman sin root, con una red interna
propia, y qué gana cada separación. La pregunta que ordena todo es: **si
alguien toma esta parte, ¿qué se lleva?**

- [Dónde estamos](#dónde-estamos)
- [Qué se lleva quien toma cada parte](#qué-se-lleva-quien-toma-cada-parte)
- [El plan completo](#el-plan-completo)
- [Qué no protege un solo servidor](#qué-no-protege-un-solo-servidor)
- [Etapa 1: la API y el MCP](#etapa-1-la-api-y-el-mcp)

## Dónde estamos

La configuración de la etapa 1 está en [`../deploy/podman/`](../deploy/podman/)
y **no corre en producción hasta que alguien haga el cambio a mano**. Mientras
tanto siguen valiendo las unidades de systemd de `deploy/`: la API, el MCP, el
scraper y las tareas diarias corren directo en el servidor, todos con el
usuario `jobit`.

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

| Contenedor      | Qué guarda                      | Con quién habla           | Internet                         | Etapa |
| --------------- | ------------------------------- | ------------------------- | -------------------------------- | ----- |
| `jobit-mcp`     | Nada                            | `jobit-api`               | No                               | 1     |
| `jobit-api`     | La base, sin la clave (desde 3) | Todos los de la red       | En la 1, sí. Desde la 2, no.     | 1     |
| `jobit-proxy`   | La lista de dominios            | Recibe de `jobit-api`     | Solo los dominios de la lista    | 2     |
| `jobit-lector`  | Nada                            | Recibe de `jobit-api`     | Sí, salvo direcciones internas   | 2     |
| `jobit-claves`  | La clave de cifrado             | Recibe de `jobit-api`     | No                               | 3     |
| `jobit-scraper` | Las ofertas que trajo           | Nadie: deja `jobs.json`   | Sí, en una red aparte            | 4     |
| Purga y alertas | Nada propio                     | La base; alertas, `proxy` | Purga, ninguna. Alertas, `proxy` | 4     |

**Etapa 2, cerrar la salida.** Una red interna no llega a internet, y la API
necesita correo, IA y pagos. La salida pasa a ser un proxy que solo deja llegar
a esta lista:

- `api.cloudflare.com` y `<equipo>.cloudflareaccess.com`
- `api.resend.com`
- `api.anthropic.com` y `api.elevenlabs.io`
- `api.dlocalgo.com`
- `treg.to`
- `oauth2.googleapis.com` y `searchconsole.googleapis.com`
- `cotizaciones.bcu.gub.uy`

`fetch` de Bun respeta `HTTPS_PROXY`, así que esos pedidos no cambian. Lo que sí
necesita código es lo que va a cualquier sitio: el lector de enlaces
(`link-reader.ts`), los logos (`logo.ts`) y la verificación de dominio por DNS
(`website.ts`). El lector se conecta directo a la IP que ya revisó y no pasa por
un proxy, así que se muda a su propio contenedor, sin datos.

Una lista de dominios frena que alguien mande la base a su propio servidor. No
frena que la mande a una cuenta suya en un servicio que sí está en la lista.

**Etapa 3, separar los datos de la clave.** Un servicio chico guarda la clave y
descifra de a un dato por pedido, con tope y registro. Quien se lleva la base se
lleva texto cifrado; quien toma la API tiene que pedir de a uno, y eso se ve y
se corta. Con una clave por empresa, además, un robo queda acotado a las
empresas que alcanzó a pedir. En la misma etapa las postulaciones pasan a una
base propia. Hoy están atadas a `offers` y `users` en la misma base, así que es
una migración de datos reales, con respaldo y ensayo antes.

**Etapa 4, el resto de los procesos.** El scraper lee páginas de terceros y no
necesita ningún dato de JobIt: va en su contenedor, en otra red, y solo deja
`jobs.json`.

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
| `jobit-salida.network`  | La red con internet. Hoy, solo para la API.                                                                      |
| `jobit-api.container`   | La API: código de solo lectura, escribe en `data/` y `worker/output/`. Mismo puerto que antes, `127.0.0.1:3200`. |
| `jobit-mcp.container`   | El MCP: solo su código. Mismo puerto que antes, `127.0.0.1:3301`.                                                |
| `verificar.sh`          | Comprueba en el servidor que el aislamiento sea el que dice esta página. Solo lee.                               |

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

Estos comandos solo leen:

```bash
podman --version
systemctl is-active jobit-api jobit-mcp
systemctl is-active jobit-scrape jobit-alerts jobit-purge
free -m
df -h /var/lib
getent passwd jobit
cat /etc/subuid /etc/subgid
sudo -u jobit test -r /srv/jobit/api/.env && echo legible
sudo grep -cE "^[A-Z_]+=[\"']" /srv/jobit/api/.env
sudo stat -c '%A %U %n' /srv/jobit/data
stat -c '%A %U %n' /srv/jobit /srv/jobit/mcp /srv/jobit/node_modules
```

| Resultado                                               | Qué significa                                                                                                                            |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Podman 4.9 o más                                        | Sirve. Está probado con 4.9.3 y 5.7.0.                                                                                                   |
| `jobit-scrape`, `-alerts` o `-purge` en `active`        | Hay una tarea corriendo: esperar a que termine.                                                                                          |
| Menos de 200 MB en `available`                          | No cambiar todavía. Podman suma unos 50 MB a lo que ya usan la API y el MCP.                                                             |
| La carpeta de `jobit` es `/srv/jobit`                   | Hay que cambiarla (paso 1). Podman guarda ahí sus imágenes y el rsync del deploy, que lleva `--delete`, las borraría.                    |
| `jobit` no aparece en `/etc/subuid`                     | Hay que darle un rango (paso 1) que no se pise con los que ya están.                                                                     |
| No dice `legible`                                       | Podman lee ese archivo como `jobit`, no como root: `sudo chown jobit:jobit /srv/jobit/api/.env`, con modo 600.                           |
| El conteo de comillas no es 0                           | Podman deja las comillas adentro del valor y las claves no andarían. Sacarlas de `api/.env`: systemd lee igual los valores sin comillas. |
| `data` termina en `r-x`                                 | Cualquier usuario del servidor puede entrar a esa carpeta. Lo cierra el paso 1.                                                          |
| `/srv/jobit`, `mcp` o `node_modules` no terminan en `x` | El MCP corre con un usuario sin nombre y no podría leer su código: `sudo chmod o+x /srv/jobit` y `sudo chmod -R o+rX` a las otras dos.   |

### El cambio

Hace falta un respaldo de la base antes de empezar ([`database.md`](database.md#respaldo)).
Son dos cortes: uno de segundos y otro mientras arrancan los contenedores.

**1. Preparar el usuario.** `usermod` no cambia la carpeta de un usuario con
procesos abiertos, por eso se frena todo un momento.

```bash
sudo systemctl stop jobit-scrape.timer jobit-alerts.timer jobit-purge.timer
sudo systemctl stop jobit-mcp jobit-api
sudo install -d -o jobit -g jobit -m 700 /var/lib/jobit
sudo usermod -d /var/lib/jobit jobit
sudo chmod o-rwx /srv/jobit/data
sudo systemctl start jobit-api jobit-mcp
sudo systemctl start jobit-scrape.timer jobit-alerts.timer jobit-purge.timer
sudo usermod --add-subuids 300000-365535 --add-subgids 300000-365535 jobit
```

Solo se vuelven a prender los timers que ya estaban en uso.

**2. Instalar los contenedores**, con lo de siempre todavía andando. El paso 3
va enseguida: si el servidor se reinicia entre los dos, las dos formas pelean
por el mismo puerto.

```bash
sudo loginctl enable-linger jobit
sudo systemctl start user@$(id -u jobit)
dir=/etc/containers/systemd/users/$(id -u jobit)
sudo mkdir -p "$dir"
sudo cp /srv/jobit/deploy/podman/*.container /srv/jobit/deploy/podman/*.network "$dir/"
imagen=$(sudo sed -n 's/^Image=//p' "$dir/jobit-api.container")
cd / && sudo -u jobit env HOME=/var/lib/jobit XDG_RUNTIME_DIR=/run/user/$(id -u jobit) podman pull "$imagen"
sudo systemctl --user -M jobit@ daemon-reload
```

**3. Pasar de uno a otro y comprobar.**

```bash
sudo systemctl disable --now jobit-mcp jobit-api
sudo systemctl --user -M jobit@ start jobit-api jobit-mcp
curl -fsS http://127.0.0.1:3200/ready
sudo /srv/jobit/deploy/podman/verificar.sh
```

**4. Dejar que el deploy los reinicie.** Con `visudo`, sumar a la regla del
usuario del runner:

```
/bin/systemctl --user -M jobit@ restart jobit-api, /bin/systemctl --user -M jobit@ restart jobit-mcp
```

Los logs quedan en `sudo journalctl _SYSTEMD_USER_UNIT=jobit-api.service`.

### Volver atrás

Los datos no cambiaron de lugar ni de dueño, así que volver es prender lo de
antes:

```bash
sudo systemctl --user -M jobit@ stop jobit-mcp jobit-api
sudo rm /etc/containers/systemd/users/$(id -u jobit)/jobit-*
sudo systemctl --user -M jobit@ daemon-reload
sudo systemctl enable --now jobit-api jobit-mcp
```
