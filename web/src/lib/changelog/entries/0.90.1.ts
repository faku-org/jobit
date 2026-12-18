import type { ChangelogEntry } from '../changelog.ts'

/** v0.90.1 · El script de rangos de Cloudflare vive en el repo y corre en cada deploy */
export const entry: ChangelogEntry = {
  version: '0.90.1',
  audience: 'internal',
  date: '2026-12-18',
  title: {
    es: 'El script que refresca los rangos de Cloudflare vive en el repo',
    en: 'The Cloudflare range refresh script lives in the repo',
    pt: 'O script que atualiza os intervalos da Cloudflare vive no repositório',
  },
  summary: {
    es: '`deploy/refresh-cloudflare-ips.sh` versiona el generador de los snippets `cloudflare-realip.conf` y `cloudflare-edge-gate.conf`. El deploy lo instala en `/home/hermes/deploy/refresh-cloudflare-ips.sh`, lo corre antes de `nginx -t` y restaura el script, el vhost y los snippets anteriores si la validación o la recarga fallan. Un test corre el script con un fixture de rangos oficiales y exige que todos aparezcan en los dos snippets.',
    en: '`deploy/refresh-cloudflare-ips.sh` versions the generator for the `cloudflare-realip.conf` and `cloudflare-edge-gate.conf` snippets. The deploy installs it at `/home/hermes/deploy/refresh-cloudflare-ips.sh`, runs it before `nginx -t`, and restores the previous script, vhost and snippets if validation or reload fails. A test runs the script against a fixture of the official ranges and requires every one to appear in both snippets.',
    pt: '`deploy/refresh-cloudflare-ips.sh` versiona o gerador dos snippets `cloudflare-realip.conf` e `cloudflare-edge-gate.conf`. O deploy o instala em `/home/hermes/deploy/refresh-cloudflare-ips.sh`, o executa antes de `nginx -t` e restaura o script, o vhost e os snippets anteriores se a validação ou a recarga falharem. Um teste roda o script com um fixture dos intervalos oficiais e exige que todos apareçam nos dois snippets.',
  },
  notes: [
    {
      es: 'Interno: hasta ahora el script vivía solo en el host (`~/deploy/refresh-cloudflare-ips.sh`). Pasa a `deploy/refresh-cloudflare-ips.sh` con `set -euo pipefail`, valida los rangos antes de tocar nada y escribe cada snippet con un temporal en su mismo directorio más `mv` atómico; acepta `CLOUDFLARE_REALIP_CONF`, `CLOUDFLARE_EDGE_GATE_CONF`, `CLOUDFLARE_IPS_V4_FILE`, `CLOUDFLARE_IPS_V6_FILE`, `CLOUDFLARE_IPS_V4_URL` y `CLOUDFLARE_IPS_V6_URL` para pruebas. El paso `Install nginx vhost and Cloudflare snippets` instala el script con modo 755, respalda `.prev` y hace rollback si el script, `nginx -t`, la recarga o el chequeo del sitemap fallan. `api/src/proxy-trust.test.ts` agrega un test determinista con los 15 rangos IPv4 y 7 IPv6 oficiales.',
      en: 'Internal: until now the script lived only on the host (`~/deploy/refresh-cloudflare-ips.sh`). It moves to `deploy/refresh-cloudflare-ips.sh` with `set -euo pipefail`, validates the ranges before touching anything, and writes each snippet through a temp file in its own directory plus an atomic `mv`; it accepts `CLOUDFLARE_REALIP_CONF`, `CLOUDFLARE_EDGE_GATE_CONF`, `CLOUDFLARE_IPS_V4_FILE`, `CLOUDFLARE_IPS_V6_FILE`, `CLOUDFLARE_IPS_V4_URL` and `CLOUDFLARE_IPS_V6_URL` for tests. The `Install nginx vhost and Cloudflare snippets` step installs the script with mode 755, backs up `.prev` files, and rolls back if the script, `nginx -t`, reload or sitemap check fails. `api/src/proxy-trust.test.ts` adds a deterministic test with the 15 official IPv4 and 7 IPv6 ranges.',
      pt: 'Interno: até agora o script vivia só no host (`~/deploy/refresh-cloudflare-ips.sh`). Passa para `deploy/refresh-cloudflare-ips.sh` com `set -euo pipefail`, valida os intervalos antes de tocar em nada e grava cada snippet com um temporário no mesmo diretório mais `mv` atômico; aceita `CLOUDFLARE_REALIP_CONF`, `CLOUDFLARE_EDGE_GATE_CONF`, `CLOUDFLARE_IPS_V4_FILE`, `CLOUDFLARE_IPS_V6_FILE`, `CLOUDFLARE_IPS_V4_URL` e `CLOUDFLARE_IPS_V6_URL` para testes. O passo `Install nginx vhost and Cloudflare snippets` instala o script com modo 755, guarda os `.prev` e faz rollback se o script, `nginx -t`, a recarga ou a verificação do sitemap falharem. `api/src/proxy-trust.test.ts` adiciona um teste determinista com os 15 intervalos IPv4 e 7 IPv6 oficiais.',
    },
  ],
  issues: [225],
  where: {
    view: 'changelog',
    check: {
      es: 'No hay nada visible en la app: es interno. Si el script deja de emitir un rango oficial de Cloudflare o el deploy deja de correrlo, `bun run check` se pone rojo.',
      en: 'Nothing visible in the app: this is internal. If the script stops emitting an official Cloudflare range or the deploy stops running it, `bun run check` goes red.',
      pt: 'Nada visível no app: é interno. Se o script deixar de emitir um intervalo oficial da Cloudflare ou o deploy parar de executá-lo, `bun run check` fica vermelho.',
    },
  },
}
