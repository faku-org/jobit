import type { Ranking } from './rank.ts'

export type Level = 'entry' | 'mid' | 'senior'
export type Remote = 'remote' | 'hybrid'
export type JobType = 'full_time' | 'part_time' | 'internship'

/** Remote is null on offers worked from the employer's site. */
export type WorkMode = Remote | 'onsite'

export interface Salary {
  min: number | null
  max: number | null
  currency: string
}

export interface Geo {
  lat: number
  lng: number
  label: string
  source: 'places' | 'address'
  place_id: string
}

export interface DuplicateRef {
  source: string
  apply_url: string
}

/** Cómo se postula en la fuente original. */
export type ApplyMode = 'email' | 'url' | 'presencial' | 'internal'

/** Pregunta de filtro que la empresa pide antes de postular. */
export interface SourceQuestion {
  label: string
  required: boolean
  options: string[]
  multiple?: boolean
}

export interface Job {
  id: string
  source: string
  source_id: string
  title: string
  company: string | null
  /** Sitio de la empresa (panel propio o dato de la fuente). */
  company_url?: string | null
  company_logo_url?: string | null
  apply_mode?: ApplyMode | null
  external_apply_url?: string | null
  source_questions?: SourceQuestion[]
  /** Correo de la empresa para postular y de dónde salió. */
  contact_email?: string | null
  contact_email_source?: string | null
  department: string | null
  city: string | null
  category: string
  category_label: string
  category_raw: string
  date_posted: string
  level: Level | null
  remote: Remote | null
  job_type: JobType | null
  salary: Salary | null
  experience_years_min: number | null
  no_experience: boolean
  /** Solo en ofertas propias con destacado vigente; siempre se rotula. */
  featured?: boolean
  education_level: string | null
  schedule: string | null
  vacancies: number | null
  /** Deadline to apply, only published by the public-sector source. */
  closes_at: string | null
  /**
   * When applications open, when the source publishes it. Optional (and
   * absent in older jobs.json files) for backward compatibility: absent or
   * `null` means the offer is assumed open.
   */
  opens_at?: string | null
  description: string
  requirements: string | null
  apply_url: string
  duplicates: DuplicateRef[]
  geo?: Geo | null
}

export interface JobsFile {
  scraped_at: string
  sources: string[]
  count: number
  jobs: Job[]
}

/** Nearest deadline first, best fit first, or newest first. */
export type Sort = 'recent' | 'closing' | 'match' | 'first-job'

export interface SalaryRange {
  min: number | null
  max: number | null
  /** Whether offers that publish no pay stay in; they are most of the board. */
  includeUnknown: boolean
}

/** Rectángulo geográfico del mapa (oeste, sur, este, norte). */
export interface MapBounds {
  west: number
  south: number
  east: number
  north: number
}

export interface JobsQuery {
  ids?: Set<string>
  q?: string
  /** The multi-value dimensions accept a set: a job matches any member. */
  levels?: Set<Level>
  workModes?: Set<WorkMode>
  categories?: Set<string>
  sources?: Set<string>
  jobTypes?: Set<JobType>
  departments?: Set<string>
  /** Empresas por slug; una oferta matchea si es de alguna. */
  employers?: Set<string>
  /** Solo el título (atajo `puesto:`). */
  title?: string
  /** Ciudad o departamento (atajo `ubicacion:`). */
  place?: string
  /** Rubros the person never wants to see again. */
  hiddenCategories?: Set<string>
  hiddenDepartments?: Set<string>
  salary?: SalaryRange
  /** Solo ofertas con coordenadas dentro del rectángulo. */
  bbox?: MapBounds
  noExperience?: boolean
  days?: number
  sort?: Sort
  /** Only read by the "match" sort; see rank.ts. */
  ranking?: Ranking
  /** El perfil que decide a quién se le muestra un destacado, con cualquier orden. */
  audience?: Ranking
  limit: number
  offset: number
}

export interface Facet {
  value: string
  label: string
  count: number
}

export interface JobsResponse {
  total: number
  offset: number
  limit: number
  jobs: Job[]
}

export interface MetaResponse {
  count: number
  scraped_at: string
  sources: string[]
  categories: Facet[]
  departments: Facet[]
  no_experience_count: number
}

export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E }
