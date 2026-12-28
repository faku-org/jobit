import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'JobIt se conecta a los agentes de IA por MCP',
    en: 'JobIt connects to AI agents through MCP',
    pt: 'O JobIt se conecta aos agentes de IA por MCP',
  },
  summary: {
    es: 'Nueva página /agentes con el servidor MCP oficial de JobIt, y las herramientas del proyecto en llms.txt: sueldo líquido, traslado, indicadores e IRPF.',
    en: 'New /agentes page with JobIt official MCP server, and the project tools in llms.txt: net salary, commute costs, indicators and IRPF.',
    pt: 'Nova página /agentes com o servidor MCP oficial do JobIt, e as ferramentas do projeto no llms.txt: salário líquido, deslocamento, indicadores e IRPF.',
  },
  notes: [
    {
      es: '/agentes explica el endpoint https://jobs.wefaber.net/mcp, sus herramientas (search_jobs, get_job, market_overview, list_filters) y cómo conectarse desde Claude Code o cualquier cliente MCP. llms.txt y llms-full.txt listan el MCP y las herramientas: calculadora de sueldo líquido con traslado, indicadores para emprendedores y escala del IRPF.',
      en: '/agentes explains the https://jobs.wefaber.net/mcp endpoint, its tools (search_jobs, get_job, market_overview, list_filters) and how to connect from Claude Code or any MCP client. llms.txt and llms-full.txt list the MCP and the tools: net salary calculator with commute costs, business indicators and the IRPF brackets.',
      pt: '/agentes explica o endpoint https://jobs.wefaber.net/mcp, suas ferramentas (search_jobs, get_job, market_overview, list_filters) e como conectar pelo Claude Code ou qualquer cliente MCP. llms.txt e llms-full.txt listam o MCP e as ferramentas: calculadora de salário líquido com deslocamento, indicadores para empreendedores e escala do IRPF.',
    },
    {
      es: 'findjobit.com (Findjobit, portal de IT en Latinoamérica) se suma a usejobit.com, jobitt.com y jobit.com.ar como un sitio que no es JobIt Uruguay, en /que-es-jobit, el JSON-LD de la portada y los llms.',
      en: 'findjobit.com (Findjobit, an IT job board for Latin America) joins usejobit.com, jobitt.com and jobit.com.ar as a site that is not JobIt Uruguay, in /que-es-jobit, the home JSON-LD and the llms files.',
      pt: 'findjobit.com (Findjobit, portal de TI na América Latina) se soma a usejobit.com, jobitt.com e jobit.com.ar como um site que não é o JobIt Uruguai, em /que-es-jobit, no JSON-LD da capa e nos llms.',
    },
    {
      es: 'Interno: /agentes queda en el sitemap y el pie, y nginx y Vite la enrutan a la API.',
      en: 'Internal: /agentes is in the sitemap and footer, and nginx and Vite route it to the API.',
      pt: 'Interno: /agentes fica no sitemap e no rodapé, e nginx e Vite a enviam para a API.',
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
