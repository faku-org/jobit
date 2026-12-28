import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'El deploy instala los snippets de Cloudflare sin sudo a un script propio',
    en: 'The deploy installs the Cloudflare snippets without sudo to a custom script',
    pt: 'O deploy instala os snippets da Cloudflare sem sudo para um script próprio',
  },
  summary: {
    es: 'El paso de nginx del deploy corre deploy/refresh-cloudflare-ips.sh desde el repo hacia temporales e instala los snippets con sudo install, dentro de las rutas que admite deploy-sudo.',
    en: 'The deploy nginx step runs deploy/refresh-cloudflare-ips.sh from the repo into temp files and installs the snippets with sudo install, inside the paths deploy-sudo allows.',
    pt: 'A etapa de nginx do deploy roda deploy/refresh-cloudflare-ips.sh do repositório para temporários e instala os snippets com sudo install, dentro dos caminhos que o deploy-sudo permite.',
  },
  notes: [
    {
      es: 'Se dejó de escribir en `/home/hermes/deploy/refresh-cloudflare-ips.sh` (fuera de las rutas de deploy-sudo) y de ejecutar `sudo` sobre el script. El respaldo `.prev` queda para el vhost y los dos snippets.',
      en: 'Writes to `/home/hermes/deploy/refresh-cloudflare-ips.sh` (outside deploy-sudo paths) and running `sudo` on the script are gone. The `.prev` backup stays for the vhost and both snippets.',
      pt: 'Deixou de escrever em `/home/hermes/deploy/refresh-cloudflare-ips.sh` (fora dos caminhos do deploy-sudo) e de executar `sudo` no script. O backup `.prev` fica para o vhost e os dois snippets.',
    },
  ],
  issues: [419],
  where: {
    view: 'all',
    check: {
      es: 'Un Deploy de develop en verde actualiza el vhost y los snippets, y `/ready` y `/sitemap.xml` contestan.',
      en: 'A green Deploy from develop updates the vhost and snippets, and `/ready` and `/sitemap.xml` answer.',
      pt: 'Um Deploy de develop em verde atualiza o vhost e os snippets, e `/ready` e `/sitemap.xml` respondem.',
    },
  },
}
