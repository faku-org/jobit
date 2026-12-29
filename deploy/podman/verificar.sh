#!/usr/bin/env bash
# Comprueba que los contenedores de JobIt estén tan encerrados como dice
# docs/contenedores.md. No cambia datos, no reinicia nada y no muestra secretos.
# Si las tareas diarias están en contenedores, crea una copia de prueba de cada
# una (con `sleep` en vez de la tarea), la mira por dentro y la borra.
#
#   sudo deploy/podman/verificar.sh
#
# Sale con 1 si algo no se cumple.
set -uo pipefail

USUARIO=jobit
RAIZ=/srv/jobit
fallas=0
PERMITIDAS='MAIL_PROVIDER|MAIL_FROM|RESEND_API_KEY|CLOUDFLARE_ACCOUNT_ID|CLOUDFLARE_EMAIL_TOKEN|CLOUDFLARE_EMAIL_TOKEN_FILE|PUBLIC_ORIGIN'

bien() { echo "bien   $1"; }
mal() {
  echo "MAL    $1"
  fallas=$((fallas + 1))
}
# comprobar "<qué se espera>" <comando...>: bien si el comando termina en 0.
comprobar() {
  local texto=$1
  shift
  if "$@" > /dev/null 2>&1; then bien "$texto"; else mal "$texto"; fi
}

if [ "$(id -u)" -ne 0 ]; then
  echo "Hay que correrlo con sudo: mira procesos y permisos de $USUARIO." >&2
  exit 2
fi
uid=$(id -u "$USUARIO") || exit 2
cd / || exit 2

como_jobit() {
  sudo -u "$USUARIO" env HOME="$(getent passwd "$USUARIO" | cut -d: -f6)" \
    XDG_RUNTIME_DIR="/run/user/$uid" "$@"
}
en() {
  local contenedor=$1
  shift
  como_jobit podman exec "$contenedor" "$@"
}
# El código HTTP que ve un contenedor al pedir una URL, o "nada" si no llega.
pedir='const r = await fetch(process.argv[1], { signal: AbortSignal.timeout(4000), redirect: "manual" }).catch(() => null); console.log(r ? r.status : "nada")'
desde() { en "$1" bun -e "$pedir" "$2" 2> /dev/null; }
# "si" si abre una conexión TCP directa, sin pasar por ningún proxy.
conectar='const s = require("node:net").connect(Number(process.argv[2]), process.argv[1]); const fin = (r) => { console.log(r); process.exit() }; s.on("connect", () => fin("si")); s.on("error", () => fin("nada")); setTimeout(() => fin("nada"), 4000)'
abre() { en "$1" bun -e "$conectar" "$2" "$3" 2> /dev/null; }
# El código con que el proxy contesta un pedido de túnel a host:443.
tunelar='const s = require("node:net").connect(3128, "jobit-proxy", () => s.write("CONNECT " + process.argv[1] + ":443 HTTP/1.1\r\n\r\n")); const fin = (r) => { console.log(r); process.exit() }; s.once("data", (d) => fin(String(d).split(" ")[1])); s.on("error", () => fin("nada")); setTimeout(() => fin("nada"), 8000)'
tunel() { en "$1" bun -e "$tunelar" "$2" 2> /dev/null; }
# Lo que el lector dice de una URL: la razón por la que no la leyó, o "leida".
leer='const r = await fetch("http://jobit-lector:3310/page", { method: "POST", body: JSON.stringify({ url: process.argv[1] }) }).then((r) => r.json()).catch(() => null); console.log(r ? (r.ok ? "leida" : r.reason) : "nada")'
ips_de() {
  como_jobit podman inspect --format '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' "$1"
}
# Lo que un contenedor que sale por el proxy puede y no puede.
salida_cerrada() {
  local c=$1 quien=$2
  comprobar "$quien sale por el proxy a un dominio de la lista" \
    test "$(tunel "$c" api.resend.com)" = 200
  comprobar "$quien no sale a un dominio de fuera de la lista" \
    test "$(tunel "$c" example.com)" = 403
  comprobar "$quien no sale a una IP por el proxy" test "$(tunel "$c" 1.1.1.1)" = 403
  comprobar "$quien no sale directo a internet" test "$(abre "$c" 1.1.1.1 443)" = nada
  comprobar "$quien: fetch usa el proxy" test "$(desde "$c" https://api.resend.com/)" != nada
  comprobar "$quien: fetch no llega a un dominio de fuera" \
    test "$(desde "$c" https://example.com/)" = nada
}
uid_afuera() {
  local pid
  pid=$(como_jobit podman inspect --format '{{.State.Pid}}' "$1") || return 1
  awk '/^Uid:/ { print $2 }' "/proc/$pid/status"
}

# Sin esto, todo lo de abajo que espera un "no llega" daría bien por estar caído.
for contenedor in jobit-api jobit-mcp jobit-proxy jobit-lector; do
  if [ "$(como_jobit podman inspect --format '{{.State.Running}}' "$contenedor" 2> /dev/null)" != true ]; then
    mal "$contenedor está corriendo"
    exit 1
  fi
done

UNIDADES=/etc/containers/systemd/users/$uid
# Con jobit-claves (cambiar.sh --claves) la API no tiene la clave.
claves=
[ -e "$UNIDADES/jobit-api.container.d/10-claves.conf" ] && claves=si

comprobar "la API contesta en 127.0.0.1:3200" curl -fsS -m 5 http://127.0.0.1:3200/ready
comprobar "el MCP contesta en 127.0.0.1:3301" curl -fsS -m 5 http://127.0.0.1:3301/health
comprobar "el MCP llega a la API" test "$(desde jobit-mcp http://jobit-api:3200/ready)" = 200
# El lector sí sale: es el control de que las pruebas de abajo miden el encierro
# y no un servidor sin red.
comprobar "el lector tiene internet" test "$(abre jobit-lector 1.1.1.1 443)" = si
comprobar "el MCP no tiene internet" test "$(abre jobit-mcp 1.1.1.1 443)" = nada
salida_cerrada jobit-api "la API"
# Una consulta de DNS también saca datos.
comprobar "la API no resuelve nombres de afuera" test "$(en jobit-api bun -e \
  'console.log(await require("node:dns").promises.resolve4("example.com").then(() => "si", () => "nada"))' \
  2> /dev/null)" = nada
if grep -q '^EMBEDDER_URL=' "$RAIZ/api/.env"; then
  comprobar "la API llega al embedder" test "$(desde jobit-api \
    "$(sed -n 's/^EMBEDDER_URL=//p' "$RAIZ/api/.env" | tail -1)")" != nada
fi

comprobar "la API llega al lector" test "$(desde jobit-api http://jobit-lector:3310/health)" = 200
for url in http://127.0.0.1/ http://169.254.169.254/ http://10.0.0.1/; do
  comprobar "el lector no lee $url" \
    test "$(en jobit-api bun -e "$leer" "$url" 2> /dev/null)" = private
done
# Con el lector o el proxy a mano, el MCP tendría internet.
for par in jobit-lector:3310 jobit-proxy:3128; do
  for destino in ${par%:*} $(ips_de "${par%:*}"); do
    comprobar "el MCP no llega a ${par%:*} por $destino" \
      test "$(abre jobit-mcp "$destino" "${par#*:}")" = nada
  done
done
for contenedor in jobit-proxy jobit-lector; do
  comprobar "$contenedor no ve los datos ni api/.env" \
    en "$contenedor" sh -c "test ! -e $RAIZ/data && test ! -e $RAIZ/api/.env"
  otro=$(uid_afuera "$contenedor")
  comprobar "$contenedor corre con un UID que no es root ni $USUARIO (${otro:-?})" \
    test "${otro:-0}" -ne 0 -a "${otro:-0}" -ne "$uid"
done
comprobar "el MCP no ve los datos" en jobit-mcp test ! -e "$RAIZ/data"
comprobar "el MCP no ve api/.env" en jobit-mcp test ! -e "$RAIZ/api"
comprobar "la API no ve worker/.env" en jobit-api test ! -e "$RAIZ/worker/.env"

mcp=$(uid_afuera jobit-mcp)
comprobar "el MCP corre con un UID que no es root ni $USUARIO (${mcp:-?})" \
  test "${mcp:-0}" -ne 0 -a "${mcp:-0}" -ne "$uid"
comprobar "la API corre como $USUARIO, no como root" test "$(uid_afuera jobit-api)" = "$uid"

for contenedor in jobit-api jobit-mcp jobit-proxy jobit-lector; do
  comprobar "$contenedor no puede escribir su propio código" \
    en "$contenedor" sh -c '! touch /srv/jobit/package.json && ! touch /usr/local/bin/x'
done

if [ -n "$claves" ]; then
  socket=/run/jobit-claves/claves.sock
  comprobar "jobit-claves está corriendo" systemctl is-active --quiet jobit-claves
  comprobar "la clave está donde la lee jobit-claves" test -s /var/lib/jobit-claves/secret.key
  comprobar "la clave no está en los datos" test ! -e "$RAIZ/data/secret.key"
  comprobar "$USUARIO no puede leer la clave" \
    sudo -u "$USUARIO" test ! -r /var/lib/jobit-claves/secret.key
  comprobar "$USUARIO no puede cambiar el código de jobit-claves" sudo -u "$USUARIO" \
    sh -c 'test ! -w /usr/local/lib/jobit-claves && test ! -w /usr/local/lib/jobit-claves/claves.ts'
  comprobar "la API no ve la carpeta de la clave" en jobit-api test ! -e /var/lib/jobit-claves
  pid=$(systemctl show -p MainPID --value jobit-claves)
  comprobar "jobit-claves no tiene ninguna red" \
    test "$(sed -n '3,$s/:.*//p' "/proc/$pid/net/dev" | tr -d ' \n')" = lo
  otro=$(awk '/^Uid:/ { print $2 }' "/proc/$pid/status")
  comprobar "jobit-claves corre con un usuario propio (${otro:-?})" \
    test "${otro:-0}" -ne 0 -a "${otro:-0}" -ne "$uid"
  comprobar "la API llega a jobit-claves" test "$(en jobit-api bun -e \
    'const r = await fetch("http://claves/salud", { unix: process.argv[1], signal: AbortSignal.timeout(4000) }).catch(() => null); console.log(r ? r.status : "nada")' \
    "$socket" 2> /dev/null)" = 200
  for contenedor in jobit-mcp jobit-proxy jobit-lector; do
    comprobar "$contenedor no ve jobit-claves" en "$contenedor" test ! -e /run/jobit-claves
  done
fi

# Las tareas diarias terminan enseguida: para mirarlas por dentro se levanta una
# copia de la unidad instalada que solo duerme.
de_jobit() { systemctl --user -M "$USUARIO@" "$@"; }
pruebas=()
sacar_pruebas() {
  local copia
  [ "${#pruebas[@]}" -gt 0 ] || return 0
  for copia in "${pruebas[@]}"; do
    de_jobit stop "$copia" 2> /dev/null
    rm -f "${UNIDADES:?}/${copia:?}.container"
  done
  de_jobit daemon-reload
  pruebas=()
}
trap sacar_pruebas EXIT

# Los archivos de data/ y el api/.env que un contenedor puede leer con algo.
a_la_vista() {
  en "$1" find "$RAIZ/data" "$RAIZ/api/.env" -type f -size +0 2> /dev/null
}
# Los nombres de api/.env que no pueden estar en el entorno de una tarea.
sobran() {
  local contenedor=$1 permitidas=$2
  comm -12 \
    <(sed -n 's/^\([A-Z0-9_]*\)=.*/\1/p' "$RAIZ/api/.env" | grep -vxE "DB_FILE|$permitidas" | sort -u) \
    <(en "$contenedor" env | cut -d= -f1 | sort -u)
}

for tarea in purge alerts; do
  [ -e "$UNIDADES/jobit-$tarea.container" ] || continue
  copia=jobit-prueba-$tarea
  sed -e 's/^Exec=.*/Exec=sleep 120/' -e "s/^ContainerName=.*/ContainerName=$copia/" \
    -e '/^Type=oneshot/d' "$UNIDADES/jobit-$tarea.container" > "$UNIDADES/$copia.container"
  chmod 644 "$UNIDADES/$copia.container"
  pruebas+=("$copia")
  de_jobit daemon-reload
  if ! de_jobit start "$copia"; then
    mal "la copia de prueba de jobit-$tarea arranca"
    continue
  fi

  vista=$(a_la_vista "$copia")
  # Que la base esté en la lista prueba que la búsqueda anduvo.
  comprobar "jobit-$tarea ve la base" grep -qx "$RAIZ/data/jobit.db" <<< "$vista"
  permitido='/jobit\.db(-wal|-shm)?$'
  [ "$tarea" = alerts ] && permitido="$permitido|/data/cloudflare-email\.token$"
  extra=$(grep -vE "$permitido" <<< "$vista" | tr '\n' ' ')
  comprobar "jobit-$tarea no ve la clave, los tokens ni api/.env ${extra}" test -z "${extra// /}"
  comprobar "jobit-$tarea puede escribir la base" en "$copia" bun -e \
    'const { Database } = require("bun:sqlite"); const d = new Database(process.env.DB_FILE, { readwrite: true }); d.run("PRAGMA busy_timeout = 5000"); d.run("BEGIN IMMEDIATE"); d.run("ROLLBACK")'
  comprobar "jobit-$tarea no puede escribir su propio código" \
    en "$copia" sh -c '! touch /srv/jobit/package.json && ! touch /usr/local/bin/x'
  comprobar "jobit-$tarea corre como $USUARIO, no como root" test "$(uid_afuera "$copia")" = "$uid"

  [ -z "$claves" ] ||
    comprobar "jobit-$tarea no ve jobit-claves" en "$copia" test ! -e /run/jobit-claves

  if [ "$tarea" = purge ]; then
    comprobar "jobit-purge no tiene ninguna red" \
      test "$(en "$copia" ls /sys/class/net | tr -d '[:space:]')" = lo
    extra=$(sobran "$copia" NADA | tr '\n' ' ')
  else
    salida_cerrada "$copia" jobit-alerts
    # Por nombre no alcanza: sin aislar las redes, por IP llega igual.
    ips=$(ips_de jobit-api)
    [ -n "${ips// /}" ] || mal "se sabe la IP de la API"
    for destino in jobit-api $ips; do
      comprobar "jobit-alerts no llega a la API por $destino" \
        test "$(desde "$copia" "http://$destino:3200/ready")" = nada
    done
    extra=$(sobran "$copia" "$PERMITIDAS" | tr '\n' ' ')
  fi
  comprobar "jobit-$tarea recibe solo sus variables ${extra}" test -z "${extra// /}"
done

# Un puerto que solo escucha en el loopback del servidor, como el de las demás
# apps: ningún contenedor tiene que llegar.
python3 -c '
import http.server
s = http.server.HTTPServer(("127.0.0.1", 0), http.server.SimpleHTTPRequestHandler)
print(s.server_port, flush=True)
s.timeout = 40
s.handle_request()
' > /tmp/jobit-verificar.$$ 2> /dev/null &
prueba=$!
sleep 1
puerto=$(cat "/tmp/jobit-verificar.$$")
rm -f "/tmp/jobit-verificar.$$"
if [ -n "$puerto" ]; then
  for contenedor in jobit-api jobit-mcp jobit-proxy jobit-lector ${pruebas[@]+"${pruebas[@]}"}; do
    for destino in 127.0.0.1 host.containers.internal; do
      comprobar "$contenedor no llega a otra app del servidor por $destino" \
        test "$(desde "$contenedor" "http://$destino:$puerto/")" = nada
    done
  done
else
  mal "no se pudo abrir el puerto de prueba"
fi
kill "$prueba" 2> /dev/null
sacar_pruebas

# Si alguien se escapa del MCP cae en un UID sin nombre: los datos no pueden
# quedar legibles para "otros".
permisos=$(stat -c %a "$RAIZ/data")
comprobar "$RAIZ/data no es legible para otros usuarios (permisos $permisos)" \
  test "${permisos: -1}" = 0

echo
if [ "$fallas" -eq 0 ]; then echo "Todo bien."; else
  echo "$fallas cosa(s) mal."
  exit 1
fi
