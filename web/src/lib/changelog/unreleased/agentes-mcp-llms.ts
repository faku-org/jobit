import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'El MCP y las herramientas de JobIt se pueden encontrar',
    en: 'JobIt MCP and tools can be found',
    pt: 'O MCP e as ferramentas do JobIt podem ser encontrados',
  },
  summary: {
    es: 'Nueva página /agentes del servidor MCP oficial, herramientas en llms.txt y Findjobit en la desambiguación.',
    en: 'New /agentes page for the official MCP server, tools in llms.txt, and Findjobit in the disambiguation.',
    pt: 'Nova página /agentes do servidor MCP oficial, ferramentas no llms.txt e Findjobit na desambiguação.',
  },
  notes: [
    {
      es: '/agentes explica el endpoint https://jobs.wefaber.net/mcp, sus herramientas y cómo conectarse desde Claude Code o cualquier cliente MCP. llms.txt y llms-full.txt listan el MCP, la calculadora de sueldo líquido, el traslado, los indicadores y la escala del IRPF.',
      en: '/agentes explains the https://jobs.wefaber.net/mcp endpoint, its tools and how to connect from Claude Code or any MCP client. llms.txt and llms-full.txt list the MCP, the net salary calculator, commute costs, business indicators and the IRPF brackets.',
      pt: '/agentes explica o endpoint https://jobs.wefaber.net/mcp, suas ferramentas e como conectar pelo Claude Code ou qualquer cliente MCP. llms.txt e llms-full.txt listam o MCP, a calculadora de salário líquido, o deslocamento, os indicadores e a escala do IRPF.',
    },
    {
      es: 'findjobit.com se suma a usejobit.com, jobitt.com y jobit.com.ar como un sitio que no es JobIt Uruguay.',
      en: 'findjobit.com joins usejobit.com, jobitt.com and jobit.com.ar as a site that is not JobIt Uruguay.',
      pt: 'findjobit.com se soma a usejobit.com, jobitt.com e jobit.com.ar como um site que não é o JobIt Uruguai.',
    },
  ],
  issues: [431],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /agentes, /llms.txt y /llms-full.txt.',
      en: 'Open /agentes, /llms.txt and /llms-full.txt.',
      pt: 'Abra /agentes, /llms.txt e /llms-full.txt.',
    },
  },
}
