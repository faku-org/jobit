import { db } from './db.ts'
import type { Result } from './types.ts'
import {
  mintToken as mintWebsiteToken,
  normalizeWebsite,
  websiteDomain,
} from './website.ts'

export const COMPANY_STATUSES = ['pending', 'approved', 'suspended'] as const
export type CompanyStatus = (typeof COMPANY_STATUSES)[number]

/** Las redes que la ficha sabe dibujar con icono. El resto no se guarda: un
 * enlace a una red que nadie reconoce no aporta nada. */
export const SOCIAL_NETWORKS = [
  'linkedin',
  'instagram',
  'facebook',
  'x',
  'youtube',
  'tiktok',
  'whatsapp',
] as const
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]
export type Socials = Partial<Record<SocialNetwork, string>>

/** La base de cada red, para armar el enlace cuando lo que se cargó es un
 * usuario y no una URL. */
const SOCIAL_BASE: Record<SocialNetwork, string> = {
  linkedin: 'https://www.linkedin.com',
  instagram: 'https://www.instagram.com',
  facebook: 'https://www.facebook.com',
  x: 'https://x.com',
  youtube: 'https://www.youtube.com',
  tiktok: 'https://www.tiktok.com',
  whatsapp: 'https://wa.me',
}

/** Tamaños de empresa que el panel ofrece: '' es "sin cargar". */
export const COMPANY_SIZES = [
  '',
  '1',
  '2-10',
  '11-50',
  '51-200',
  '201-1000',
  '1000+',
] as const
export type CompanySize = (typeof COMPANY_SIZES)[number]

export const MAX_TAGLINE = 60
export const MAX_HIGHLIGHTS = 3
export const MAX_HIGHLIGHT = 24

/** La etiqueta del tamaño en la ficha y el directorio, en español. */
export const companySizeLabel = (size: string): string => {
  switch (size) {
    case '1':
      return '1 persona'
    case '2-10':
      return '2 a 10 personas'
    case '11-50':
      return '11 a 50 personas'
    case '51-200':
      return '51 a 200 personas'
    case '201-1000':
      return '201 a 1000 personas'
    case '1000+':
      return 'Más de 1000 personas'
    default:
      return ''
  }
}

export const isBrandColor = (value: string): boolean =>
  /^#[0-9a-f]{6}$/i.test(value)

export interface Privacy {
  phone: boolean
  email: boolean
  website: boolean
  members: boolean
}

const PRIVACY_KEYS = ['phone', 'email', 'website', 'members'] as const
export const DEFAULT_PRIVACY: Privacy = {
  phone: true,
  email: true,
  website: true,
  members: true,
}

export interface Company {
  id: string
  name: string
  slug: string
  email: string
  website: string
  phone: string
  phone_country: string
  /** URL pública del archivo, no la ruta en disco. Vacío es que no hay. */
  logo: string
  banner: string
  /** Bajada de una línea para el directorio. Vacío es sin bajada. */
  tagline: string
  /** Uno de `COMPANY_SIZES`; '' es sin cargar. */
  size: string
  /** '' o un `#rrggbb`: el fondo de la tarjeta cuando no hay banner. */
  brand_color: string
  /** Hasta 3 proyectos o productos destacados, texto plano. */
  highlights: string[]
  socials: Socials
  privacy: Privacy
  /** El token del TXT que confirma el dominio; no es secreto. */
  website_token: string
  website_verified: boolean
  website_checked_at: string
  status: CompanyStatus
  notes: string
  created_at: string
  updated_at: string
}

/** En la base las redes, la privacidad y el estado del sitio son columnas
 * simples; en el dominio, objetos y booleanos. */
interface CompanyRow extends Omit<
  Company,
  'socials' | 'privacy' | 'website_verified' | 'highlights'
> {
  socials: string
  privacy: string
  website_verified: number
  highlights: string
}

export interface CompanyInput {
  name: string
  email?: string
  website?: string
  phone?: string
  phone_country?: string
  tagline?: string
  size?: string
  brand_color?: string
  highlights?: string[]
  socials?: Socials
  privacy?: Partial<Privacy>
  status?: CompanyStatus
  notes?: string
}

const MAX_NAME = 120
const MAX_NOTES = 2000
const MAX_URL = 300
const MAX_PHONE = 40

/** "Frigorífico Ñandú S.A." -> "frigorifico-nandu-sa" */
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/**
 * Segmentos de `/empresas/...` que no son el slug de una empresa: la entrada
 * (`entrar`), el panel (`<slug>/admin` no puede ser de una empresa llamada
 * "admin"), el API y los que este nivel de rutas usa. Una empresa no puede
 * llamarse así, o su dirección quedaría bajo otra pantalla.
 */
export const RESERVED_COMPANY_SLUGS = [
  'entrar',
  'admin',
  'api',
  'nueva',
  'buscar',
] as const

export const isReservedCompanySlug = (slug: string): boolean =>
  (RESERVED_COMPANY_SLUGS as readonly string[]).includes(
    slug.trim().toLowerCase(),
  )

const RESERVED_SLUG_ERROR =
  'ese nombre está reservado para otra pantalla; elegí otro nombre para la empresa'

/**
 * El slug entra en una URL pública, así que dos empresas con el mismo nombre no
 * pueden pisarse: la segunda queda como "acme-2".
 */
function uniqueSlug(base: string, excludeId?: string): string {
  const taken = new Set(
    db()
      .query<{ slug: string }, []>('SELECT slug FROM companies')
      .all()
      .map((row) => row.slug),
  )

  if (excludeId) {
    const current = byId(excludeId)
    if (current) taken.delete(current.slug)
  }

  const root = base || 'empresa'
  if (!taken.has(root) && !isReservedCompanySlug(root)) return root

  for (let suffix = 2; suffix < 1000; suffix++) {
    const candidate = `${root}-${suffix}`
    if (!taken.has(candidate)) return candidate
  }
  return `${root}-${Date.now()}`
}

const trim = (value: string | undefined, max: number): string =>
  (value ?? '').trim().slice(0, max)

/** Solo http(s): un javascript: en el sitio de una empresa sería un enlace
 * armado desde el panel hacia quien mire la ficha. */
function cleanUrl(value: string | undefined): Result<string> {
  const raw = trim(value, MAX_URL)
  if (!raw) return { ok: true, value: '' }

  /** Nadie debería tener que escribir el esquema: `empresa.com.uy` alcanza
   * y se guarda como URL https completa. */
  const normalised = normalizeWebsite(raw)
  if (!normalised) {
    return {
      ok: false,
      error:
        'el sitio tiene que ser un dominio válido, por ejemplo empresa.com.uy',
    }
  }
  return { ok: true, value: normalised }
}

function cleanEmail(value: string | undefined): Result<string> {
  const raw = trim(value, MAX_URL)
  if (!raw) return { ok: true, value: '' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return { ok: false, error: 'el correo no parece válido' }
  }
  return { ok: true, value: raw.toLowerCase() }
}

/** Teléfono, no una máscara: se aceptan espacios, guiones, paréntesis y +. */
function cleanPhone(value: string | undefined): Result<string> {
  const raw = trim(value, MAX_PHONE)
  if (!raw) return { ok: true, value: '' }
  if (!/^[+()\d][\d\s()+-]*$/.test(raw)) {
    return {
      ok: false,
      error: 'el teléfono solo lleva números y signos de separación',
    }
  }
  return { ok: true, value: raw }
}

function cleanCountry(value: string | undefined): Result<string> {
  const raw = (value ?? '').trim().toUpperCase()
  if (!raw) return { ok: true, value: '' }
  if (!/^[A-Z]{2}$/.test(raw)) {
    return { ok: false, error: 'el país va con su código de dos letras' }
  }
  return { ok: true, value: raw }
}

/** Bajada: texto plano, recortada, de hasta `MAX_TAGLINE` caracteres. */
function cleanTagline(value: string | undefined): Result<string> {
  const raw = (value ?? '').trim()
  if (raw.length > MAX_TAGLINE) {
    return {
      ok: false,
      error: `la bajada va hasta ${MAX_TAGLINE} caracteres`,
    }
  }
  return { ok: true, value: raw }
}

function cleanSize(value: string | undefined): Result<string> {
  const raw = (value ?? '').trim()
  if (!(COMPANY_SIZES as readonly string[]).includes(raw)) {
    return { ok: false, error: 'ese tamaño de empresa no existe' }
  }
  return { ok: true, value: raw }
}

/** '' o un `#rrggbb` en minúsculas; cualquier otra cosa se rechaza. */
function cleanBrandColor(value: string | undefined): Result<string> {
  const raw = (value ?? '').trim().toLowerCase()
  if (raw === '') return { ok: true, value: '' }
  if (!isBrandColor(raw)) {
    return { ok: false, error: 'el color va como #rrggbb, por ejemplo #2196f3' }
  }
  return { ok: true, value: raw }
}

/** Hasta 3 destacados, texto plano, cada uno de 1 a `MAX_HIGHLIGHT` caracteres. */
function cleanHighlights(value: string[] | undefined): Result<string> {
  if (value === undefined) return { ok: true, value: '[]' }
  if (!Array.isArray(value) || value.length > MAX_HIGHLIGHTS) {
    return { ok: false, error: `van hasta ${MAX_HIGHLIGHTS} destacados` }
  }
  const out: string[] = []
  for (const item of value) {
    if (typeof item !== 'string') {
      return { ok: false, error: 'cada destacado es un texto' }
    }
    const clean = item.trim()
    if (clean.length < 1 || clean.length > MAX_HIGHLIGHT) {
      return {
        ok: false,
        error: `cada destacado va de 1 a ${MAX_HIGHLIGHT} caracteres`,
      }
    }
    out.push(clean)
  }
  return { ok: true, value: JSON.stringify(out) }
}

function parseHighlights(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => item.length >= 1 && item.length <= MAX_HIGHLIGHT)
      .slice(0, MAX_HIGHLIGHTS)
  } catch {
    return []
  }
}

/**
 * Una red se carga como usuario o como URL, y da igual cuál: si parece una
 * dirección se guarda tal cual y si parece un usuario se arma con la base de
 * esa red. Así nadie tiene que adivinar cuál de las dos formas se espera.
 */
function cleanSocial(network: SocialNetwork, value: string): Result<string> {
  const raw = value.trim()
  if (!raw) return { ok: true, value: '' }

  if (/^https?:\/\//i.test(raw)) return cleanUrl(raw)
  /** Un dominio sin esquema: "acme.com", "acme.com/pagina" o con puerto. */
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?(\/.*)?$/i.test(raw))
    return cleanUrl(`https://${raw}`)
  /** Algo con dos puntos y sin ser http(s) es un esquema raro (javascript:,
   * mailto:), no un usuario. */
  if (raw.includes(':')) {
    return {
      ok: false,
      error: 'ese enlace no parece un usuario ni una dirección http(s)',
    }
  }

  if (network === 'whatsapp') {
    const digits = raw.replace(/\D/g, '')
    if (!digits) return { ok: false, error: 'el WhatsApp necesita un número' }
    return { ok: true, value: `${SOCIAL_BASE.whatsapp}/${digits}` }
  }

  const user = raw.replace(/^@+/, '').replace(/^\/+|\/+$/g, '')
  if (!user) return { ok: true, value: '' }
  /** En LinkedIn, un usuario suelto es la página de empresa; una ruta
   * ("in/alguien") se respeta como vino. */
  const base =
    network === 'linkedin' && !user.includes('/')
      ? `${SOCIAL_BASE.linkedin}/company`
      : SOCIAL_BASE[network]
  return cleanUrl(`${base}/${user}`)
}

function cleanSocials(value: Socials | undefined): Result<string> {
  const out: Socials = {}
  for (const network of SOCIAL_NETWORKS) {
    const normalised = cleanSocial(network, value?.[network] ?? '')
    if (!normalised.ok) return { ok: false, error: normalised.error }
    if (normalised.value) out[network] = normalised.value
  }
  return { ok: true, value: JSON.stringify(out) }
}

function parseSocials(raw: string): Socials {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Socials = {}
    for (const network of SOCIAL_NETWORKS) {
      const value = (parsed as Record<string, unknown>)[network]
      if (typeof value === 'string' && value) out[network] = value
    }
    return out
  } catch {
    return {}
  }
}

function cleanPrivacy(value: Partial<Privacy> | undefined): Result<string> {
  const out = { ...DEFAULT_PRIVACY }
  for (const key of PRIVACY_KEYS) {
    const flag = value?.[key]
    if (typeof flag === 'boolean') out[key] = flag
  }
  return { ok: true, value: JSON.stringify(out) }
}

function parsePrivacy(raw: string): Privacy {
  try {
    const parsed = JSON.parse(raw) as unknown
    const out = { ...DEFAULT_PRIVACY }
    if (parsed && typeof parsed === 'object') {
      for (const key of PRIVACY_KEYS) {
        const flag = (parsed as Record<string, unknown>)[key]
        if (typeof flag === 'boolean') out[key] = flag
      }
    }
    return out
  } catch {
    return { ...DEFAULT_PRIVACY }
  }
}

const hydrate = (row: CompanyRow): Company => ({
  ...row,
  socials: parseSocials(row.socials),
  privacy: parsePrivacy(row.privacy),
  website_verified: row.website_verified === 1,
  highlights: parseHighlights(row.highlights ?? '[]'),
})

const isStatus = (value: unknown): value is CompanyStatus =>
  (COMPANY_STATUSES as readonly unknown[]).includes(value)

export interface CompanyQuery {
  status?: CompanyStatus
  q?: string
}

export function list(query: CompanyQuery = {}): Company[] {
  const where: string[] = []
  const params: string[] = []

  if (query.status) {
    where.push('status = ?')
    params.push(query.status)
  }
  if (query.q?.trim()) {
    where.push('(name LIKE ? OR email LIKE ?)')
    const like = `%${query.q.trim()}%`
    params.push(like, like)
  }

  const clause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
  return db()
    .query<CompanyRow, string[]>(
      `SELECT * FROM companies ${clause} ORDER BY
         CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
         name COLLATE NOCASE`,
    )
    .all(...params)
    .map(hydrate)
}

export function byId(id: string): Company | null {
  const row = db()
    .query<CompanyRow, [string]>('SELECT * FROM companies WHERE id = ?')
    .get(id)
  return row ? hydrate(row) : null
}

export function bySlug(slug: string): Company | null {
  const normalised = slug.trim().toLowerCase()
  const row = db()
    .query<CompanyRow, [string]>('SELECT * FROM companies WHERE slug = ?')
    .get(normalised)
  return row ? hydrate(row) : null
}

export function byEmail(email: string): Company | null {
  const normalised = email.trim().toLowerCase()
  if (!normalised) return null
  const row = db()
    .query<CompanyRow, [string]>(
      'SELECT * FROM companies WHERE email = ? LIMIT 1',
    )
    .get(normalised)
  return row ? hydrate(row) : null
}

/**
 * Cómo entra una empresa: con el correo o con el slug de su URL. Los dos son
 * únicos; el correo se guarda en minúsculas y el slug ya lo está.
 */
export type DuplicateKind = 'email' | 'website'

/**
 * ¿Ese correo o ese dominio ya son de otra empresa? El dominio se compara
 * pelado (minúsculas, sin esquema, sin `www.`, sin ruta): dos fichas con
 * `https://www.acme.com` y `acme.com/contacto` son la misma empresa a
 * efectos de duplicado. `excludeId` es la empresa que está editando lo suyo.
 */
export function findDuplicate(input: {
  email?: string
  website?: string
  excludeId?: string
}): DuplicateKind | null {
  const email = (input.email ?? '').trim().toLowerCase()
  if (email) {
    const holder = byEmail(email)
    if (holder && holder.id !== input.excludeId) return 'email'
  }

  const domain = websiteDomain(input.website)
  if (domain) {
    const holder = byWebsiteDomain(domain, input.excludeId)
    if (holder) return 'website'
  }
  return null
}

export function byWebsiteDomain(
  domain: string,
  excludeId?: string,
): Company | null {
  const wanted = websiteDomain(domain)
  if (!wanted) return null
  const rows = db()
    .query<CompanyRow, []>("SELECT * FROM companies WHERE website <> ''")
    .all()
  for (const row of rows) {
    const company = hydrate(row)
    if (company.id === excludeId) continue
    if (websiteDomain(company.website) === wanted) return company
  }
  return null
}

export function byEmailOrSlug(identifier: string): Company | null {
  const value = identifier.trim().toLowerCase()
  if (!value) return null

  return byEmail(value) ?? bySlug(value)
}

export function counts(): Record<CompanyStatus, number> {
  const rows = db()
    .query<{ status: CompanyStatus; n: number }, []>(
      'SELECT status, COUNT(*) AS n FROM companies GROUP BY status',
    )
    .all()

  const out = { pending: 0, approved: 0, suspended: 0 }
  for (const row of rows) if (isStatus(row.status)) out[row.status] = row.n
  return out
}

export function create(
  input: CompanyInput,
  now: Date = new Date(),
): Result<Company> {
  const name = trim(input.name, MAX_NAME)
  if (!name) return { ok: false, error: 'la empresa necesita un nombre' }
  if (isReservedCompanySlug(slugify(name)))
    return { ok: false, error: RESERVED_SLUG_ERROR }

  const email = cleanEmail(input.email)
  if (!email.ok) return email
  const website = cleanUrl(input.website)
  if (!website.ok) return website
  const phone = cleanPhone(input.phone)
  if (!phone.ok) return phone
  const country = cleanCountry(input.phone_country)
  if (!country.ok) return country
  const socials = cleanSocials(input.socials)
  if (!socials.ok) return socials
  const privacy = cleanPrivacy(input.privacy)
  if (!privacy.ok) return privacy
  const tagline = cleanTagline(input.tagline)
  if (!tagline.ok) return tagline
  const size = cleanSize(input.size)
  if (!size.ok) return size
  const brandColor = cleanBrandColor(input.brand_color)
  if (!brandColor.ok) return brandColor
  const highlights = cleanHighlights(input.highlights)
  if (!highlights.ok) return highlights

  const stamp = now.toISOString()
  const token = website.value ? mintWebsiteToken() : ''
  const company: Company = {
    id: crypto.randomUUID(),
    name,
    slug: uniqueSlug(slugify(name)),
    email: email.value,
    website: website.value,
    phone: phone.value,
    phone_country: country.value,
    logo: '',
    banner: '',
    tagline: tagline.value,
    size: size.value,
    brand_color: brandColor.value,
    highlights: parseHighlights(highlights.value),
    socials: input.socials ?? {},
    privacy: parsePrivacy(privacy.value),
    website_token: token,
    website_verified: false,
    website_checked_at: '',
    status: isStatus(input.status) ? input.status : 'pending',
    notes: trim(input.notes, MAX_NOTES),
    created_at: stamp,
    updated_at: stamp,
  }

  const row: CompanyRow = {
    ...company,
    socials: socials.value,
    privacy: privacy.value,
    website_verified: 0,
    highlights: highlights.value,
  }

  db().run(
    `INSERT INTO companies
       (id, name, slug, email, website, phone, phone_country, logo, banner, tagline, size, brand_color, highlights, socials, privacy,
        website_token, website_verified, website_checked_at, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, '', '', ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?)`,
    [
      row.id,
      row.name,
      row.slug,
      row.email,
      row.website,
      row.phone,
      row.phone_country,
      row.tagline,
      row.size,
      row.brand_color,
      row.highlights,
      row.socials,
      row.privacy,
      row.website_token,
      row.website_verified,
      row.status,
      row.notes,
      row.created_at,
      row.updated_at,
    ],
  )

  return { ok: true, value: hydrate(row) }
}

export function update(
  id: string,
  input: Partial<CompanyInput>,
  now: Date = new Date(),
): Result<Company> {
  const current = byId(id)
  if (!current) return { ok: false, error: 'esa empresa no existe' }

  const name =
    input.name === undefined ? current.name : trim(input.name, MAX_NAME)
  if (!name) return { ok: false, error: 'la empresa necesita un nombre' }
  if (name !== current.name && isReservedCompanySlug(slugify(name)))
    return { ok: false, error: RESERVED_SLUG_ERROR }

  const email =
    input.email === undefined
      ? { ok: true as const, value: current.email }
      : cleanEmail(input.email)
  if (!email.ok) return email
  const website =
    input.website === undefined
      ? { ok: true as const, value: current.website }
      : cleanUrl(input.website)
  if (!website.ok) return website
  const phone =
    input.phone === undefined
      ? { ok: true as const, value: current.phone }
      : cleanPhone(input.phone)
  if (!phone.ok) return phone
  const country =
    input.phone_country === undefined
      ? { ok: true as const, value: current.phone_country }
      : cleanCountry(input.phone_country)
  if (!country.ok) return country
  const socials =
    input.socials === undefined
      ? { ok: true as const, value: JSON.stringify(current.socials) }
      : cleanSocials(input.socials)
  if (!socials.ok) return socials
  const privacy =
    input.privacy === undefined
      ? { ok: true as const, value: JSON.stringify(current.privacy) }
      : cleanPrivacy(input.privacy)
  if (!privacy.ok) return privacy
  const tagline =
    input.tagline === undefined
      ? { ok: true as const, value: current.tagline }
      : cleanTagline(input.tagline)
  if (!tagline.ok) return tagline
  const size =
    input.size === undefined
      ? { ok: true as const, value: current.size }
      : cleanSize(input.size)
  if (!size.ok) return size
  const brandColor =
    input.brand_color === undefined
      ? { ok: true as const, value: current.brand_color }
      : cleanBrandColor(input.brand_color)
  if (!brandColor.ok) return brandColor
  const highlights =
    input.highlights === undefined
      ? { ok: true as const, value: JSON.stringify(current.highlights) }
      : cleanHighlights(input.highlights)
  if (!highlights.ok) return highlights

  if (input.status !== undefined && !isStatus(input.status)) {
    return { ok: false, error: 'ese estado no existe' }
  }

  /** Cambiar el dominio invalida la verificación: el TXT viejo no dice nada del
   * dominio nuevo, así que se pide uno nuevo. */
  const websiteChanged = website.value !== current.website
  const next: Company = {
    ...current,
    name,
    /** El slug sigue al nombre, porque es lo que se ve en la URL. */
    slug: name === current.name ? current.slug : uniqueSlug(slugify(name), id),
    email: email.value,
    website: website.value,
    phone: phone.value,
    phone_country: country.value,
    tagline: tagline.value,
    size: size.value,
    brand_color: brandColor.value,
    highlights: parseHighlights(highlights.value),
    socials:
      input.socials === undefined
        ? current.socials
        : (JSON.parse(socials.value) as Socials),
    privacy:
      input.privacy === undefined
        ? current.privacy
        : (JSON.parse(privacy.value) as Privacy),
    website_token: websiteChanged
      ? website.value
        ? mintWebsiteToken()
        : ''
      : current.website_token,
    website_verified: websiteChanged ? false : current.website_verified,
    website_checked_at: websiteChanged ? '' : current.website_checked_at,
    status: input.status ?? current.status,
    notes:
      input.notes === undefined ? current.notes : trim(input.notes, MAX_NOTES),
    updated_at: now.toISOString(),
  }

  db().run(
    `UPDATE companies
        SET name = ?, slug = ?, email = ?, website = ?, phone = ?, phone_country = ?,
            tagline = ?, size = ?, brand_color = ?, highlights = ?,
            socials = ?, privacy = ?, website_token = ?, website_verified = ?,
            website_checked_at = ?, status = ?, notes = ?, updated_at = ?
      WHERE id = ?`,
    [
      next.name,
      next.slug,
      next.email,
      next.website,
      next.phone,
      next.phone_country,
      next.tagline,
      next.size,
      next.brand_color,
      highlights.value,
      socials.value,
      privacy.value,
      next.website_token,
      next.website_verified ? 1 : 0,
      next.website_checked_at,
      next.status,
      next.notes,
      next.updated_at,
      id,
    ],
  )

  return { ok: true, value: next }
}

/** El resultado de consultar el TXT: verificado o no, y cuándo se miró. */
export function setWebsiteVerification(
  id: string,
  verified: boolean,
  now: Date = new Date(),
): Result<Company> {
  const current = byId(id)
  if (!current) return { ok: false, error: 'esa empresa no existe' }

  db().run(
    'UPDATE companies SET website_verified = ?, website_checked_at = ?, updated_at = ? WHERE id = ?',
    [verified ? 1 : 0, now.toISOString(), now.toISOString(), id],
  )
  return { ok: true, value: byId(id) ?? current }
}

/** La ruta del archivo la fija el servidor después de guardarlo, nunca el cliente. */
export function setMedia(
  id: string,
  kind: 'logo' | 'banner',
  value: string,
  now: Date = new Date(),
): Result<Company> {
  const current = byId(id)
  if (!current) return { ok: false, error: 'esa empresa no existe' }

  const column = kind === 'logo' ? 'logo' : 'banner'
  db().run(`UPDATE companies SET ${column} = ?, updated_at = ? WHERE id = ?`, [
    value.slice(0, MAX_URL),
    now.toISOString(),
    id,
  ])
  return { ok: true, value: byId(id) ?? current }
}

export function remove(id: string): boolean {
  return db().run('DELETE FROM companies WHERE id = ?', [id]).changes > 0
}
