#!/usr/bin/env bash
# Comprueba que los contenedores de JobIt estén tan encerrados como dice
# docs/contenedores.md. Solo lee: no cambia, no reinicia y no muestra secretos.
#
#   sudo deploy/podman/verificar.sh
#
# Sale con 1 si algo no se cumple.
set -uo pipefail

USUARIO=jobit
RAIZ=/srv/jobit
fallas=0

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
uid_afuera() {
  local pid
  pid=$(como_jobit podman inspect --format '{{.State.Pid}}' "$1") || return 1
  awk '/^Uid:/ { print $2 }' "/proc/$pid/status"
}

# Sin esto, todo lo de abajo que espera un "no llega" daría bien por estar caído.
for contenedor in jobit-api jobit-mcp; do
  if [ "$(como_jobit podman inspect --format '{{.State.Running}}' "$contenedor" 2> /dev/null)" != true ]; then
    mal "$contenedor está corriendo"
    exit 1
  fi
done

comprobar "la API contesta en 127.0.0.1:3200" curl -fsS -m 5 http://127.0.0.1:3200/ready
comprobar "el MCP contesta en 127.0.0.1:3301" curl -fsS -m 5 http://127.0.0.1:3301/health
comprobar "el MCP llega a la API" test "$(desde jobit-mcp http://jobit-api:3200/ready)" = 200
# La API sí tiene internet en esta etapa: es el control de que la prueba del MCP
# mide el encierro y no un servidor sin red.
comprobar "la API tiene internet" test "$(desde jobit-api http://1.1.1.1/)" != nada
comprobar "el MCP no tiene internet" test "$(desde jobit-mcp http://1.1.1.1/)" = nada
comprobar "el MCP no ve los datos" en jobit-mcp test ! -e "$RAIZ/data"
comprobar "el MCP no ve api/.env" en jobit-mcp test ! -e "$RAIZ/api"
comprobar "la API no ve worker/.env" en jobit-api test ! -e "$RAIZ/worker/.env"

mcp=$(uid_afuera jobit-mcp)
comprobar "el MCP corre con un UID que no es root ni $USUARIO (${mcp:-?})" \
  test "${mcp:-0}" -ne 0 -a "${mcp:-0}" -ne "$uid"
comprobar "la API corre como $USUARIO, no como root" test "$(uid_afuera jobit-api)" = "$uid"

for contenedor in jobit-api jobit-mcp; do
  comprobar "$contenedor no puede escribir su propio código" \
    en "$contenedor" sh -c '! touch /srv/jobit/package.json && ! touch /usr/local/bin/x'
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
  for contenedor in jobit-api jobit-mcp; do
    for destino in 127.0.0.1 host.containers.internal; do
      comprobar "$contenedor no llega a otra app del servidor por $destino" \
        test "$(desde "$contenedor" "http://$destino:$puerto/")" = nada
    done
  done
else
  mal "no se pudo abrir el puerto de prueba"
fi
kill "$prueba" 2> /dev/null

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
