#!/usr/bin/env bash
# Mantiene en sincronia los dos snippets que dependen de los rangos de Cloudflare:
#
#  1) cloudflare-realip.conf  -> set_real_ip_from + real_ip_header CF-Connecting-IP.
#     Sin esto $remote_addr es la IP del borde (198.41.x.x), el vhost pasa esa IP como
#     X-Real-IP y el panel la guarda: la auditoria y el limite de intentos quedan atados a
#     un proxy compartido en vez de al cliente.
#
#  2) cloudflare-edge-gate.conf -> map/geo $cf_edge_allowed, el gate de origen de los vhosts
#     que solo deben ser alcanzables desde el edge (ej. nexus.wefaber.net con Cloudflare
#     Access). NO se puede usar allow/deny para eso: con realip activo $remote_addr es la IP
#     REAL del cliente, asi que `allow <rangos CF>; deny all;` deja a todos afuera con 403.
#
# Fuente en el repo: deploy/refresh-cloudflare-ips.sh. El deploy lo corre desde
# el repo (salidas en temporales) e instala los snippets antes de nginx -t.
#
# Refrescar a mano cuando Cloudflare publique rangos nuevos, desde el repo:
#   sudo ./deploy/refresh-cloudflare-ips.sh && sudo nginx -t && sudo systemctl reload nginx
#
# Las rutas y las entradas se pueden pisar por entorno (tests):
#   CLOUDFLARE_REALIP_CONF, CLOUDFLARE_EDGE_GATE_CONF,
#   CLOUDFLARE_IPS_V4_FILE, CLOUDFLARE_IPS_V6_FILE,
#   CLOUDFLARE_IPS_V4_URL, CLOUDFLARE_IPS_V6_URL
set -euo pipefail

REALIP=${CLOUDFLARE_REALIP_CONF:-/etc/nginx/snippets/cloudflare-realip.conf}
GATE=${CLOUDFLARE_EDGE_GATE_CONF:-/etc/nginx/snippets/cloudflare-edge-gate.conf}
V4_URL=${CLOUDFLARE_IPS_V4_URL:-https://www.cloudflare.com/ips-v4}
V6_URL=${CLOUDFLARE_IPS_V6_URL:-https://www.cloudflare.com/ips-v6}
V4_FILE=${CLOUDFLARE_IPS_V4_FILE:-}
V6_FILE=${CLOUDFLARE_IPS_V6_FILE:-}

normalize() {
  tr -d '\r' | sed 's/#.*//' | tr -s '[:space:]' '\n' | sed '/^$/d'
}

fetch() { # $1 = archivo local (opcional), $2 = URL
  if [ -n "$1" ]; then
    cat "$1"
  else
    curl -fsS -m 20 "$2"
  fi
}

validate() { # $1 = nombre, $2 = lista, $3 = regex CIDR
  local name=$1 list=$2 pattern=$3 ip
  if [ -z "$list" ]; then
    echo "$name: lista de rangos vacía" >&2
    exit 1
  fi
  while IFS= read -r ip; do
    if [[ ! $ip =~ $pattern ]]; then
      echo "$name: rango inválido: $ip" >&2
      exit 1
    fi
  done <<< "$list"
}

V4=$(fetch "$V4_FILE" "$V4_URL" | normalize)
V6=$(fetch "$V6_FILE" "$V6_URL" | normalize)

V4_PATTERN='^([0-9]{1,3}\.){3}[0-9]{1,3}/(3[0-2]|[12]?[0-9])$'
V6_PATTERN='^[0-9a-fA-F:]+/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$'
validate "Cloudflare IPv4" "$V4" "$V4_PATTERN"
validate "Cloudflare IPv6" "$V6" "$V6_PATTERN"

# Los temporales van en el mismo directorio que cada snippet para que el mv
# final sea un rename atómico (mismo filesystem).
TMP_REALIP=$(mktemp "$(dirname "$REALIP")/.cloudflare-realip.XXXXXX")
TMP_GATE=$(mktemp "$(dirname "$GATE")/.cloudflare-edge-gate.XXXXXX")
trap 'rm -f "$TMP_REALIP" "$TMP_GATE"' EXIT

{
  echo "# Rangos de Cloudflare (fuente: cloudflare.com/ips-v4 y /ips-v6)."
  echo "# Generado por ~/deploy/refresh-cloudflare-ips.sh — no editar a mano."
  while IFS= read -r ip; do
    echo "set_real_ip_from ${ip};"
  done <<< "$V4"
  while IFS= read -r ip; do
    echo "set_real_ip_from ${ip};"
  done <<< "$V6"
  echo "# Solo cuando la conexion viene de esos rangos nginx reemplaza la IP."
  echo "real_ip_header CF-Connecting-IP;"
} > "$TMP_REALIP"

{
  cat <<'CAB'
# Gate de origen para vhosts proxied: solo acepta conexiones que vengan del edge de
# Cloudflare (o del propio host). Cierra el bypass por IP publica directa.
#
# Generado por ~/deploy/refresh-cloudflare-ips.sh — no editar a mano.
# Uso en el vhost:  if ($cf_edge_allowed = 0) { return 403; }
#
# POR QUE NO allow/deny: cloudflare-realip.conf reescribe $remote_addr a la IP real del
# cliente (CF-Connecting-IP), y ngx_http_access_module compara contra esa IP ya reescrita:
# `allow <rangos CF>; deny all;` devuelve 403 a TODOS los usuarios legitimos, despues del
# login. El chequeo va sobre el par de la conexion ($realip_remote_addr).

# Peer de la conexion: si realip no aplico (conexion directa, loopback) esta vacio y se usa
# $remote_addr.
map $realip_remote_addr $cf_peer_addr {
    default  $realip_remote_addr;
    ""       $remote_addr;
}

geo $cf_peer_addr $cf_edge_allowed {
    default 0;

    # Loopback (pruebas del host y de los contenedores)
    127.0.0.1/32 1;
    ::1/128 1;
CAB
  echo
  echo "    # Cloudflare IPv4 - https://www.cloudflare.com/ips-v4"
  while IFS= read -r ip; do echo "    ${ip} 1;"; done <<< "$V4"
  echo
  echo "    # Cloudflare IPv6 - https://www.cloudflare.com/ips-v6"
  while IFS= read -r ip; do echo "    ${ip} 1;"; done <<< "$V6"
  echo "}"
} > "$TMP_GATE"

chmod 0644 "$TMP_REALIP" "$TMP_GATE"
mv -f "$TMP_REALIP" "$REALIP"
mv -f "$TMP_GATE" "$GATE"
echo "escritos $REALIP y $GATE ($(grep -c '^set_real_ip_from' "$REALIP") rangos)"
