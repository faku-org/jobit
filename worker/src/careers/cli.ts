/**
 * Reads the discovered careers pages and updates worker/output/careers-state.json.
 * Does not touch jobs.json: the offers join it through the normal scrape when
 * JOBIT_CAREERS=1 (see docs/descubrimiento-empleos.md).
 *
 *   bun run careers:scrape [--max-pages 20] [--max-firecrawl-usd 0.5] [--only gupy] [--status unstructured] [--force]
 */
import { createCtx } from './http.ts'
import { readOptions } from './options.ts'
import { scrapeCareers } from './scrape.ts'

const options = readOptions(process.env, process.argv.slice(2))
console.log(
  `Firecrawl: ${options.firecrawl ? `activo, tope US$${options.firecrawl.maxUsd}` : 'apagado (sin JOBIT_FIRECRAWL_TOKEN)'}`,
)
const { report } = await scrapeCareers(options, createCtx({ log: console.log }))

console.log(
  `\n${report.checked} páginas leídas, ${report.skipped} al día, ${report.offers} ofertas en el estado` +
    `\nestados: ${JSON.stringify(report.byStatus)}` +
    `\nestrategias: ${JSON.stringify(report.byStrategy)}` +
    `\nFirecrawl: ${report.firecrawlCalls} llamadas, ${options.firecrawl?.credits ?? 0} créditos, ~US$${report.firecrawlUsd.toFixed(3)}`,
)
