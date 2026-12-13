import type { ChangelogEntry } from '../changelog.ts'

/** v0.52.0 · Agentes: todo entra en el panel y apunta al MCP público */
export const entry: ChangelogEntry = {
  version: '0.52.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Conectar un agente, sin salirse del panel',
    en: 'Connecting an agent, without leaving the panel',
    pt: 'Conectar um agente, sem sair do painel',
  },
  summary: {
    es: 'En Preferencias → Agentes, la configuración manual se elige con dos pestañas, Por URL y En tu máquina, y ya no se sale del recuadro. Los enlaces y el comando de Claude Code apuntan siempre al MCP público de JobIt.',
    en: 'In Preferences → Agents, manual setup is picked with two tabs, By URL and On your machine, and no longer spills out of the panel. The links and the Claude Code command always point to JobIt’s public MCP.',
    pt: 'Em Preferências → Agentes, a configuração manual é escolhida com duas abas, Por URL e Na sua máquina, e não sai mais do quadro. Os links e o comando do Claude Code apontam sempre para o MCP público do JobIt.',
  },
  notes: [
    {
      es: 'Los enlaces usan `PUBLIC_ORIGIN` (`https://jobs.wefaber.net`, se cambia con `VITE_PUBLIC_ORIGIN` al compilar), nunca el origen de la página: en desarrollo ya no dan localhost.',
      en: 'Links use `PUBLIC_ORIGIN` (`https://jobs.wefaber.net`, overridable with `VITE_PUBLIC_ORIGIN` at build time), never the page origin: in development they no longer give localhost.',
      pt: 'Os links usam `PUBLIC_ORIGIN` (`https://jobs.wefaber.net`, alterável com `VITE_PUBLIC_ORIGIN` no build), nunca a origem da página: em desenvolvimento não dão mais localhost.',
    },
  ],
  issues: [165],
  where: {
    view: 'settings',
    section: 'agentes',
    check: {
      es: 'Abrí Preferencias → Agentes, cambiá entre Por URL y En tu máquina: todo queda dentro del panel y la URL es la de jobs.wefaber.net.',
      en: 'Open Preferences → Agents and switch between By URL and On your machine: everything stays inside the panel and the URL is jobs.wefaber.net.',
      pt: 'Abra Preferências → Agentes e alterne entre Por URL e Na sua máquina: tudo fica dentro do painel e a URL é a de jobs.wefaber.net.',
    },
  },
}
