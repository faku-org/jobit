import {
  type PageRow,
  type QueryRow,
  type SearchReport,
  searchReport,
} from './searchconsole.ts'
import type { Result } from './types.ts'
import {
  type AnalyticsExport,
  type Count,
  type Labelled,
  loadAnalyticsExport,
} from './usage.ts'

/**
 * Un solo JSON (y su versión Markdown) para que un agente o una herramienta
 * externa lea lo que la analítica propia ya sabe, y lo que Google Search
 * Console sabe de las búsquedas que no terminaron en una visita.
 *
 * No agrega datos ni llamadas nuevas a los archivos: junta
 * `loadAnalyticsExport` con `searchReport` y calcula los "quick wins" sobre
 * las filas que Google ya devolvió. El navegador de quien busca no participa.
 */
export const ANALYTICS_DIGEST_SCHEMA_VERSION = 1

export interface QuickWin {
  target: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type DigestSearchConsole =
  | { enabled: false }
  | { enabled: true; error: string }
  | {
      enabled: true
      site: string
      from: string
      to: string
      totals: { clicks: number; impressions: number }
      queries: QueryRow[]
      pages: PageRow[]
      quick_wins: { queries: QuickWin[]; pages: QuickWin[] }
    }

export interface AnalyticsDigest {
  schema_version: typeof ANALYTICS_DIGEST_SCHEMA_VERSION
  days: number
  from: string
  to: string
  analytics: AnalyticsExport
  search_console: DigestSearchConsole
}

const quickWins = (
  rows: readonly (QueryRow | PageRow)[],
  keyOf: (row: QueryRow | PageRow) => string,
): QuickWin[] =>
  rows
    .filter(
      (row) => row.impressions > 0 && row.position > 3 && row.position <= 20,
    )
    .sort((a, b) => b.impressions - a.impressions || a.position - b.position)
    .slice(0, 5)
    .map((row) => ({
      target: keyOf(row),
      clicks: row.clicks,
      impressions: row.impressions,
      ctr: row.ctr,
      position: row.position,
    }))

export function buildAnalyticsDigest(
  analytics: AnalyticsExport,
  search: Result<SearchReport> | null,
): AnalyticsDigest {
  let searchConsole: DigestSearchConsole
  if (search === null) {
    searchConsole = { enabled: false }
  } else if (!search.ok) {
    searchConsole = { enabled: true, error: search.error }
  } else {
    const report = search.value
    searchConsole = {
      enabled: true,
      site: report.site,
      from: report.from,
      to: report.to,
      totals: report.totals,
      queries: report.rows,
      pages: report.pages,
      quick_wins: {
        queries: quickWins(report.rows, (row) =>
          'query' in row ? row.query : '',
        ),
        pages: quickWins(report.pages, (row) =>
          'page' in row ? row.page : '',
        ),
      },
    }
  }

  return {
    schema_version: ANALYTICS_DIGEST_SCHEMA_VERSION,
    days: analytics.days,
    from: analytics.from,
    to: analytics.to,
    analytics,
    search_console: searchConsole,
  }
}

export async function loadAnalyticsDigest(
  days: number,
  options: { today?: Date; fetcher?: typeof fetch } = {},
): Promise<AnalyticsDigest> {
  const gscDays = Math.min(Math.max(days, 7), 90)
  const [analytics, search] = await Promise.all([
    loadAnalyticsExport(days, options.today),
    searchReport(gscDays, options.fetcher),
  ])
  return buildAnalyticsDigest(analytics, search)
}

const number = new Intl.NumberFormat('es-UY')

const countLine = (row: Count): string =>
  `- ${row.value}: ${number.format(row.count)}`
const labelledLine = (row: Labelled): string =>
  `- ${row.label}: ${number.format(row.count)}`

const list = <T>(
  title: string,
  rows: readonly T[],
  line: (row: T) => string,
): string =>
  `### ${title}\n\n${
    rows.length === 0 ? '- (sin datos)' : rows.slice(0, 10).map(line).join('\n')
  }`

const escapeCell = (value: string): string =>
  value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|')

function table(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(' | ')} |`
  const rule = `| ${headers.map(() => '---').join(' | ')} |`
  const body = rows.map((row) => `| ${row.map(escapeCell).join(' | ')} |`)
  return [head, rule, ...body].join('\n')
}

const gscSection = (search: DigestSearchConsole): string => {
  if (!search.enabled) {
    return '## Google Search Console\n\nApagado (faltan `GSC_SITE_URL` y la cuenta de servicio; ver `docs/search-console.md`).'
  }
  if ('error' in search) {
    return `## Google Search Console\n\nNo disponible: ${search.error}`
  }

  const queryRows = search.queries
    .slice(0, 10)
    .map((row) => [
      row.query,
      String(row.clicks),
      String(row.impressions),
      `${(row.ctr * 100).toFixed(1)}%`,
      row.position.toFixed(1),
    ])
  const pageRows = search.pages
    .slice(0, 10)
    .map((row) => [
      row.page,
      String(row.clicks),
      String(row.impressions),
      `${(row.ctr * 100).toFixed(1)}%`,
      row.position.toFixed(1),
    ])
  const winRows = (rows: QuickWin[]): string[][] =>
    rows.map((row) => [
      row.target,
      String(row.clicks),
      String(row.impressions),
      `${(row.ctr * 100).toFixed(1)}%`,
      row.position.toFixed(1),
    ])

  const parts = [
    '## Google Search Console',
    `Sitio: ${search.site} · ${search.from} a ${search.to} · ${number.format(search.totals.clicks)} clics y ${number.format(search.totals.impressions)} impresiones en las consultas de arriba.`,
  ]
  if (queryRows.length > 0) {
    parts.push(
      '### Consultas\n\n' +
        table(['Consulta', 'Clics', 'Impr.', 'CTR', 'Pos.'], queryRows),
    )
  }
  if (pageRows.length > 0) {
    parts.push(
      '### Páginas\n\n' +
        table(['Página', 'Clics', 'Impr.', 'CTR', 'Pos.'], pageRows),
    )
  }
  if (search.quick_wins.queries.length > 0) {
    parts.push(
      '### Quick wins por consulta (posición 4 a 20)\n\n' +
        table(
          ['Consulta', 'Clics', 'Impr.', 'CTR', 'Pos.'],
          winRows(search.quick_wins.queries),
        ),
    )
  }
  if (search.quick_wins.pages.length > 0) {
    parts.push(
      '### Quick wins por página (posición 4 a 20)\n\n' +
        table(
          ['Página', 'Clics', 'Impr.', 'CTR', 'Pos.'],
          winRows(search.quick_wins.pages),
        ),
    )
  }
  return parts.join('\n\n')
}

/** Versión Markdown para leer en una terminal o pegar en el brief de un agente. */
export function renderAnalyticsDigest(digest: AnalyticsDigest): string {
  const a = digest.analytics
  const totals = a.totals
  const emptyShare =
    totals.searches === 0 ? 0 : (totals.empty_searches / totals.searches) * 100

  const activity = [
    `# JobIt · Resumen de analítica (${digest.from} a ${digest.to})`,
    `${number.format(digest.days)} días. Datos propios anónimos + Search Console.`,
    '## Actividad',
    [
      `- Búsquedas: ${number.format(totals.searches)} (sin resultados: ${number.format(totals.empty_searches)}, ${emptyShare.toFixed(1)}%)`,
      `- Postulaciones: ${number.format(totals.applies)} · Guardadas: ${number.format(totals.saved)} · Empresas postuladas: ${number.format(totals.applications)}`,
      `- Entrevistas: ${number.format(totals.interviews)} · Cerradas: ${number.format(totals.closed)}`,
      `- Búsquedas de servicios: ${number.format(totals.service_searches)} (sin resultados: ${number.format(totals.empty_service_searches)})`,
      `- Resúmenes diarios recibidos: ${number.format(totals.summaries)} · Tests terminados: ${number.format(totals.test_done)}`,
    ].join('\n'),
    list('Qué se busca', a.roles, labelledLine),
    list('Se busca y no hay', a.empty_roles, labelledLine),
    list('Rubros buscados', a.categories, labelledLine),
    list('Filtros usados', a.filters, countLine),
    list('Secciones más vistas', a.sections, countLine),
    list('Fuentes del perfil', a.sources, countLine),
    list(
      'Ofertas con más interacción',
      a.top_offers,
      (row) =>
        `- ${row.title || row.id}${row.company ? ` · ${row.company}` : ''}: ${number.format(row.count)}`,
    ),
    list(
      'Servicios con más interacción',
      a.top_services,
      (row) =>
        `- ${row.title || row.id}: ${number.format(row.views)} vistas, ${number.format(row.contacts)} contactos`,
    ),
    list(
      'Rubros con demanda y sin servicio publicado',
      a.services.unmet,
      labelledLine,
    ),
  ]

  return [...activity, gscSection(digest.search_console)].join('\n\n') + '\n'
}
