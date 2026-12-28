import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'El deploy reinicia la API y el MCP en contenedores',
    en: 'The deploy restarts the containerized API and MCP',
    pt: 'O deploy reinicia a API e o MCP em contêineres',
  },
  summary: {
    es: 'El deploy instala una unidad oneshot y reinicia los quadlets rootless a través de ella, sin depender de systemctl --user en deploy-sudo. El rsync del estático deja de preservar dueño y grupo.',
    en: 'The deploy installs a oneshot unit and restarts the rootless quadlets through it, without relying on systemctl --user in deploy-sudo. The static-site rsync no longer preserves owner and group.',
    pt: 'O deploy instala uma unidade oneshot e reinicia os quadlets rootless por meio dela, sem depender de systemctl --user no deploy-sudo. O rsync do estático deixa de preservar dono e grupo.',
  },
  notes: [
    {
      es: '`deploy/podman/jobit-quadlet-restart@.service` corre como root y ejecuta `systemctl --user -M jobit@ restart %i`. El deploy la instala en `/etc/systemd/system/` cuando existen los contenedores.',
      en: '`deploy/podman/jobit-quadlet-restart@.service` runs as root and executes `systemctl --user -M jobit@ restart %i`. The deploy installs it in `/etc/systemd/system/` when the containers exist.',
      pt: '`deploy/podman/jobit-quadlet-restart@.service` roda como root e executa `systemctl --user -M jobit@ restart %i`. O deploy a instala em `/etc/systemd/system/` quando os contêineres existem.',
    },
    {
      es: 'El paso del estático usa `rsync -rltO --delete` como el de la API, así el runner no intenta chgrp en `/var/www/jobs.wefaber.net/`.',
      en: 'The static-site step uses `rsync -rltO --delete` like the API step, so the runner does not try to chgrp in `/var/www/jobs.wefaber.net/`.',
      pt: 'A etapa do estático usa `rsync -rltO --delete` como a da API, então o runner não tenta chgrp em `/var/www/jobs.wefaber.net/`.',
    },
  ],
  issues: [417],
  where: {
    view: 'all',
    check: {
      es: 'Un Deploy de develop en verde reinicia la API y el MCP, y `/ready` y `/health` contestan.',
      en: 'A green Deploy from develop restarts the API and the MCP, and `/ready` and `/health` answer.',
      pt: 'Um Deploy de develop em verde reinicia a API e o MCP, e `/ready` e `/health` respondem.',
    },
  },
}
