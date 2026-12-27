import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { type Count, factsOf, offersOf, reportOf } from './role-facts.ts'
import { ROLES } from './roles.ts'
import type { Job } from './types.ts'

/**
 * Cuenta qué piden las ofertas de un puesto sobre `output/jobs.json`.
 *
 *   bun run patrones                       los puestos y cuántas ofertas tienen
 *   bun run patrones cajero                el informe de uno
 *   bun run patrones cajero --ejemplos 5   suma avisos leídos, para revisarlos
 *
 * Solo lee el archivo local: no llama a la API, no usa modelos y no escribe.
 */
const JOBS_PATH = resolve(import.meta.dir, '../output/jobs.json')

/** Con menos textos distintos, un par de empresas mueven cualquier conteo. */
const ENOUGH = 50
const TIGHT = 25

function die(message: string): never {
  console.error(message)
  process.exit(1)
}

async function readJobs(path: string): Promise<Job[]> {
  const file = Bun.file(path)
  if (!(await file.exists())) {
    die(`no está ${path}: corré antes \`bun run scrape\``)
  }
  const payload: unknown = await file.json()
  const jobs =
    typeof payload === 'object' && payload !== null
      ? (payload as { jobs?: unknown }).jobs
      : null
  if (!Array.isArray(jobs)) die(`${path} no tiene la forma de jobs.json`)
  return jobs as Job[]
}

const percent = (part: number, total: number): string =>
  total === 0 ? '0 %' : `${Math.round((part / total) * 100)} %`

const money = (value: number): string => `$${value.toLocaleString('es-UY')}`

function printCounts(
  title: string,
  counts: Count[],
  offers: number,
  texts: number,
): void {
  console.log(`\n## ${title}\n`)
  for (const count of counts) {
    console.log(
      `- ${count.label}: ${count.offers} de ${offers} ofertas, ${count.texts} de ${texts} textos (${percent(count.texts, texts)})`,
    )
  }
}

function printRoles(jobs: Job[]): void {
  const rows = ROLES.map((role) => reportOf(jobs, role))
    .filter(({ found }) => found > 0)
    .sort((a, b) => b.texts - a.texts)

  console.log(`# Puestos en ${jobs.length} ofertas\n`)
  console.log('| Puesto | Ofertas | Con texto | Textos distintos | Alcanza |')
  console.log('| --- | ---: | ---: | ---: | --- |')
  for (const { role, found, offers, texts } of rows) {
    const enough = texts >= ENOUGH ? 'sí' : texts >= TIGHT ? 'justo' : 'no'
    console.log(
      `| ${role.slug} | ${found} | ${offers} | ${texts} | ${enough} |`,
    )
  }
}

function printRole(jobs: Job[], slug: string, examples: number): void {
  const role = ROLES.find((known) => known.slug === slug)
  if (!role) {
    die(
      `no conozco el puesto "${slug}". Hay: ${ROLES.map((known) => known.slug).join(', ')}`,
    )
  }
  const report = reportOf(jobs, role)
  const { found, offers, texts, pay } = report

  console.log(`# ${role.label}\n`)
  console.log(
    `${found} ofertas con el puesto en el título, ${found - offers} sin descripción. Los conteos son sobre ${offers} ofertas y ${texts} textos distintos.`,
  )
  if (offers === 0) return
  if (report.repeated.length > 0) {
    const list = report.repeated
      .map((group) => `${group.company ?? 'sin empresa'} ${group.offers}`)
      .join(', ')
    console.log(`Textos más repetidos: ${list}.`)
  }

  printCounts('Experiencia', report.experience, offers, texts)
  printCounts('Estudios', report.education, offers, texts)
  printCounts('Condiciones', report.conditions, offers, texts)
  printCounts('Tareas', report.tasks, offers, texts)

  console.log('\n## Sueldo\n')
  console.log(
    pay.summary
      ? `- Mediana ${money(pay.summary.median)}, de ${money(pay.summary.min)} a ${money(pay.summary.max)}, sobre ${pay.texts} textos con sueldo creíble de ${texts}. No separa jornada completa de medio horario.`
      : `- ${pay.texts} textos con sueldo creíble de ${texts}: no alcanza para una mediana.`,
  )

  if (report.phrases.length > 0) {
    console.log('\n## Frases que se repiten en las tareas\n')
    for (const phrase of report.phrases) {
      console.log(`- ${phrase.label}: ${phrase.texts} textos`)
    }
  }

  const readable = offersOf(jobs, role).filter((job) => job.description.trim())
  const step = Math.max(1, Math.floor(readable.length / Math.max(1, examples)))
  /** Repartidos por la lista: los primeros suelen ser de una sola fuente. */
  const sample = readable.filter((_, i) => i % step === 0).slice(0, examples)
  for (const job of sample) {
    const facts = factsOf(job)
    console.log(`\n---\n\n${job.title} (${job.company ?? 'sin empresa'})`)
    console.log(job.apply_url)
    console.log(
      `Leído: experiencia ${facts.experience}, estudios ${facts.education ?? 'no dice'}, condiciones [${facts.conditions.join(', ')}], tareas [${facts.tasks.join(', ')}]\n`,
    )
    console.log(job.description.trim())
  }
}

const { values, positionals } = parseArgs({
  args: Bun.argv.slice(2),
  allowPositionals: true,
  options: {
    archivo: { type: 'string', default: JOBS_PATH },
    ejemplos: { type: 'string', default: '0' },
  },
})
const examples = Number(values.ejemplos)
if (!Number.isInteger(examples) || examples < 0) {
  die('--ejemplos espera un número entero')
}

const [slug] = positionals
if (examples > 0 && !slug) {
  die('--ejemplos va con un puesto: bun run patrones cajero --ejemplos 5')
}

const jobs = await readJobs(resolve(values.archivo))
if (slug) printRole(jobs, slug, examples)
else printRoles(jobs)
