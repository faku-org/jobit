#!/usr/bin/env bash
# Pasa JobIt de systemd a contenedores, o lo vuelve atrás. Es el cambio de
# docs/contenedores.md, paso por paso.
#
#   sudo deploy/podman/cambiar.sh --revisar   solo lee y dice si se puede
#   sudo deploy/podman/cambiar.sh --hacer     revisa, respalda, cambia y comprueba
#   sudo deploy/podman/cambiar.sh --volver    vuelve a como estaba
#
# Con la API y el MCP ya en contenedores, las tareas diarias (purga y alertas):
#
#   sudo deploy/podman/cambiar.sh --revisar-tareas
#   sudo deploy/podman/cambiar.sh --tareas [--con-alertas]
#   sudo deploy/podman/cambiar.sh --volver-tareas
#
# Con los contenedores ya instalados, cerrar la salida de la API (proxy y lector):
#
#   sudo deploy/podman/cambiar.sh --revisar-salida
#   sudo deploy/podman/cambiar.sh --salida
#   sudo deploy/podman/cambiar.sh --volver-salida
#
# Con los contenedores ya instalados, sacar la clave de la API (jobit-claves).
# Se corre desde una copia del repo que no sea /srv/jobit:
#
#   sudo deploy/podman/cambiar.sh --revisar-claves
#   sudo deploy/podman/cambiar.sh --claves
#   sudo deploy/podman/cambiar.sh --volver-claves
#
# Si algo falla en --hacer, --tareas, --salida o --claves, vuelve atrás solo. No
# muestra secretos.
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
# Qué timers del servidor estaban prendidos antes de pasarlos a contenedores.
# Va en una carpeta de root: quien tome jobit no decide qué se vuelve a prender.
# Quadlet ignora los archivos que no son unidades.
REGISTRO=$UNIDADES/tareas-antes
TIMERS_USUARIO=/etc/systemd/user
# Las unidades de antes de --salida, para volver. Fuera de UNIDADES: Quadlet
# también lee las subcarpetas.
ANTES=/etc/containers/jobit-antes-salida
# La clave: la lee la API (CLAVE) o solo jobit-claves (CLAVES_CASA), nunca las dos.
CLAVE=$RAIZ/data/secret.key
CLAVES_CASA=/var/lib/jobit-claves
CLAVES_LIB=/usr/local/lib/jobit-claves
CLAVES_SOCKET=/run/jobit-claves/claves.sock
CLAVES_UNIDAD=/etc/systemd/system/jobit-claves.service
DROPIN=$UNIDADES/jobit-api.container.d/10-claves.conf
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

# Usa no() y si() de quien la llama.
revisar_salida_codigo() {
  local lista nombre valor host fuera= cerrado=
  if [ -e "$RAIZ/api/src/egress-proxy.ts" ] && [ -e "$RAIZ/api/src/lector.ts" ]; then
    si "el servidor tiene el código del proxy y del lector"
  else
    no "falta el código del proxy y del lector en $RAIZ: primero el release y el deploy"
    return
  fi
  lista=$(sed -n "/^export const DOMAINS = \[/,/^]/s/^  '\(.*\)',\$/\1/p" \
    "$RAIZ/api/src/egress-proxy.ts")
  for nombre in EMBEDDER_URL ANTHROPIC_BASE_URL ELEVENLABS_BASE_URL DLOCALGO_BASE_URL; do
    valor=$(valor_en "$ENTORNO" "$nombre")
    [ -z "$valor" ] && continue
    host=$(sed -nE 's#^https://([^/:?]+)(:443)?([/?].*)?$#\1#p' <<< "$valor")
    [ -n "$host" ] && grep -qxF "$host" <<< "$lista" || fuera="$fuera $nombre"
  done
  if [ -z "$fuera" ]; then
    si "lo que configura api/.env está en la lista del proxy"
  else
    no "el proxy no dejaría llegar a lo que dicen:$fuera"
  fi
  if [ -n "$(valor_en "$ENTORNO" REDIS_URL)" ]; then
    no "REDIS_URL está puesta: la API ya no llega a un Redis de afuera"
  fi
  valor=$(valor_en "$ENTORNO" CF_ACCESS_TEAM_DOMAIN)
  if [ -n "$valor" ] && ! grep -qiE '^(https://)?[a-z0-9-]+\.cloudflareaccess\.com/*$' <<< "$valor"; then
    no "CF_ACCESS_TEAM_DOMAIN no es <equipo>.cloudflareaccess.com: el proxy no lo dejaría"
  fi
  # El proxy y el lector corren con UIDs propios: leen como "otros".
  for nombre in api/src api/node_modules; do
    [ -z "$(find -H "$RAIZ/$nombre" -maxdepth 0 ! -perm -o=rx)" ] || cerrado="$cerrado $nombre"
  done
  [ -z "$(find "$RAIZ/api/src" ! -perm -o=r -print -quit)" ] || cerrado="$cerrado api/src/*"
  if [ -z "$cerrado" ]; then
    si "el proxy y el lector pueden leer su código"
  else
    no "no son legibles para otros:$cerrado (sudo chmod -R o+rX)"
  fi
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

  revisar_salida_codigo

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

# Las rutas que una unidad tapa dentro del contenedor.
mascaras() {
  sed -n 's/^PodmanArgs=--security-opt=mask=//p' "$AQUI/$1.container" | tr ':' '\n'
}

revisar_tareas() {
  local malas=0 tarea ruta nombre otros
  no() {
    echo "NO     $1"
    malas=$((malas + 1))
  }
  si() { echo "bien   $1"; }

  if [ -e "$UNIDADES/jobit-api.container" ] && de_jobit is-active --quiet jobit-api; then
    si "la API corre en su contenedor"
  else
    no "primero la API y el MCP tienen que estar en contenedores (--hacer)"
  fi
  [ -e "$UNIDADES/jobit-proxy.container" ] ||
    no "falta el proxy: las alertas salen por él (--salida)"
  if [ -e "$UNIDADES/jobit-purge.container" ] || [ -e "$UNIDADES/jobit-alerts.container" ]; then
    no "las tareas ya están en contenedores"
  fi
  for tarea in jobit-alerts jobit-purge; do
    case $(systemctl is-active "$tarea" 2> /dev/null) in
      active | activating) no "$tarea está corriendo: esperar a que termine" ;;
    esac
  done

  # Lo que no sea la base tiene que estar tapado en las dos tareas. El token del
  # correo es la excepción: las alertas lo necesitan.
  otros=
  for ruta in "$RAIZ"/data/* "$RAIZ"/data/.[!.]*; do
    [ -e "$ruta" ] || continue
    nombre=${ruta##*/}
    case $nombre in jobit.db | jobit.db-wal | jobit.db-shm) continue ;; esac
    mascaras jobit-purge | grep -qxF "$ruta" || otros="$otros data/$nombre"
    [ "$nombre" = cloudflare-email.token ] ||
      mascaras jobit-alerts | grep -qxF "$ruta" || otros="$otros data/$nombre(alertas)"
  done
  for ruta in "$RAIZ"/api/.env?*; do
    [ -e "$ruta" ] && [ "${ruta##*/}" != .env.example ] && otros="$otros api/${ruta##*/}"
  done
  if [ -z "$otros" ]; then
    si "las tareas no van a ver más que la base"
  else
    no "las tareas verían esto, que no está tapado:$otros"
  fi

  otros=$(valor_en "$ENTORNO" CLOUDFLARE_EMAIL_TOKEN_FILE)
  if [ -z "$otros" ] || [ "$otros" = "$RAIZ/data/cloudflare-email.token" ]; then
    si "las alertas ven el token del correo"
  else
    no "CLOUDFLARE_EMAIL_TOKEN_FILE tiene que ser $RAIZ/data/cloudflare-email.token"
  fi
  if grep -qE "^[A-Z0-9_]+=[\"']" "$ENTORNO" 2> /dev/null; then
    no "hay valores entre comillas en api/.env: Podman las deja adentro del valor"
  else
    si "api/.env no tiene valores entre comillas"
  fi

  for tarea in purge alerts; do
    if systemctl is-enabled --quiet "jobit-$tarea.timer" 2> /dev/null; then
      echo "dato   jobit-$tarea.timer está prendido: pasa al usuario $USUARIO"
    else
      echo "dato   jobit-$tarea.timer está apagado: queda apagado"
    fi
  done

  echo
  if [ "$malas" -gt 0 ]; then
    echo "$malas cosa(s) para resolver antes de pasar las tareas."
    return 1
  fi
  echo "Se pueden pasar las tareas."
}

volver_tareas() {
  paso "Volver las tareas a systemd"
  de_jobit disable --now jobit-purge.timer jobit-alerts.timer 2> /dev/null
  de_jobit stop jobit-purge jobit-alerts 2> /dev/null
  rm -f "${UNIDADES:?}/jobit-purge.container" "${UNIDADES:?}/jobit-alerts.container" \
    "${UNIDADES:?}/jobit-prueba-purge.container" "${UNIDADES:?}/jobit-prueba-alerts.container" \
    "${UNIDADES:?}/jobit-tareas.network" \
    "${TIMERS_USUARIO:?}/jobit-purge.timer" "${TIMERS_USUARIO:?}/jobit-alerts.timer"
  de_jobit daemon-reload 2> /dev/null
  [ -e "$REGISTRO" ] || return 0
  local tarea extension malas=0
  for tarea in purge alerts; do
    grep -qx "$tarea" "$REGISTRO" || continue
    # Si la unidad era un enlace al repo, `disable` lo borró.
    for extension in service timer; do
      systemctl cat "jobit-$tarea.$extension" > /dev/null 2>&1 ||
        install -m 644 "$AQUI/../jobit-$tarea.$extension" /etc/systemd/system/
    done
    systemctl daemon-reload
    if systemctl enable --now "jobit-$tarea.timer"; then
      echo "jobit-$tarea.timer prendido, como antes."
    else
      echo "MAL    no se pudo prender jobit-$tarea.timer"
      malas=1
    fi
  done
  [ "$malas" -eq 0 ] && rm -f "${REGISTRO:?}"
  return "$malas"
}

fallar_tareas() {
  trap - EXIT INT TERM HUP
  echo
  echo "MAL    $1"
  volver_tareas
  exit 1
}

hacer_tareas() {
  local con_alertas=$1 tarea prender=()
  paso "Revisar"
  revisar_tareas || exit 1

  trap 'fallar_tareas "se cortó antes de terminar"' EXIT
  trap 'exit 130' INT TERM HUP

  paso "Instalar, con los timers de siempre todavía andando"
  : > "$REGISTRO" || fallar_tareas "no se pudo escribir $REGISTRO"
  for tarea in purge alerts; do
    systemctl is-enabled --quiet "jobit-$tarea.timer" 2> /dev/null &&
      echo "$tarea" >> "$REGISTRO"
  done
  mkdir -p "$TIMERS_USUARIO" &&
    install -m 644 "$AQUI/jobit-purge.container" "$AQUI/jobit-alerts.container" \
      "$UNIDADES/" &&
    install -m 644 "$AQUI/../jobit-purge.timer" "$AQUI/../jobit-alerts.timer" \
      "$TIMERS_USUARIO/" &&
    de_jobit daemon-reload || fallar_tareas "no se pudieron instalar las unidades"

  paso "Comprobar el encierro"
  bash "$AQUI/verificar.sh" || fallar_tareas "el encierro no es el esperado"

  paso "Pasar los timers"
  mapfile -t prender < "$REGISTRO"
  [ "$con_alertas" = si ] && ! grep -qx alerts "$REGISTRO" && prender+=(alerts)
  # Primero se apaga el del servidor: nunca quedan los dos prendidos.
  for tarea in purge alerts; do
    systemctl disable --now "jobit-$tarea.timer" 2> /dev/null
    systemctl is-active --quiet "jobit-$tarea.timer" &&
      fallar_tareas "no se pudo apagar jobit-$tarea.timer"
  done
  for tarea in ${prender[@]+"${prender[@]}"}; do
    de_jobit enable --now "jobit-$tarea.timer" ||
      fallar_tareas "no se pudo prender jobit-$tarea.timer"
  done

  # La purga borra solo lo vencido, como cada noche: correrla ahora prueba la
  # unidad de verdad. Las alertas no se corren: mandarían correos.
  if grep -qx purge "$REGISTRO"; then
    de_jobit start jobit-purge || fallar_tareas "la purga falló en su contenedor"
  fi

  trap - EXIT INT TERM HUP
  echo
  de_jobit list-timers 'jobit-*' --no-pager
  echo "Listo. Para volver atrás: sudo $AQUI/cambiar.sh --volver-tareas"
}

# key:check como jobit, con la clave que se le diga por el entorno.
revisar_datos() {
  como_jobit env DB_FILE="$RAIZ/data/jobit.db" "$@" \
    /opt/bun/bun run "$RAIZ/api/src/secret-key-check.ts"
}

revisar_claves() {
  local malas=0 version otras
  no() {
    echo "NO     $1"
    malas=$((malas + 1))
  }
  si() { echo "bien   $1"; }

  version=$(podman version --format '{{.Client.Version}}' 2> /dev/null)
  if [ -n "$version" ] && printf '5.0.0\n%s\n' "$version" | sort -VC; then
    si "Podman $version"
  else
    no "hace falta Podman 5 o más (hay: ${version:-ninguno})"
  fi
  if [ -e "$UNIDADES/jobit-api.container" ] && de_jobit is-active --quiet jobit-api; then
    si "la API corre en su contenedor"
  else
    no "primero la API y el MCP tienen que estar en contenedores (--hacer)"
  fi
  [ ! -e "$DROPIN" ] || no "la clave ya está en jobit-claves"

  # jobit-claves corre una copia de este código: no puede salir de una carpeta
  # que escriben jobit o el deploy.
  case $AQUI/ in
    "$RAIZ"/*) no "correrlo desde otra copia del repo, no desde $RAIZ" ;;
    *) si "el código de jobit-claves sale de $AQUI" ;;
  esac
  if [ -f "$AQUI/../../api/src/claves-server.ts" ]; then
    si "esta copia trae el código de jobit-claves"
  else
    no "a esta copia le falta api/src/claves-server.ts"
  fi
  if grep -qs CLAVES_SOCKET "$RAIZ/api/src/crypto.ts"; then
    si "el servidor tiene el código que habla con jobit-claves"
  else
    no "falta el código nuevo en $RAIZ: primero el release y el deploy"
  fi
  if [ -z "$(find -H /opt/bun /opt/bun/bun -maxdepth 0 \( ! -user root -o -perm /022 \) 2> /dev/null)" ] &&
    [ -x /opt/bun/bun ]; then
    si "solo root puede cambiar /opt/bun/bun"
  else
    no "/opt/bun/bun tiene que ser de root y sin escritura para otros"
  fi
  if [ "$(id -gn "$USUARIO")" = "$USUARIO" ]; then
    si "$USUARIO tiene su propio grupo"
  else
    no "el grupo principal de $USUARIO tiene que llamarse $USUARIO"
  fi

  if [ -f "$CLAVE" ] && [ ! -L "$CLAVE" ] && [ -s "$CLAVE" ]; then
    si "la clave está en data/secret.key"
  else
    no "no hay un archivo de clave en $CLAVE"
  fi
  if [ -e "$CLAVES_CASA/secret.key" ] && ! cmp -s "$CLAVE" "$CLAVES_CASA/secret.key"; then
    no "en $CLAVES_CASA hay otra clave distinta: revisarlo antes"
  fi
  # Otra copia de la clave al alcance de la API anula el cambio.
  if grep -qE '^JOBIT_SECRET_KEY(_FILE)?=' "$ENTORNO" 2> /dev/null; then
    no "api/.env trae JOBIT_SECRET_KEY o JOBIT_SECRET_KEY_FILE: hay que sacarlas"
  else
    si "api/.env no trae la clave ni su ruta"
  fi
  otras=$(find "$RAIZ/data" \( -iname '*secret*' -o -iname '*.key*' \) \
    ! -path "$CLAVE" -printf '%P ' 2> /dev/null)
  if [ -z "$otras" ]; then
    si "no hay otras copias de la clave en data/"
  else
    no "esto en data/ parece otra copia de la clave: $otras"
  fi
  if revisar_datos JOBIT_SECRET_KEY_FILE="$CLAVE" > /dev/null; then
    si "la clave de ahora descifra lo que hay"
  else
    no "la clave de ahora no descifra los datos (bun run --cwd api key:check)"
  fi

  echo
  if [ "$malas" -gt 0 ]; then
    echo "$malas cosa(s) para resolver antes de sacar la clave."
    return 1
  fi
  echo "Se puede sacar la clave."
}

api_de_vuelta() {
  de_jobit daemon-reload && de_jobit restart jobit-api &&
    de_jobit start jobit-mcp && contesta http://127.0.0.1:3200/ready
}

volver_claves() {
  [ -e "$DROPIN" ] || [ -e "$CLAVES_UNIDAD" ] || [ -e "$CLAVES_CASA" ] || return 0
  paso "Devolver la clave a la API"
  if [ ! -e "$CLAVE" ]; then
    install -o "$USUARIO" -g "$USUARIO" -m 600 "$CLAVES_CASA/secret.key" "$CLAVE" || {
      echo "MAL    no se pudo devolver la clave: sigue en $CLAVES_CASA"
      return 1
    }
  fi
  # Antes de borrar la copia de jobit-claves: la de la API es un archivo aparte
  # y es la misma.
  if [ -L "$CLAVE" ] || { [ -e "$CLAVES_CASA/secret.key" ] && ! cmp -s "$CLAVES_CASA/secret.key" "$CLAVE"; }; then
    echo "MAL    $CLAVE no es la clave de jobit-claves: no se toca nada"
    return 1
  fi
  if [ -e "$DROPIN" ]; then
    rm -f "${DROPIN:?}"
    rmdir "${DROPIN%/*}" 2> /dev/null
    api_de_vuelta || {
      echo "MAL    la API no volvió. La clave está en $CLAVE y en $CLAVES_CASA"
      return 1
    }
  fi
  systemctl disable --now jobit-claves 2> /dev/null
  rm -f "${CLAVES_UNIDAD:?}" /etc/tmpfiles.d/jobit-claves.conf
  rm -rf "${CLAVES_CASA:?}" "${CLAVES_LIB:?}" /run/jobit-claves
  systemctl daemon-reload
  echo "La API tiene la clave, como antes."
}

fallar_claves() {
  trap - EXIT INT TERM HUP
  echo
  echo "MAL    $1"
  volver_claves
  exit 1
}

hacer_claves() {
  paso "Revisar"
  revisar_claves || exit 1

  trap 'fallar_claves "se cortó antes de terminar"' EXIT
  trap 'exit 130' INT TERM HUP

  paso "Instalar jobit-claves"
  id jobit-claves > /dev/null 2>&1 ||
    useradd --system --user-group --no-create-home --home-dir "$CLAVES_CASA" \
      --shell /usr/sbin/nologin jobit-claves ||
    fallar_claves "no se pudo crear el usuario jobit-claves"
  install -d -m 755 "$CLAVES_LIB" &&
    install -m 644 "$AQUI/../../api/src/claves-server.ts" "$CLAVES_LIB/claves.ts" &&
    install -d -o jobit-claves -g jobit-claves -m 700 "$CLAVES_CASA" &&
    install -o jobit-claves -g jobit-claves -m 400 "$CLAVE" "$CLAVES_CASA/secret.key" &&
    cmp -s "$CLAVE" "$CLAVES_CASA/secret.key" &&
    install -m 644 "$AQUI/claves/jobit-claves.conf" /etc/tmpfiles.d/ &&
    systemd-tmpfiles --create /etc/tmpfiles.d/jobit-claves.conf &&
    install -m 644 "$AQUI/claves/jobit-claves.service" "$CLAVES_UNIDAD" &&
    systemctl daemon-reload && systemctl enable jobit-claves &&
    systemctl restart jobit-claves || fallar_claves "no se pudo instalar jobit-claves"
  como_jobit curl -fsS -m 5 --retry 15 --retry-delay 1 --retry-all-errors \
    --unix-socket "$CLAVES_SOCKET" http://claves/salud > /dev/null 2>&1 ||
    fallar_claves "jobit-claves no contesta"
  revisar_datos CLAVES_SOCKET="$CLAVES_SOCKET" ||
    fallar_claves "jobit-claves no descifra todo lo que hay"

  paso "Pasar la API a jobit-claves (unos segundos sin contestar)"
  mkdir -p "${DROPIN%/*}" && install -m 644 "$AQUI/claves/10-claves.conf" "$DROPIN" &&
    api_de_vuelta || fallar_claves "la API no arrancó contra jobit-claves"
  # El entorno trae secretos: solo se busca la línea, no se muestra.
  como_jobit podman inspect --format '{{range .Config.Env}}{{println .}}{{end}}' jobit-api |
    grep -xF "CLAVES_SOCKET=$CLAVES_SOCKET" > /dev/null ||
    fallar_claves "la API no tomó CLAVES_SOCKET: no se saca la clave"

  paso "Sacar la clave de los datos"
  rm -f "${CLAVE:?}"
  contesta http://127.0.0.1:3200/ready || fallar_claves "la API no contesta sin la clave"

  paso "Comprobar el encierro"
  bash "$AQUI/verificar.sh" || fallar_claves "el encierro no es el esperado"

  trap - EXIT INT TERM HUP
  echo
  echo "Listo. La clave está en $CLAVES_CASA/secret.key: respaldarla desde ahí."
  echo "Para volver atrás: sudo $AQUI/cambiar.sh --volver-claves"
}

volver() {
  volver_claves || return 1
  volver_tareas
  paso "Volver a systemd"
  de_jobit stop jobit-mcp jobit-api jobit-proxy jobit-lector 2> /dev/null
  rm -f "$UNIDADES"/jobit-* "${ANTES:?}"/jobit-*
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
  install -m 644 "$AQUI"/jobit-api.container "$AQUI"/jobit-mcp.container \
    "$AQUI"/jobit-proxy.container "$AQUI"/jobit-lector.container \
    "$AQUI"/*.network "$UNIDADES/" &&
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

revisar_salida() {
  local malas=0 tarea
  no() {
    echo "NO     $1"
    malas=$((malas + 1))
  }
  si() { echo "bien   $1"; }

  if [ -e "$UNIDADES/jobit-api.container" ] && de_jobit is-active --quiet jobit-api; then
    si "la API corre en su contenedor"
  else
    no "primero la API y el MCP tienen que estar en contenedores (--hacer)"
  fi
  if [ -e "$UNIDADES/jobit-proxy.container" ]; then
    no "la salida ya pasa por el proxy"
  fi
  for tarea in jobit-alerts jobit-purge; do
    case $(de_jobit is-active "$tarea" 2> /dev/null) in
      active | activating) no "$tarea está corriendo: esperar a que termine" ;;
    esac
  done
  revisar_salida_codigo

  echo
  if [ "$malas" -gt 0 ]; then
    echo "$malas cosa(s) para resolver antes de cerrar la salida."
    return 1
  fi
  echo "Se puede cerrar la salida."
}

volver_salida() {
  local tarea
  paso "Volver a la salida directa"
  if [ ! -e "$ANTES/jobit-api.container" ]; then
    echo "No hay nada guardado de antes de --salida."
    return 1
  fi
  for tarea in purge alerts; do
    if [ ! -e "$UNIDADES/jobit-$tarea.container" ]; then
      # Se volvió atrás después de --salida: no la reinstala.
      rm -f "${ANTES:?}/jobit-$tarea.container"
    elif [ ! -e "$ANTES/jobit-$tarea.container" ]; then
      echo "MAL    jobit-$tarea se instaló después: primero --volver-tareas"
      return 1
    fi
  done
  de_jobit stop jobit-proxy jobit-lector 2> /dev/null
  rm -f "${UNIDADES:?}"/jobit-proxy.container "${UNIDADES:?}"/jobit-lector.container \
    "${UNIDADES:?}"/jobit-*.network
  install -m 644 "$ANTES"/jobit-* "$UNIDADES/" && de_jobit daemon-reload &&
    de_jobit restart jobit-api && de_jobit start jobit-mcp &&
    contesta http://127.0.0.1:3200/ready || {
    echo "MAL    la API no volvió: las unidades de antes están en $ANTES"
    return 1
  }
  rm -f "${ANTES:?}"/jobit-*
  echo "La API contesta, con la salida como antes."
}

fallar_salida() {
  trap - EXIT INT TERM HUP
  echo
  echo "MAL    $1"
  volver_salida
  exit 1
}

hacer_salida() {
  local tarea imagen
  paso "Revisar"
  revisar_salida || exit 1

  paso "Guardar las unidades de ahora"
  install -d -m 755 "$ANTES" && rm -f "${ANTES:?}"/jobit-* &&
    cp -p "$UNIDADES"/jobit-*.container "$UNIDADES"/jobit-*.network "$ANTES/" ||
    { echo "MAL    no se pudieron guardar en $ANTES" && exit 1; }
  imagen=$(sed -n 's/^Image=//p' "$AQUI/jobit-proxy.container")
  como_jobit podman pull -q "$imagen" || { echo "MAL    no se pudo bajar la imagen" && exit 1; }

  trap 'fallar_salida "se cortó antes de terminar"' EXIT
  trap 'exit 130' INT TERM HUP

  paso "Instalar el proxy y el lector"
  install -m 644 "$AQUI"/jobit-api.container "$AQUI"/jobit-proxy.container \
    "$AQUI"/jobit-lector.container "$AQUI"/*.network "$UNIDADES/" ||
    fallar_salida "no se pudieron instalar las unidades"
  for tarea in purge alerts; do
    [ ! -e "$UNIDADES/jobit-$tarea.container" ] ||
      install -m 644 "$AQUI/jobit-$tarea.container" "$UNIDADES/" ||
      fallar_salida "no se pudo instalar jobit-$tarea"
  done
  rm -f "${UNIDADES:?}/jobit-tareas.network"
  de_jobit daemon-reload || fallar_salida "systemd no tomó las unidades"

  paso "Reiniciar la API (unos segundos sin contestar)"
  de_jobit start jobit-proxy jobit-lector || fallar_salida "el proxy o el lector no arrancaron"
  de_jobit restart jobit-api || fallar_salida "la API no arrancó"
  de_jobit start jobit-mcp || fallar_salida "el MCP no arrancó"
  contesta http://127.0.0.1:3200/ready || fallar_salida "la API no contesta"
  contesta http://127.0.0.1:3301/health || fallar_salida "el MCP no contesta"

  paso "Comprobar el encierro"
  bash "$AQUI/verificar.sh" || fallar_salida "el encierro no es el esperado"

  trap - EXIT INT TERM HUP
  echo
  echo "Listo. Para volver atrás: sudo $AQUI/cambiar.sh --volver-salida"
}

case ${1:-} in
  --revisar) revisar ;;
  --hacer) hacer ;;
  --volver) volver ;;
  --revisar-tareas) revisar_tareas ;;
  --tareas)
    case ${2:-} in
      '') hacer_tareas no ;;
      --con-alertas) hacer_tareas si ;;
      *) echo "Opción desconocida: $2" >&2 && exit 2 ;;
    esac
    ;;
  --volver-tareas) volver_tareas ;;
  --revisar-salida) revisar_salida ;;
  --salida) hacer_salida ;;
  --volver-salida) volver_salida ;;
  --revisar-claves) revisar_claves ;;
  --claves) hacer_claves ;;
  --volver-claves) volver_claves ;;
  *)
    sed -n '2,31s/^# \{0,1\}//p' "${BASH_SOURCE[0]}"
    exit 2
    ;;
esac
