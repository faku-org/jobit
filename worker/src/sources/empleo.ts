import { htmlToText } from '../careers/text.ts'
import { empleoCategory } from '../categories.ts'
import { checkableUrl } from '../closed.ts'
import { departmentOf, singleDepartment } from '../departments.ts'
import { fetchJson } from '../http.ts'
import type {
  JobDetail,
  JobStub,
  JobType,
  Remote,
  Salary,
  Source,
} from '../types.ts'

const ORIGIN = 'https://empleo.com.uy'
const LIST_ENDPOINT = `${ORIGIN}/wp-json/wp/v2/posts`
const CATEGORY_ENDPOINT = `${ORIGIN}/wp-json/wp/v2/categories`
const FIELDS = 'id,date,date_gmt,link,title,content,categories'

/**
 * Cloudflare le corta la conexión al User-Agent de Chrome que usa el resto del
 * worker (el TLS de Bun no da el parse de un navegador, y lo nota): acá se pide
 * como lo que es y el sitio contesta sin drama. robots.txt permite /wp-json.
 */
const HEADERS = { 'User-Agent': 'jobit-empleo/0.1 (+https://jobs.wefaber.net)' }
const PAGE_SIZE = 100
const MAX_PAGES = 10
const LIST_DELAY_MS = 1200

/**
 * Empleo.com.uy no despublica: los avisos de 2019 siguen publicados. Pedir el
 * archivo entero son 5900 avisos, y el tablero es de lo que se puede postular
 * hoy, así que solo entra la ventana reciente (unos 110 avisos cada 30 días).
 */
const WINDOW_DAYS = 30

/**
 * Categorías que no son puestos: sin categoría (1), empleos públicos (5),
 * artículos (131) y noticias (274). Los llamados del Estado ya entran por
 * Uruguay Concursa, que publica fecha de cierre y requisitos: su re-post acá no
 * agrega nada y duplicaría el aviso.
 */
const NOT_JOBS = '1,5,131,274'

/**
 * Re-posts de BuscoJobs: el aviso solo manda a postular allá y esa oferta ya
 * entra por su propia fuente, con empresa, sueldo y el chequeo de cierre en el
 * ATS. Volver a listarla acá muestra el mismo puesto dos veces, porque
 * Empleo.com.uy no firma la empresa y el dedupe no tiene con qué cruzarlas.
 */
const REPOSTED_BOARD = /https?:\/\/(?:[\w-]+\.)*buscojobs\.com(?:\.uy)?\//i

interface RawPost {
  id: number
  date: string
  date_gmt?: string
  link: string
  title?: { rendered?: string }
  content?: { rendered?: string }
  categories?: number[]
}

interface RawCategory {
  id: number
  slug: string
}

/** Id de categoría a slug; lo que no vino en el listado queda sin rubro. */
type CategoryIndex = Map<number, string>

/** Lo recolectado en esta corrida, por source_id: lo que `fetchDetail` entrega. */
const collected = new Map<string, RawPost>()

/** Los avisos que piden menos de esto no publican un sueldo mensual: es un
 * jornal, un error de tipeo o el precio de otra cosa. La misma ventana que usa
 * el informe de mercado (`salary.ts`). */
const MIN_MONTHLY_PAY = 8_000

const NO_EXPERIENCE =
  /\b(sin experiencia|no requiere experiencia|no se requiere experiencia|primer empleo)\b/i

const pad = (value: string): string => value.padStart(2, '0')

/** WordPress fecha en hora local de Montevideo; `date_gmt` es el mismo en UTC. */
const isoStamp = (post: RawPost): string | null => {
  const stamp = post.date_gmt ?? post.date
  if (!stamp) return null

  const iso = /Z$/.test(stamp) ? stamp : `${stamp}Z`
  return Number.isNaN(Date.parse(iso)) ? null : iso
}

/** "$U 48.000 nominales + comisiones", "$80.052,28 nominales". */
export function parseSalary(text: string): Salary | null {
  const match = text.match(
    /\$\s*U?\s*(\d{1,3}(?:\.\d{3})+|\d{4,})(?:,(\d{1,2}))?/i,
  )
  const digits = match?.[1]?.replaceAll('.', '')
  if (!digits) return null

  const amount = Number(`${digits}.${match?.[2] ?? '0'}`)
  return Number.isFinite(amount) && amount >= MIN_MONTHLY_PAY
    ? { min: amount, max: null, currency: 'UYU' }
    : null
}

const WINDOW =
  /Postulaci[oó]n(?:es)?[^\n]{0,40}?\bdel\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\s+al\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i

const windowDay = (
  day: string | undefined,
  month: string | undefined,
  year: string | undefined,
): string | null => {
  if (!day || !month || !year) return null
  const iso = `${year}-${pad(month)}-${pad(day)}`
  return Number.isNaN(Date.parse(iso)) ? null : iso
}

/** "Postulación del 30/11/2026 al 14/12/2026": cierra el 14. */
export function parseClosesAt(text: string): string | null {
  const match = text.match(WINDOW)
  return windowDay(match?.[4], match?.[5], match?.[6])
}

/** "Postulación del 30/11/2026 al 14/12/2026": abre el 30. */
export function parseOpensAt(text: string): string | null {
  const match = text.match(WINDOW)
  return windowDay(match?.[1], match?.[2], match?.[3])
}

export function isRepost(raw: unknown): boolean {
  if (typeof raw !== 'object' || raw === null) return false
  const html = (raw as RawPost).content?.rendered ?? ''
  return REPOSTED_BOARD.test(html.replaceAll('&amp;', '&'))
}

/**
 * Los avisos que publican ventana de postulación y ya cerraron no entran: el
 * sitio los deja publicados para siempre. Sin ventana publicada no hay señal,
 * y la oferta queda, que es la misma regla que `closed.ts`.
 */
export function isOpen(text: string, now = Date.now()): boolean {
  const closes = parseClosesAt(text)
  return closes === null || Date.parse(`${closes}T23:59:59-03:00`) >= now
}

export function parseVacancies(text: string): number | null {
  const match = text.match(/(\d{1,3})\s*puestos?\s+vacantes?/i)
  const vacancies = match?.[1] ? Number(match[1]) : Number.NaN
  return Number.isFinite(vacancies) && vacancies > 0 ? vacancies : null
}

/** "Pasantía" se anuncia en el título; la jornada, en el cuerpo del aviso. */
export function parseJobType(title: string, text: string): JobType | null {
  if (/\bpasant[ií]a\b|\bpasante\b/i.test(title)) return 'internship'
  if (/\bpart[\s-]?time\b|medio horario|media jornada/i.test(text))
    return 'part_time'
  if (
    /\bfull[\s-]?time\b|jornada completa|tiempo completo|\b4[0-8]\s*horas\b/i.test(
      text,
    )
  )
    return 'full_time'
  return null
}

/** `teletrabajo` es una categoría del sitio; híbrido solo aparece en el texto. */
export function parseRemote(slugs: string[], text: string): Remote | null {
  if (
    slugs.includes('teletrabajo') ||
    /\bteletrabajo\b|\bremoto\b|\bremote\b/i.test(text)
  )
    return 'remote'
  if (/h[ií]brid[oa]/i.test(text)) return 'hybrid'
  return null
}

const EXPERIENCE = /(\d{1,2})\s*(?:a\s*\d{1,2}\s*)?a[ñn]os?\s+de\s+experiencia/i

export function parseExperience(text: string): number | null {
  const match = text.match(EXPERIENCE)
  const years = match?.[1] ? Number(match[1]) : Number.NaN
  return Number.isFinite(years) ? years : null
}

const EDUCATION_RULES: [RegExp, string][] = [
  [
    /t[ií]tulo\s+(de\s+)?(grado|universitari|licenciad|ingenier|doctor)|licenciatura|egresad[oa]\s+universitari|posgrado|maestr[ií]a/i,
    'Título universitario',
  ],
  [
    /t[ií]tulo\s+t[eé]cnic|t[eé]cnic[oa]\s+(terciari|de\s+UTU)|tecnicatura|formaci[oó]n\s+docente/i,
    'Técnico o terciario',
  ],
  [
    /bachillerato\s+completo|ense[ñn]anza\s+secundaria\s+completa|secundaria\s+completa/i,
    'Bachillerato completo',
  ],
  [
    /ciclo\s+b[aá]sico\s+completo|3[°º]?\s+a[ñn]o.*(liceo|secundaria)/i,
    'Ciclo básico completo',
  ],
  [
    /(educaci[oó]n\s+)?primaria\s+completa|escuela\s+primaria\s+completa/i,
    'Primaria completa',
  ],
]

export function parseEducation(text: string): string | null {
  const rule = EDUCATION_RULES.find(([pattern]) => pattern.test(text))
  return rule ? rule[1] : null
}

const REQUIREMENTS_HEADING = /^requisitos(\s+\w+)?\s*:?$/i
const NEXT_HEADING =
  /^(condiciones|c[oó]mo postularte|postulaciones|el puesto|funciones|tareas|se valora|te ofrecemos|ofrecemos|beneficios|comentarios|descripci[oó]n|sobre la empresa)\b/i

/** Lo que el aviso pide, entre el título "Requisitos" y el que sigue. */
export function parseRequirements(text: string): string | null {
  const lines = text.split('\n')
  const start = lines.findIndex((line) =>
    REQUIREMENTS_HEADING.test(line.trim()),
  )
  if (start < 0) return null

  const rest = lines.slice(start + 1)
  const stop = rest.findIndex((line) => NEXT_HEADING.test(line.trim()))
  const body = (stop < 0 ? rest : rest.slice(0, stop)).join('\n').trim()
  return body ? body.slice(0, 1_500).trim() : null
}

/** "Consultora: Manpower." o "Empresa: Advice" es lo único que firma el aviso. */
const SIGNATURE = /^(?:consultora|empresa|organismo|cliente)\s*:\s*(.+)$/im
const NOT_A_NAME = /\b(selecciona|busca|estudio|importante|lider)\b/i

export function companyOf(text: string): string | null {
  const name = text
    .match(SIGNATURE)?.[1]
    ?.replace(/[.,;:\s]+$/, '')
    .trim()
  return name && name.length <= 60 && !NOT_A_NAME.test(name) ? name : null
}

/** El pie del sitio repite "Más llamados de…" y el formulario de publicación. */
const BOILERPLATE =
  /(?:^|\n)\s*(?:m[aá]s llamados\b|en caso de que te interese publicar\b)/i

function describe(post: RawPost): string {
  const text = htmlToText(post.content?.rendered)
    .replace(/^descripci[oó]n\s*/i, '')
    .replace(/^[^\S\n]*‹[^\S\n]*$/gm, '')
  const cut = text.search(BOILERPLATE)

  return (cut < 0 ? text : text.slice(0, cut)).replace(/\n{3,}/g, '\n\n').trim()
}

const ANCHOR = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi
const APPLY_HINT = /postulaci[oó]n|postularte|postularme|ir al sitio/i

/**
 * Varios avisos se postulan en otro portal y lo dicen con un enlace: "Click
 * aquí para ir al sitio de postulaciones" (BuscoJobs, Uruguay Concursa, el ATS
 * de la consultora). Es la página que hay que mirar para saber si sigue abierta.
 */
export function externalApplyUrl(raw: unknown): string | null {
  if (typeof raw !== 'object' || raw === null) return null
  const html = (raw as RawPost).content?.rendered ?? ''

  for (const match of html.matchAll(ANCHOR)) {
    const href = match[1]
    if (!href) continue

    const before = html.slice(
      Math.max(0, (match.index ?? 0) - 120),
      match.index,
    )
    const text = htmlToText(`${before} ${match[2]}`)
    if (!APPLY_HINT.test(text)) continue

    const url = checkableUrl(href.replaceAll('&amp;', '&'))
    if (url) return url
  }
  return null
}

function departmentOfSlugs(slugs: string[]): string | null {
  for (const slug of slugs) {
    const department = departmentOf(slug.replaceAll('-', ' '))
    if (department) return department
  }
  return null
}

function toStub(post: RawPost, index: CategoryIndex): JobStub | null {
  const title = htmlToText(post.title?.rendered)
  const applyUrl = checkableUrl(post.link)
  const datePosted = isoStamp(post)
  if (!title || !applyUrl || !datePosted) return null

  const slugs = (post.categories ?? [])
    .map((category) => index.get(category))
    .filter((slug): slug is string => slug !== undefined)
  if (isRepost(post)) return null

  const text = htmlToText(post.content?.rendered)
  if (!isOpen(text)) return null

  return {
    source: 'empleo',
    source_id: String(post.id),
    title,
    company: companyOf(text),
    department: departmentOfSlugs(slugs) ?? singleDepartment(text),
    city: null,
    category_raw: empleoCategory(slugs, title),
    date_posted: datePosted,
    remote: parseRemote(slugs, text),
    job_type: parseJobType(title, text),
    no_experience:
      slugs.includes('estudiantes-primer-empleo') || NO_EXPERIENCE.test(text),
    apply_url: applyUrl,
  }
}

async function categoryIndex(): Promise<CategoryIndex | null> {
  const list = await fetchJson<RawCategory[]>(
    `${CATEGORY_ENDPOINT}?per_page=100&_fields=id,slug`,
    LIST_DELAY_MS,
    { headers: HEADERS },
  )
  if (!Array.isArray(list) || list.length === 0) return null

  return new Map(
    list.map((category): [number, string] => [category.id, category.slug]),
  )
}

const windowStart = (): string =>
  new Date(Date.now() - WINDOW_DAYS * 86_400_000).toISOString().slice(0, 19)

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  const index = await categoryIndex()
  if (!index) {
    onProgress('no se pudieron leer las categorías de Empleo.com.uy')
    return []
  }

  collected.clear()
  const stubs = new Map<string, JobStub>()
  const after = windowStart()

  for (let page = 1; page <= MAX_PAGES; page++) {
    const url =
      `${LIST_ENDPOINT}?per_page=${PAGE_SIZE}&page=${page}` +
      `&after=${encodeURIComponent(after)}` +
      `&categories_exclude=${NOT_JOBS}&_fields=${FIELDS}`
    const posts = await fetchJson<RawPost[]>(url, LIST_DELAY_MS, {
      headers: HEADERS,
    })
    if (!Array.isArray(posts) || posts.length === 0) break

    for (const post of posts) {
      const id = String(post.id)
      if (collected.has(id)) continue

      const stub = toStub(post, index)
      if (!stub) continue
      collected.set(id, post)
      stubs.set(id, stub)
    }

    onProgress(
      `  página ${page}: ${stubs.size} avisos desde ${after.slice(0, 10)}`,
    )
    if (posts.length < PAGE_SIZE) break
  }

  return [...stubs.values()]
}

function fetchDetail(stub: JobStub): Promise<unknown | null> {
  return Promise.resolve(collected.get(stub.source_id) ?? null)
}

function parseDetail(raw: unknown): JobDetail | null {
  if (typeof raw !== 'object' || raw === null) return null
  const post = raw as RawPost
  const text = htmlToText(post.content?.rendered)
  const title = htmlToText(post.title?.rendered)

  return {
    description: describe(post),
    requirements: parseRequirements(text),
    salary: parseSalary(text),
    experience_years_min: parseExperience(text),
    education_level: parseEducation(text),
    schedule: null,
    vacancies: parseVacancies(text),
    closes_at: parseClosesAt(text),
    opens_at: parseOpensAt(text),
    no_experience: NO_EXPERIENCE.test(text),
    job_type: parseJobType(title, text),
  }
}

/**
 * Empleo.com.uy: portal uruguayo que publica sus avisos con WordPress, así que
 * la API REST del sitio los entrega completos (categoría, fecha y cuerpo) sin
 * clave y de a cien por página. El listado ya trae el detalle: no hay una
 * segunda request por oferta.
 */
export const empleo: Source = {
  id: 'empleo',
  collect,
  fetchDetail,
  parseDetail,
  externalApplyUrl,
}
