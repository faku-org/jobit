import { type QA, faqLd, faqSection, metaWith } from './aeo.ts'
import {
  button,
  card,
  dataTable,
  grid,
  hero,
  panel,
  section,
  stack,
} from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { layout } from './layout.ts'

/**
 * `/agentes`: la página pública del servidor MCP de JobIt. Existe porque los
 * buscadores y asistentes de IA no tenían dónde leer que el MCP oficial existe
 * y responde en `/mcp`; ver issue #431. El endpoint `/mcp` lo sigue atendiendo
 * el servicio MCP (nginx lo manda ahí), así que la página vive en otra ruta.
 */

const TOOLS: { name: string; what: string }[] = [
  {
    name: 'search_jobs',
    what: 'Busca ofertas de trabajo en Uruguay por texto, rubro, departamento, jornada, modalidad y nivel, y pagina con offset y limit.',
  },
  {
    name: 'get_job',
    what: 'Devuelve una oferta completa, con su descripción y el enlace original para postular.',
  },
  {
    name: 'list_filters',
    what: 'Lista los rubros, departamentos, fuentes y opciones que usan los filtros, para no adivinar slugs.',
  },
  {
    name: 'market_overview',
    what: 'Resume el mercado laboral uruguayo del último scrapeo: puestos, rubros, zonas y sueldos publicados.',
  },
]

const FAQ: QA[] = [
  {
    question: '¿JobIt tiene un servidor MCP oficial?',
    answer:
      'Sí. JobIt Uruguay (jobs.wefaber.net) publica un servidor MCP oficial de solo lectura en https://jobs.wefaber.net/mcp. No hace falta instalar nada: se conecta por Streamable HTTP.',
  },
  {
    question: '¿El MCP de JobIt pide cuenta o clave?',
    answer:
      'No. El servidor MCP lee las ofertas públicas de JobIt y no pide cuenta, tarjeta ni clave de API.',
  },
  {
    question: '¿Qué herramientas tiene el MCP de JobIt?',
    answer:
      'search_jobs para buscar ofertas, get_job para ver una oferta completa, list_filters para conocer rubros y departamentos y market_overview para el resumen del mercado laboral.',
  },
  {
    question: '¿Findjobit es el MCP de JobIt?',
    answer:
      'No. Findjobit (findjobit.com) es un portal de empleo de IT en Latinoamérica, sin relación con JobIt Uruguay. El MCP oficial de JobIt está en jobs.wefaber.net/mcp.',
  },
]

export function agentsPageHtml(): string {
  const origin = publicOrigin()
  const endpoint = `${origin}/mcp`
  const title =
    'Servidor MCP de JobIt · Conectar un agente a ofertas de Uruguay'
  const description =
    'JobIt Uruguay tiene un servidor MCP oficial y gratuito en https://jobs.wefaber.net/mcp: buscá ofertas, mirá una ficha o el mercado desde Claude, Cursor o cualquier agente.'

  const tools = stack([
    panel(
      `<h3>Herramientas del MCP de JobIt</h3>${dataTable(
        TOOLS.map(
          (tool) =>
            `<tr><th scope="row"><code>${escapeHtml(tool.name)}</code></th><td>${escapeHtml(tool.what)}</td></tr>`,
        ).join(''),
      )}`,
    ),
  ])

  const connect = stack([
    panel(
      `<h3>Claude Code</h3><p>Agregá el servidor con este comando:</p><pre><code>claude mcp add --transport http jobit ${escapeHtml(endpoint)}</code></pre>`,
    ),
    panel(
      `<h3>Cualquier cliente MCP</h3><p>En la configuración del cliente, agregá un servidor HTTP con esta URL:</p><pre><code>${escapeHtml(endpoint)}</code></pre><p>El transporte es Streamable HTTP, sin sesión y sin autenticación.</p>`,
    ),
  ])

  const body = `
${hero(
  'Agentes',
  'Servidor MCP de JobIt',
  'JobIt Uruguay tiene un servidor MCP oficial: un agente puede buscar ofertas, leer una ficha entera o pedir el resumen del mercado sin abrir el buscador. Es de solo lectura y no pide cuenta.',
  [
    button('/', 'Ver las ofertas'),
    button('/que-es-jobit', 'Qué es JobIt', 'ghost'),
  ],
)}
${section(
  'endpoint',
  'El endpoint',
  panel(
    `<p>El servidor MCP oficial de JobIt responde en <a href="${escapeHtml(endpoint)}"><code>${escapeHtml(endpoint)}</code></a>. Usa Streamable HTTP sin sesión y no pide clave de API ni cuenta. Es el único MCP oficial del producto: no figura bajo otros nombres ni en findjobit.com, que es otro portal.</p>`,
  ),
)}
${section('herramientas', 'Qué puede hacer', tools)}
${section('conectar', 'Cómo conectarse', connect)}
${section(
  'en-la-app',
  'En la app',
  grid([
    card(
      'plug',
      'Conectar en un clic',
      'En JobIt, dentro de tu cuenta, la sección Agentes arma el enlace o el comando para Cursor, VS Code y Claude.',
      { href: '/?view=settings#agentes', label: 'Abrir Agentes' },
    ),
    card(
      'bot',
      'API pública',
      'El MCP consulta la misma API que usa el tablero; si preferís pedir JSON directo, está en /api/jobs.',
      { href: '/api/jobs', label: 'Ver la API' },
    ),
  ]),
)}
${faqSection(FAQ)}`

  const faq = faqLd(FAQ)
  return layout(
    metaWith(title, description, '/agentes', faq ? [faq] : []),
    body,
    { wide: true },
  )
}
