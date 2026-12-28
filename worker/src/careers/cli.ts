/**
 * Reads the discovered careers pages and updates worker/output/careers-state.json.
 * Does not touch jobs.json: the offers join it through the normal scrape when
 * JOBIT_CAREERS=1 (see docs/descubrimiento-empleos.md).
 *
 *   bun run careers:scrape [--max-pages 20] [--max-render 40] [--only gupy] [--status unstructured] [--force]
 */
import { createCtx } from './http.ts'
import { readOptions } from './options.ts'
import { scrapeCareers } from './scrape.ts'

const options = readOptions(process.env, process.argv.slice(2))
console.log(
  `Render: ${options.renderer ? `activo (${options.renderer.model}), tope ${options.renderer.maxPages} páginas` : 'apagado (sin JOBIT_LLM_URL y JOBIT_LLM_MODEL)'}`,
)
const { report } = await scrapeCareers(options, createCtx({ log: console.log }))

console.log(
  `\n${report.checked} páginas leídas, ${report.skipped} al día, ${report.offers} ofertas en el estado` +
    `\nestados: ${JSON.stringify(report.byStatus)}` +
    `\nestrategias: ${JSON.stringify(report.byStrategy)}` +
    `\npáginas renderizadas: ${report.renderCalls}`,
)
