import { buscojobsCategory, titleCategory } from '../categories.ts'
import { checkableUrl } from '../closed.ts'
import { departmentOf } from '../departments.ts'
import { fetchJson, fetchText } from '../http.ts'
import type {
  ApplyMode,
  JobDetail,
  JobStub,
  JobType,
  Remote,
  Salary,
  Source,
  SourceQuestion,
} from '../types.ts'

const ORIGIN = 'https://www.buscojobs.com.uy'
const LIST_DELAY_MS = 1200
const DETAIL_DELAY_MS = 400

interface RawListItem {
  IdOferta: number
  CargoVacante: string
  NombreEmpresa: string | null
  Confidencial: number
  EsPasantia: number
  PrimerEmpleo: number
  PermiteTeletrabajo: number
  PermiteTrabajoHibrido: number
  FechaInicio: string
  Departamento: { Nombre: string } | null
  Ciudad: { Nombre: string } | null
}

interface RawFacet {
  name: string
  value: string
  count: number
}

interface RawListing {
  pageProps?: {
    resultadosIniciales?: {
      count: number
      ofertas: RawListItem[]
      facets?: { subcanal?: RawFacet[] }
    }
  }
}

/**
 * Only a subset of these is ever populated: BuscoJobs leaves Requisitos,
 * IdNivelEstudio and AniosExperiencia null on every offer seen so far, while
 * Horario and PrimerEmpleo are reliable. They are all read anyway, since the
 * cache keeps the raw payload and other offers may fill them in.
 */
interface RawOffer {
  Descripcion: string | null
  DescripcionMarkdown: string | null
  Requisitos: string | null
  SueldoDesde: number | null
  SueldoHasta: number | null
  AniosExperienciaDesde: number | null
  IdNivelEstudio: number | null
  NroPuestosVacantes: number | null
  PrimerEmpleo: number | null
  IdJornadaLaboral: number | null
  IdTipoVacante: number | null
  Horario: string | null
  /** Empresa que publica; en ofertas confidenciales el nombre no se muestra. */
  Empresa?: {
    Nombre?: string | null
    PaginaWeb?: string | null
    ArchivoLogo?: string | null
    UrlLogoChico?: string | null
  } | null
  Confidencial?: number | null
  /** 1 correo, 2 presencial, 3 URL externa, 4 (otra postulación por URL). */
  IdModoPostulacion?: number | null
  /** El correo (modo 1) o la URL externa (modos 3/4), según el modo. */
  ReferenciaExterna?: string | null
  PreguntasPreFiltrado?: {
    Formulario?: {
      Preguntas?: Array<{
        Texto?: string | null
        Descripcion?: string | null
        /** 1 = una sola opción, 2 = varias a la vez. */
        TipoOpcion?: number | null
        Requerido?: number | null
        Opciones?: Array<{ Texto?: string | null }> | null
      }> | null
    } | null
  } | null
}

interface RawDetail {
  pageProps?: { oferta?: RawOffer }
}

const EDUCATION_LEVEL: Record<number, string> = {
  1: 'Primaria',
  2: 'Ciclo básico',
  3: 'Bachillerato',
  4: 'Terciario',
  5: 'Universitario',
  6: 'Posgrado',
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
}

function jobType(item: RawListItem): JobType | null {
  return item.EsPasantia === 1 ? 'internship' : null
}

function remote(item: RawListItem): Remote | null {
  if (item.PermiteTeletrabajo === 1) return 'remote'
  if (item.PermiteTrabajoHibrido === 1) return 'hybrid'
  return null
}

function applyUrl(item: RawListItem): string {
  const city = item.Ciudad?.Nombre ?? item.Departamento?.Nombre ?? 'uruguay'
  return `${ORIGIN}/${slugify(`${item.CargoVacante} en ${city}`)}-ID-${item.IdOferta}`
}

export function toStub(item: RawListItem, categoryRaw: string): JobStub {
  const company =
    item.Confidencial === 1 ? null : (item.NombreEmpresa?.trim() ?? null)

  return {
    source: 'buscojobs',
    source_id: String(item.IdOferta),
    title: item.CargoVacante.trim(),
    company: company || null,
    department: departmentOf(item.Departamento?.Nombre),
    city: item.Ciudad?.Nombre ?? null,
    /* El título manda si nombra un rubro: un «Auxiliar de ventas» publicado
       bajo el subcanal de logística es de ventas, no de logística. */
    category_raw: titleCategory(item.CargoVacante) ?? categoryRaw,
    date_posted: item.FechaInicio,
    remote: remote(item),
    job_type: jobType(item),
    no_experience: item.PrimerEmpleo === 1 || item.EsPasantia === 1,
    apply_url: applyUrl(item),
  }
}

let cachedBuildId: string | null = null

/** The Next.js build id changes on each deploy; one lookup per run is enough. */
async function buildId(): Promise<string | null> {
  if (cachedBuildId) return cachedBuildId
  const html = await fetchText(`${ORIGIN}/ofertas`, LIST_DELAY_MS)
  cachedBuildId = html?.match(/"buildId":"([^"]+)"/)?.[1] ?? null
  return cachedBuildId
}

interface CategoryPath {
  id: string
  label: string
  path: string
  count: number
}

/**
 * The rubro list comes from the facets of the unfiltered listing, so a rubro
 * added by the site is picked up without touching this file. The sitemap only
 * publishes half of them, which is why it is not used here.
 */
async function categoryPaths(id: string): Promise<CategoryPath[]> {
  const url = `${ORIGIN}/_next/data/${id}/ofertas/1.json`
  const data = await fetchJson<RawListing>(url, LIST_DELAY_MS)
  const facets = data?.pageProps?.resultadosIniciales?.facets?.subcanal ?? []

  return facets.map((facet) => ({
    id: facet.value,
    label: facet.name,
    count: facet.count,
    path: `ofertas/ts${facet.value}/trabajo-de-${slugify(facet.name)}`,
  }))
}

/** Walks one listing path page by page, adding every offer it has not seen. */
async function paginate(
  buildIdValue: string,
  path: string,
  rubro: string,
  stubs: Map<string, JobStub>,
): Promise<{ seen: number; total: number }> {
  let page = 1
  let total = Infinity
  let seen = 0

  while (seen < total && page <= 300) {
    const url = `${ORIGIN}/_next/data/${buildIdValue}/${path}/${page}.json`
    const data = await fetchJson<RawListing>(url, LIST_DELAY_MS)
    const results = data?.pageProps?.resultadosIniciales
    if (!results || results.ofertas.length === 0) break

    total = results.count
    seen += results.ofertas.length
    for (const item of results.ofertas) {
      if (!stubs.has(String(item.IdOferta))) {
        stubs.set(String(item.IdOferta), toStub(item, rubro))
      }
    }
    page++
  }

  return { seen, total: total === Infinity ? 0 : total }
}

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  const id = await buildId()
  if (!id) {
    onProgress('no se pudo leer el buildId de BuscoJobs')
    return []
  }

  const categories = await categoryPaths(id)
  onProgress(
    `${categories.length} rubros detectados (buildId ${id.slice(0, 8)})`,
  )

  const stubs = new Map<string, JobStub>()

  for (const category of categories) {
    const rubro = buscojobsCategory(category.id)
    const { seen, total } = await paginate(id, category.path, rubro, stubs)
    onProgress(`  ${category.label}: ${seen}/${total}`)
  }

  const tagged = stubs.size
  const sweep = await paginate(
    id,
    'ofertas/tc33/trabajo-de-otros',
    'otros',
    stubs,
  )
  onProgress(
    `  sin rubro asignado: ${stubs.size - tagged} (de ${sweep.total} totales)`,
  )

  return [...stubs.values()]
}

function salary(from: number | null, to: number | null): Salary | null {
  if (!from && !to) return null
  return { min: from || null, max: to || null, currency: 'UYU' }
}

function detailJobType(
  jornada: number | null,
  tipoVacante: number | null,
): JobType | null {
  if (tipoVacante === 2) return 'internship'
  if (jornada === 1) return 'full_time'
  if (jornada !== null && jornada >= 3) return 'part_time'
  return null
}

async function fetchDetail(stub: JobStub): Promise<unknown | null> {
  const id = await buildId()
  if (!id) return null

  const url = `${ORIGIN}/_next/data/${id}/oferta-ID-${stub.source_id}.json`
  const data = await fetchJson<RawDetail>(url, DETAIL_DELAY_MS)
  return data?.pageProps?.oferta ?? null
}

/** URL http(s) tal cual, o null si no lo es o no tiene host. */
function httpUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const url = value.trim()
  if (!/^https?:\/\//i.test(url)) return null
  try {
    return new URL(url).hostname ? url : null
  } catch {
    return null
  }
}

/** El sitio de la empresa puede venir sin esquema («divino.com.uy»). */
function companyUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw) return null
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) && !/^https?:\/\//i.test(raw))
    return null
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  try {
    const parsed = new URL(url)
    return parsed.hostname.includes('.') ? url : null
  } catch {
    return null
  }
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]+$/

function offerEmail(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const email = value.trim()
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null
}

/** IdModoPostulacion: 1 correo, 2 presencial, 3/4 URL externa. */
function applyMode(mode: number | null | undefined): ApplyMode {
  if (mode === 1) return 'email'
  if (mode === 2) return 'presencial'
  if (mode === 3 || mode === 4) return 'url'
  return 'internal'
}

const MAX_QUESTION_LABEL = 200
const MAX_OPTION = 120
const MAX_OPTIONS = 20
const MAX_QUESTIONS = 20

function sourceQuestions(offer: RawOffer): SourceQuestion[] {
  const raw = offer.PreguntasPreFiltrado?.Formulario?.Preguntas ?? []
  const questions: SourceQuestion[] = []

  for (const item of raw) {
    const label = item.Texto?.trim().slice(0, MAX_QUESTION_LABEL) ?? ''
    if (!label) continue
    const seen = new Set<string>()
    const options: string[] = []
    for (const option of item.Opciones ?? []) {
      const text = option.Texto?.trim().slice(0, MAX_OPTION) ?? ''
      if (!text || seen.has(text)) continue
      seen.add(text)
      options.push(text)
      if (options.length >= MAX_OPTIONS) break
    }
    if (options.length === 0) continue
    questions.push({
      label,
      required: item.Requerido === 1,
      options,
      multiple: item.TipoOpcion === 2,
    })
    if (questions.length >= MAX_QUESTIONS) break
  }

  return questions
}

function parseDetail(raw: unknown): JobDetail | null {
  if (typeof raw !== 'object' || raw === null) return null
  const offer = raw as RawOffer
  const experience = offer.AniosExperienciaDesde
  const mode = offer.IdModoPostulacion
  /* Una oferta confidencial no puede filtrar el sitio ni el logo de la
     empresa: si el nombre se oculta, el dominio también. */
  const empresa = offer.Confidencial === 1 ? null : (offer.Empresa ?? null)
  const companyName =
    offer.Confidencial !== 1 ? (empresa?.Nombre?.trim() ?? '') : ''
  const email = mode === 1 ? offerEmail(offer.ReferenciaExterna) : null
  const external =
    mode === 3 || mode === 4 ? httpUrl(offer.ReferenciaExterna) : null

  return {
    description: (offer.DescripcionMarkdown || offer.Descripcion || '').trim(),
    /* Sin nombre (confidencial o vacío) queda `undefined` y `toJob` usa el
       del listado: acá no hay evidencia mejor para pisarlo. */
    company: companyName || undefined,
    company_url: companyUrl(empresa?.PaginaWeb),
    company_logo_url: httpUrl(empresa?.UrlLogoChico),
    apply_mode: applyMode(mode),
    external_apply_url: external,
    source_questions: sourceQuestions(offer),
    contact_email: email,
    contact_email_source: email ? 'offer' : null,
    requirements: offer.Requisitos?.trim() || null,
    salary: salary(offer.SueldoDesde, offer.SueldoHasta),
    experience_years_min: experience,
    education_level: offer.IdNivelEstudio
      ? (EDUCATION_LEVEL[offer.IdNivelEstudio] ?? null)
      : null,
    schedule: offer.Horario?.trim() || null,
    vacancies: offer.NroPuestosVacantes,
    closes_at: null,
    opens_at: null,
    no_experience: offer.PrimerEmpleo === 1 || experience === 0,
    job_type: detailJobType(offer.IdJornadaLaboral, offer.IdTipoVacante),
  }
}

/** IdModoPostulacion 3 ("Externa Url"): se postula en ReferenciaExterna. */
const EXTERNAL_URL_MODE = 3

export function externalApplyUrl(raw: unknown): string | null {
  if (typeof raw !== 'object' || raw === null) return null
  const offer = raw as {
    IdModoPostulacion?: unknown
    ReferenciaExterna?: unknown
  }
  if (offer.IdModoPostulacion !== EXTERNAL_URL_MODE) return null
  return checkableUrl(offer.ReferenciaExterna)
}

export const buscojobs: Source = {
  id: 'buscojobs',
  collect,
  fetchDetail,
  parseDetail,
  externalApplyUrl,
}
