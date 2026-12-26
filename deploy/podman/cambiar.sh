#!/usr/bin/env bash
# Pasa la API y el MCP de JobIt de systemd a contenedores, o los vuelve atrás.
# Es el cambio de docs/contenedores.md, paso por paso.
#
#   sudo deploy/podman/cambiar.sh --revisar   solo lee y dice si se puede
#   sudo deploy/podman/cambiar.sh --hacer     revisa, respalda, cambia y comprueba
#   sudo deploy/podman/cambiar.sh --volver    vuelve a como estaba
#
# Si algo falla en --hacer, vuelve atrás solo. No muestra secretos.
set -uo pipefail
# Si se corta la conexión mientras escribe, que siga: a medio camino es peor.
trap '' PIPE

USUARIO=jobit
RAIZ=/srv/jobit
CASA=/var/lib/jobit
ENTORNO=$RAIZ/api/.env
AQUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) || exit 2
TIMERS=(jobit-scrape.timer jobit-alerts.timer jobit-purge.timer)
TAREAS=(jobit-scrape jobit-alerts jobit-purge)

if [ "$(id -u)" -ne 0 ]; then
  echo "Hay que correrlo con sudo." >&2
  exit 2
fi
uid=$(id -u "$USUARIO") || exit 2
UNIDADES=/etc/containers/systemd/users/$uid
cd / || exit 2

paso() { echo && echo "== $1"; }
de_jobit() { systemctl --user -M "$USUARIO@" "$@"; }
como_jobit() {
  sudo -u "$USUARIO" env HOME="$CASA" XDG_RUNTIME_DIR="/run/user/$uid" "$@"
}
contesta() {
  curl -fsS -m 5 --retry 15 --retry-delay 2 --retry-all-errors "$1" > /dev/null 2>&1
}
casa_actual() { getent passwd "$USUARIO" | cut -d: -f6; }

# El primer rango de 65536 que no pisa a ninguno de los que ya están.
rango_libre() {
  local fin
  fin=$(awk -F: '{ f = $2 + $3; if (f > m) m = f } END { print m + 0 }' \
    /etc/subuid /etc/subgid)
  [ "$fin" -lt 100000 ] && fin=100000
  fin=$(((fin + 99999) / 100000 * 100000))
  echo "$fin-$((fin + 65535))"
}

valor_en() { sed -n "s/^$2=//p" "$1" 2> /dev/null | tail -1; }

# Nombres de las variables que cambiarían de valor. En systemd gana api/.env
# sobre la unidad; en Podman gana la unidad. Nunca muestra los valores.
variables_distintas() {
  local par clave hoy despues
  {
    systemctl show -p Environment --value jobit-api | xargs -n1
    sed -n 's/^Environment=//p' "$AQUI/jobit-api.container"
  } | sort -u | while read -r par; do
    clave=${par%%=*}
    case $clave in '' | HOST | PORT | HOME) continue ;; esac
    hoy=$(valor_en "$ENTORNO" "$clave")
    despues=$(sed -n "s/^Environment=$clave=//p" "$AQUI/jobit-api.container")
    [ "${hoy:-${par#*=}}" = "${despues:-$hoy}" ] || echo "$clave"
  done
  systemctl show -p Environment --value jobit-mcp | xargs -n1 | while read -r par; do
    clave=${par%%=*}
    [ -z "$clave" ] || grep -q "^Environment=$clave=" "$AQUI/jobit-mcp.container" ||
      echo "$clave"
  done
  systemctl show -p EnvironmentFiles --value jobit-api jobit-mcp |
    awk -v conocido="$ENTORNO" 'NF && $1 != conocido { print $1 }'
}

revisar() {
  local ruta malas=0 version libre disco otros tarea
  no() {
    echo "NO     $1"
    malas=$((malas + 1))
  }
  si() { echo "bien   $1"; }

  version=$(podman version --format '{{.Client.Version}}' 2> /dev/null)
  if [ -n "$version" ] && printf '4.9.0\n%s\n' "$version" | sort -VC; then
    si "Podman $version"
  else
    no "hace falta Podman 4.9 o más (hay: ${version:-ninguno})"
  fi

  if [ -e "$UNIDADES/jobit-api.container" ]; then
    no "los contenedores ya están instalados"
  elif systemctl is-active --quiet jobit-api && systemctl is-active --quiet jobit-mcp; then
    si "la API y el MCP corren con systemd"
  else
    no "la API o el MCP no están corriendo: arreglar eso primero"
  fi

  for tarea in "${TAREAS[@]}"; do
    case $(systemctl is-active "$tarea" 2> /dev/null) in
      active | activating) no "$tarea está corriendo: esperar a que termine" ;;
    esac
  done

  libre=$(awk '/^MemAvailable:/ { print int($2 / 1024) }' /proc/meminfo)
  if [ "$libre" -ge 200 ]; then si "$libre MB de memoria"; else no "quedan $libre MB de memoria"; fi
  disco=$(df -Pm /var/lib | awk 'NR == 2 { print $4 }')
  if [ "$disco" -ge 2000 ]; then si "$disco MB de disco"; else no "quedan $disco MB de disco"; fi

  if sudo -u "$USUARIO" test -r "$ENTORNO"; then
    si "$USUARIO puede leer api/.env"
  else
    no "$USUARIO no puede leer api/.env: tiene que ser suyo, con modo 600"
  fi
  if grep -qE "^[A-Z0-9_]+=[\"']" "$ENTORNO" 2> /dev/null; then
    no "hay valores entre comillas en api/.env: Podman las deja adentro del valor"
  else
    si "api/.env no tiene valores entre comillas"
  fi
  # Adentro del contenedor, 127.0.0.1 es el propio contenedor.
  otros=$(grep -E '^[A-Z0-9_]+=.*(127\.0\.0\.1|localhost|\[::1\])' "$ENTORNO" 2> /dev/null |
    cut -d= -f1 | grep -vxE 'HOST|PORT|CORS_ORIGIN' | tr '\n' ' ')
  if [ -z "$otros" ]; then
    si "api/.env no apunta a otras apps de este servidor"
  else
    no "estas apuntan a este servidor y el contenedor no llegaría: $otros"
  fi
  otros=$(grep -E '^[A-Z0-9_]+=/' "$ENTORNO" 2> /dev/null |
    grep -vE '^[A-Z0-9_]+=(/srv/jobit/(data|worker/output|api)|/var/www/jobs\.wefaber\.net)(/|$)' |
    cut -d= -f1 | tr '\n' ' ')
  if [ -z "$otros" ]; then
    si "api/.env no usa archivos que el contenedor no ve"
  else
    no "estas son rutas que el contenedor no ve: $otros"
  fi

  otros=$(variables_distintas | sort -u | tr '\n' ' ')
  if [ -z "$otros" ]; then
    si "la configuración queda igual adentro del contenedor"
  else
    no "esto cambiaría de valor o se perdería en el contenedor: $otros"
  fi

  for ruta in "$RAIZ" "$RAIZ/mcp" "$RAIZ/node_modules"; do
    if sudo -u nobody test -x "$ruta"; then si "el MCP puede entrar a $ruta"; else
      no "el MCP no puede entrar a $ruta: sudo chmod o+x $ruta"
    fi
  done

  echo "dato   carpeta de $USUARIO: $(casa_actual)"
  if grep -q "^$USUARIO:" /etc/subuid; then
    echo "dato   $USUARIO ya tiene un rango de usuarios"
  else
    echo "dato   rango de usuarios que se le daría: $(rango_libre)"
  fi

  echo
  if [ "$malas" -gt 0 ]; then
    echo "$malas cosa(s) para resolver antes de cambiar."
    return 1
  fi
  echo "Se puede cambiar."
}

volver() {
  paso "Volver a systemd"
  de_jobit stop jobit-mcp jobit-api 2> /dev/null
  rm -f "$UNIDADES"/jobit-*
  de_jobit daemon-reload 2> /dev/null
  # Si la unidad era un enlace al repo, `disable` lo borró. Se copia y no se
  # enlaza: root no puede leer su unidad de una carpeta que escribe `jobit`.
  local unidad
  for unidad in jobit-api jobit-mcp; do
    systemctl cat "$unidad" > /dev/null 2>&1 ||
      install -m 644 "$RAIZ/deploy/$unidad.service" /etc/systemd/system/
  done
  systemctl daemon-reload
  for unidad in jobit-api jobit-mcp; do
    systemctl enable --now "$unidad"
  done
  if contesta http://127.0.0.1:3200/ready && contesta http://127.0.0.1:3301/health; then
    echo "La API y el MCP contestan, como antes."
  else
    echo "MAL    la API o el MCP no contestan: sudo journalctl -u jobit-api -u jobit-mcp -n 50"
    return 1
  fi
}

prendidos=()
fallar() {
  trap - EXIT INT TERM HUP
  echo
  echo "MAL    $1"
  volver
  [ "${#prendidos[@]}" -gt 0 ] && systemctl start "${prendidos[@]}"
  exit 1
}

hacer() {
  paso "Revisar"
  revisar || exit 1

  # Desde acá, cualquier salida que no sea el final vuelve atrás.
  trap 'fallar "se cortó antes de terminar"' EXIT
  trap 'exit 130' INT TERM HUP

  paso "Respaldar la base"
  install -d -o "$USUARIO" -g "$USUARIO" -m 700 "$CASA" "$CASA/respaldos" ||
    fallar "no se pudo crear $CASA"
  copia=$CASA/respaldos/jobit-$(date +%Y%m%d-%H%M%S).db
  como_jobit /opt/bun/bun -e '
    import { Database } from "bun:sqlite"
    const [origen, copia] = process.argv.slice(1)
    const base = new Database(origen, { readwrite: true })
    base.run("PRAGMA busy_timeout = 10000")
    base.run("VACUUM INTO ?", [copia])
    const [fila] = new Database(copia).query("PRAGMA integrity_check").values()
    if (fila?.[0] !== "ok") process.exit(1)
  ' "$RAIZ/data/jobit.db" "$copia" || fallar "no se pudo respaldar la base"
  chmod 600 "$copia"
  echo "$copia ($(du -h "$copia" | cut -f1)). Se descifra con data/secret.key, que no se toca."

  paso "Preparar el usuario (primer corte)"
  for timer in "${TIMERS[@]}"; do
    systemctl is-active --quiet "$timer" && prendidos+=("$timer")
  done
  [ "${#prendidos[@]}" -gt 0 ] && systemctl stop "${prendidos[@]}"
  if [ "$(casa_actual)" != "$CASA" ]; then
    systemctl stop jobit-mcp jobit-api
    usermod -d "$CASA" "$USUARIO" || fallar "no se pudo cambiar la carpeta de $USUARIO"
  fi
  chmod o-rwx "$RAIZ/data" || fallar "no se pudo cerrar $RAIZ/data"
  systemctl start jobit-api jobit-mcp
  if ! grep -q "^$USUARIO:" /etc/subuid || ! grep -q "^$USUARIO:" /etc/subgid; then
    rango=$(rango_libre)
    usermod --add-subuids "$rango" --add-subgids "$rango" "$USUARIO" ||
      fallar "no se pudo dar el rango $rango"
  fi
  contesta http://127.0.0.1:3200/ready || fallar "la API no volvió después del primer corte"

  paso "Instalar los contenedores"
  loginctl enable-linger "$USUARIO" && systemctl start "user@$uid" ||
    fallar "no arrancó la sesión de $USUARIO"
  mkdir -p "$UNIDADES" || fallar "no se pudo crear $UNIDADES"
  imagen=$(sed -n 's/^Image=//p' "$AQUI/jobit-api.container")
  como_jobit podman pull -q "$imagen" || fallar "no se pudo bajar la imagen"
  install -m 644 "$AQUI"/*.container "$AQUI"/*.network "$UNIDADES/" &&
    de_jobit daemon-reload || fallar "no se pudieron instalar las unidades"

  paso "Pasar de uno a otro (segundo corte)"
  systemctl disable --now jobit-mcp jobit-api
  de_jobit start jobit-api jobit-mcp || fallar "los contenedores no arrancaron"
  contesta http://127.0.0.1:3200/ready || fallar "la API no contesta en el contenedor"
  contesta http://127.0.0.1:3301/health || fallar "el MCP no contesta en el contenedor"

  paso "Comprobar el encierro"
  bash "$AQUI/verificar.sh" || fallar "el encierro no es el esperado"

  trap - EXIT INT TERM HUP
  [ "${#prendidos[@]}" -gt 0 ] && systemctl start "${prendidos[@]}"
  echo
  echo "Listo. Para volver atrás: sudo $AQUI/cambiar.sh --volver"
}

case ${1:-} in
  --revisar) revisar ;;
  --hacer) hacer ;;
  --volver) volver ;;
  *)
    sed -n '2,10s/^# \{0,1\}//p' "${BASH_SOURCE[0]}"
    exit 2
    ;;
esac
