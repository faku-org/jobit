import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'La API y el MCP, listos para correr en contenedores separados',
    en: 'The API and the MCP, ready to run in separate containers',
    pt: 'A API e o MCP, prontos para rodar em contêineres separados',
  },
  summary: {
    es: 'Configuración de Podman sin root con una red interna. El MCP queda sin internet y sin acceso a los datos. No cambia nada hasta hacer el paso a mano en el servidor.',
    en: 'Rootless Podman setup with an internal network. The MCP has no internet and no access to the data. Nothing changes until the switch is made by hand on the server.',
    pt: 'Configuração do Podman sem root com uma rede interna. O MCP fica sem internet e sem acesso aos dados. Nada muda até a troca ser feita à mão no servidor.',
  },
  notes: [
    {
      es: 'El plan por etapas y los pasos están en `docs/contenedores.md`.',
      en: 'The staged plan and the steps are in `docs/contenedores.md`.',
      pt: 'O plano por etapas e os passos estão em `docs/contenedores.md`.',
    },
    {
      es: '`deploy/podman/cambiar.sh` revisa el servidor, hace el cambio con respaldo y vuelve atrás solo si algo falla.',
      en: '`deploy/podman/cambiar.sh` checks the server, makes the switch with a backup, and rolls back by itself if anything fails.',
      pt: '`deploy/podman/cambiar.sh` verifica o servidor, faz a troca com backup e volta atrás sozinho se algo falhar.',
    },
  ],
  issues: [402],
  where: {
    view: 'all',
    check: {
      es: 'Después del cambio en el servidor, `deploy/podman/verificar.sh` termina en «Todo bien».',
      en: 'After the switch on the server, `deploy/podman/verificar.sh` ends with “Todo bien”.',
      pt: 'Depois da troca no servidor, `deploy/podman/verificar.sh` termina em «Todo bien».',
    },
  },
}
