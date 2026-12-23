export type Level = 'entry' | 'mid' | 'senior'
export type Remote = 'remote' | 'hybrid'
export type JobType = 'full_time' | 'part_time' | 'internship'
export type SourceId =
  | 'buscojobs'
  | 'gallito'
  | 'uruguayconcursa'
  | 'empleo'
  | 'computrabajo'
  | 'randstad'
  | 'treg'
  | 'jsearch'
  | 'sitio_propio'

export interface Salary {
  min: number | null
  max: number | null
  currency: string
}

export interface DuplicateRef {
  source: SourceId
  apply_url: string
}

/** Cómo se postula en la fuente original. */
export type ApplyMode = 'email' | 'url' | 'presencial' | 'internal'

/** Pregunta de filtro que la empresa pide antes de postular. */
export interface SourceQuestion {
  label: string
  required: boolean
  options: string[]
  /** Varias opciones se pueden marcar a la vez. */
  multiple?: boolean
}

/**
 * Dónde queda el local de la oferta. `null` o ausente = sin ubicación: empresa
 * sin nombre, sin resultado confiable o fuera de Uruguay. Nunca aproximada.
 */
export interface Geo {
  lat: number
  lng: number
  /** Lo que se muestra: la dirección del aviso, o "empresa, ciudad". */
  label: string
  /** `address`: el aviso publica la dirección; `places`: salió de la empresa. */
  source: 'places' | 'address'
  /** Identificador de Google Places (se puede guardar sin límite). */
  place_id: string
  /** Cuándo se consultaron las coordenadas. Con esto una corrida que no puede
   * consultar conserva las de la anterior sin pasarse de los 28 días. */
  checked_at?: string
}

export interface Job {
  id: string
  source: SourceId
  source_id: string
  title: string
  company: string | null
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
  education_level: string | null
  schedule: string | null
  vacancies: number | null
  /** Deadline to apply, only published by the public-sector source. */
  closes_at: string | null
  /**
   * When applications open, when the source publishes it (Uruguay Concursa
   * `LlaFchApeIns`, or an explicit application window). `null` for sources
   * that publish no opening date: the offer is assumed open.
   */
  opens_at: string | null
  description: string
  requirements: string | null
  apply_url: string
  duplicates: DuplicateRef[]
  /** Sitio de la empresa, cuando la fuente lo publica. */
  company_url?: string | null
  /** Logo publicado por la fuente (URL cruda). */
  company_logo_url?: string | null
  /** Cómo postula la fuente original: correo, URL externa, presencial o interna. */
  apply_mode?: ApplyMode | null
  /** URL de postulación externa (ATS) cuando la fuente la publica. */
  external_apply_url?: string | null
  /** Preguntas de filtro que la empresa pide antes de postular. */
  source_questions?: SourceQuestion[]
  /** Correo de la empresa para postular, resuelto por el worker o la fuente. */
  contact_email?: string | null
  /** Dónde salió el correo: `offer` o la URL de la página donde se encontró. */
  contact_email_source?: string | null
  /** Ubicación del local; la completa `geo.ts` al final de la corrida. */
  geo?: Geo | null
}

export interface JobsFile {
  scraped_at: string
  sources: SourceId[]
  count: number
  jobs: Job[]
}

/** A listing hit, before the detail request enriches it. */
export interface JobStub {
  source: SourceId
  source_id: string
  title: string
  company: string | null
  department: string | null
  city: string | null
  category_raw: string
  date_posted: string
  remote: Remote | null
  job_type: JobType | null
  no_experience: boolean
  apply_url: string
}

/** The extra fields only the detail page carries. */
export interface JobDetail {
  description: string
  /** Set when the detail knows the company better than the listing did. */
  company?: string | null
  company_url?: string | null
  company_logo_url?: string | null
  apply_mode?: ApplyMode | null
  external_apply_url?: string | null
  source_questions?: SourceQuestion[]
  contact_email?: string | null
  contact_email_source?: string | null
  /** Set when the detail knows the location better than the listing did. */
  department?: string | null
  requirements: string | null
  salary: Salary | null
  experience_years_min: number | null
  education_level: string | null
  schedule: string | null
  vacancies: number | null
  closes_at: string | null
  /** See `Job.opens_at`. */
  opens_at: string | null
  no_experience: boolean
  job_type: JobType | null
}

export interface Source {
  id: SourceId
  /** Every listing hit the source publishes, already rubro-tagged. */
  collect: (onProgress: (message: string) => void) => Promise<JobStub[]>
  /**
   * Detail fetch for one offer, called only for offers missing from cache.
   * Returns the payload as the source publishes it: the cache keeps it raw so
   * that mapping more fields later never costs another round of requests.
   */
  fetchDetail: (stub: JobStub) => Promise<unknown | null>
  /** Maps a cached raw payload onto the canonical detail shape. */
  parseDetail: (raw: unknown) => JobDetail | null
  /**
   * Where the offer is really applied for, when the source sends applicants to
   * an external page (the company's ATS). Read from the cached raw detail; the
   * worker checks that page and drops offers closed there (`closed.ts`).
   */
  externalApplyUrl?: (raw: unknown) => string | null
}
