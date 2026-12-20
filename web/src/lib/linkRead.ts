import {
  type LinkKind,
  detectNetwork,
  hasUsername,
  isBlockedLink,
  normalizeLinkUrl,
  usernameFromUrl,
} from './links.ts'
import { type Privacy, allows } from './privacy.ts'
import type { Profile } from './profile.ts'
import {
  DEPARTMENT_NAMES,
  MAX_LINKS,
  type Resume,
  type ResumeLink,
  sanitizeResume,
} from './resume.ts'
import {
  MAX_SKILLS,
  isSkillSlug,
  ownedSkills,
  withOwnedSkills,
} from './skills.ts'
import { skillsOf } from '@jobit/worker/skills'

/**
 * Perfil desde los sitios enlazados (#125). La persona marca un link con "que
 * JobIt lo lea" y, cuando lo pide, se lee y se **proponen** datos del perfil.
 * Nada se aplica solo: cada propuesta se acepta o se descarta por separado.
 *
 * Dos caminos, los dos con el mismo doble permiso (la categoría `links` de
 * privacidad y la marca del link):
 *
 * - GitHub: la API pública (`api.github.com`), sin token ni cuenta, directo
 *   desde el navegador. GitHub ve la IP de quien pregunta.
 * - Un sitio propio: `POST /api/link-read`, un proxy de la API con defensa SSRF
 *   que no guarda nada (ver `api/src/link-reader.ts`).
 *
 * LinkedIn no se lee: no hay API abierta y JobIt no hace scraping. El camino es
 * exportar el PDF y pasarlo por `CvImport`.
 *
 * Lo leído vive en memoria mientras se revisan las propuestas; no se guarda en
 * ningún lado, ni acá ni en el servidor.
 */
export type ReadSource = 'github' | 'site'

export type ReadError =
  | 'off'
  | 'unreadable'
  | 'notfound'
  | 'rate'
  | 'blocked'
  | 'invalid'
  | 'unreachable'
  | 'not_html'
  | 'timeout'
  | 'network'

/** Qué se sabe de la persona después de leer, antes de decidir qué proponer. */
export interface Found {
  name: string
  role: string
  /** Texto libre de ubicación ("Montevideo, Uruguay"). */
  location: string
  links: string[]
  /** Texto del que se reconocen habilidades del catálogo. */
  skillText: string[]
}

export type Proposal =
  | { id: string; kind: 'name'; value: string }
  | { id: string; kind: 'role'; value: string }
  | { id: string; kind: 'place'; department: string; city: string }
  | { id: string; kind: 'link'; link: ResumeLink }
  | { id: string; kind: 'skill'; slug: string }

export type ReadResult =
  | { ok: true; source: ReadSource; found: Found }
  | { ok: false; error: ReadError }

const GITHUB_API = 'https://api.github.com'
const GITHUB_TIMEOUT_MS = 8000
const SITE_TIMEOUT_MS = 12_000
const MAX_LINK_PROPOSALS = 5
const MAX_SKILL_PROPOSALS = 6

/** Qué camino le toca a un link, o null si no se lee (LinkedIn, redes, etc.). */
export function readSource(link: ResumeLink): ReadSource | null {
  if (link.kind === 'github') {
    return usernameFromUrl('github', link.url) === null ? null : 'github'
  }
  if (link.kind === 'portfolio' || link.kind === 'other') return 'site'
  return null
}

/** LinkedIn no tiene lectura: se le explica el camino del PDF. */
export const isLinkedIn = (kind: LinkKind): boolean => kind === 'linkedin'

const text = (value: unknown, max: number): string =>
  typeof value === 'string'
    ? value.replace(/\s+/g, ' ').trim().slice(0, max)
    : ''

/* ── GitHub ──────────────────────────────────────────────────────────────── */

interface GithubRepo {
  fork?: unknown
  language?: unknown
}

/** Los lenguajes de los repos propios (sin forks), del más usado al menos. */
export function languagesOf(repos: unknown): string[] {
  if (!Array.isArray(repos)) return []
  const counts = new Map<string, number>()
  for (const repo of repos as GithubRepo[]) {
    if (typeof repo !== 'object' || repo === null) continue
    if (repo.fork === true || typeof repo.language !== 'string') continue
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
  }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .map(([language]) => language)
    .slice(0, 8)
}

/** Lo que dice el perfil público de GitHub, ya acotado. */
export function foundFromGithub(user: unknown, repos: unknown): Found {
  const raw = (typeof user === 'object' && user !== null ? user : {}) as Record<
    string,
    unknown
  >
  const bio = text(raw.bio, 200)
  const blog = text(raw.blog, 200)
  return {
    name: text(raw.name, 80),
    /* Una bio de una línea corta puede ser el puesto; una larga es una frase. */
    role: bio !== '' && bio.length <= 80 ? bio : '',
    location: text(raw.location, 80),
    links: blog === '' ? [] : [blog],
    skillText: languagesOf(repos),
  }
}

type Fetcher = typeof fetch

const github = async (
  path: string,
  fetcher: Fetcher,
): Promise<{ ok: true; json: unknown } | { ok: false; error: ReadError }> => {
  try {
    const response = await fetcher(`${GITHUB_API}${path}`, {
      headers: { accept: 'application/vnd.github+json' },
      credentials: 'omit',
      cache: 'no-store',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    })
    if (response.status === 404) return { ok: false, error: 'notfound' }
    if (response.status === 403 || response.status === 429) {
      return { ok: false, error: 'rate' }
    }
    if (!response.ok) return { ok: false, error: 'network' }
    return { ok: true, json: await response.json() }
  } catch {
    return { ok: false, error: 'network' }
  }
}

async function readGithub(
  username: string,
  fetcher: Fetcher,
): Promise<ReadResult> {
  const user = encodeURIComponent(username)
  const profile = await github(`/users/${user}`, fetcher)
  if (!profile.ok) return profile
  /* Los repos son un extra: si fallan, el perfil igual se propone. */
  const repos = await github(
    `/users/${user}/repos?per_page=100&sort=pushed&type=owner`,
    fetcher,
  )
  return {
    ok: true,
    source: 'github',
    found: foundFromGithub(profile.json, repos.ok ? repos.json : []),
  }
}

/* ── Un sitio propio, por el proxy de la API ─────────────────────────────── */

const SITE_ERRORS: Record<string, ReadError> = {
  invalid_url: 'invalid',
  blocked: 'blocked',
  unreachable: 'unreachable',
  not_html: 'not_html',
  timeout: 'timeout',
}

export function foundFromSite(payload: unknown): Found | null {
  if (typeof payload !== 'object' || payload === null) return null
  const site = (payload as { site?: unknown }).site
  if (typeof site !== 'object' || site === null) return null
  const raw = site as Record<string, unknown>
  const links = Array.isArray(raw.links)
    ? raw.links.filter((link): link is string => typeof link === 'string')
    : []
  return {
    name: text(raw.name, 80),
    role: text(raw.role, 80),
    location: text(raw.city, 60),
    links: links.slice(0, 20),
    skillText: [text(raw.role, 80), text(raw.summary, 300)].filter(Boolean),
  }
}

async function readSite(url: string, fetcher: Fetcher): Promise<ReadResult> {
  if (isBlockedLink(url)) return { ok: false, error: 'blocked' }
  try {
    const response = await fetcher('/api/link-read', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.timeout(SITE_TIMEOUT_MS),
    })
    const payload: unknown = await response.json().catch(() => null)
    if (!response.ok) {
      const code =
        typeof payload === 'object' && payload !== null
          ? (payload as { error?: unknown }).error
          : undefined
      return {
        ok: false,
        error: (typeof code === 'string' && SITE_ERRORS[code]) || 'network',
      }
    }
    const found = foundFromSite(payload)
    return found === null
      ? { ok: false, error: 'network' }
      : { ok: true, source: 'site', found }
  } catch {
    return { ok: false, error: 'network' }
  }
}

/**
 * Lee un link, y solo si se puede: la categoría `links` de privacidad tiene que
 * dejar (con ZDR nunca) y la persona tiene que haber marcado ese link. Sin las
 * dos cosas **no se hace ninguna consulta**.
 */
export async function readLink(
  link: ResumeLink,
  privacy: Privacy,
  fetcher: Fetcher = fetch,
): Promise<ReadResult> {
  if (!allows(privacy, 'links') || link.read !== true) {
    return { ok: false, error: 'off' }
  }
  if (isBlockedLink(link.url)) return { ok: false, error: 'blocked' }
  const source = readSource(link)
  if (source === null) return { ok: false, error: 'unreadable' }
  if (source === 'github') {
    const user = usernameFromUrl('github', link.url)
    return user === null
      ? { ok: false, error: 'unreadable' }
      : readGithub(user, fetcher)
  }
  return readSite(link.url, fetcher)
}

/* ── De lo leído a propuestas ────────────────────────────────────────────── */

const fold = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Departamento y barrio de un texto de ubicación como "Pocitos, Montevideo, Uruguay". */
export function placeOf(location: string): {
  department: string
  city: string
} | null {
  const place = location.trim()
  if (place === '') return null
  const parts = place
    .split(/[,;/·|]/)
    .map((part) => part.trim())
    .filter((part) => part !== '' && fold(part) !== 'uruguay')
  if (parts.length === 0) return null

  const department =
    DEPARTMENT_NAMES.find((name) =>
      parts.some((part) => fold(part) === fold(name)),
    ) ?? ''
  const rest = parts.filter((part) => fold(part) !== fold(department))
  return { department, city: rest.join(', ').slice(0, 60) }
}

/** Primer tramo de la ruta que no es un perfil (compartir, buscar, iniciar sesión…). */
const NOT_A_PROFILE = new Set([
  'about',
  'explore',
  'features',
  'home',
  'intent',
  'login',
  'pricing',
  'search',
  'settings',
  'share',
  'sharer',
  'signup',
])

/** Un link de la página que parece el perfil de la persona en una red conocida. */
function profileLink(raw: string): ResumeLink | null {
  const url = normalizeLinkUrl(raw)
  if (url === '' || isBlockedLink(url)) return null
  const kind = detectNetwork(url)
  if (kind === null) return null
  if (hasUsername(kind)) {
    const user = usernameFromUrl(kind, url)
    if (user === null || NOT_A_PROFILE.has(user.toLowerCase())) return null
  }
  return { kind, url }
}

/**
 * Lo que la lectura le propone a la persona, sin lo que ya tiene o ya coincide.
 * Una propuesta que reemplazaría un valor ya cargado se propone igual (la
 * persona ve el actual y decide), pero nunca se aplica sola.
 */
export function proposalsFor(
  found: Found,
  source: ReadSource,
  from: ResumeLink,
  resume: Resume,
  profile: Profile,
): Proposal[] {
  const proposals: Proposal[] = []
  const id = (kind: string, value: string) => `${source}:${kind}:${value}`

  if (found.name !== '' && found.name !== resume.name) {
    proposals.push({
      id: id('name', found.name),
      kind: 'name',
      value: found.name,
    })
  }
  if (found.role !== '' && found.role !== resume.role) {
    proposals.push({
      id: id('role', found.role),
      kind: 'role',
      value: found.role,
    })
  }

  const place = placeOf(found.location)
  if (
    place !== null &&
    (place.department !== resume.department || place.city !== resume.city) &&
    (place.department !== '' || place.city !== '')
  ) {
    proposals.push({
      id: id('place', `${place.department}|${place.city}`),
      kind: 'place',
      department:
        place.department !== '' ? place.department : resume.department,
      city: place.city,
    })
  }

  const have = new Set([from.url, ...resume.links.map((link) => link.url)])
  const room = MAX_LINKS - resume.links.length
  const seen = new Set<string>()
  const candidates = found.links.flatMap((raw) => {
    const link = profileLink(raw)
    if (link === null || have.has(link.url) || seen.has(link.url)) return []
    seen.add(link.url)
    return [link]
  })
  /* El sitio que GitHub declara como suyo no es una red conocida: es su web. */
  const blog = source === 'github' ? normalizeLinkUrl(found.links[0] ?? '') : ''
  if (
    blog !== '' &&
    !isBlockedLink(blog) &&
    !have.has(blog) &&
    !seen.has(blog)
  ) {
    candidates.unshift({ kind: detectNetwork(blog) ?? 'portfolio', url: blog })
  }
  if (room > 0) {
    for (const link of candidates.slice(
      0,
      Math.min(room, MAX_LINK_PROPOSALS),
    )) {
      proposals.push({ id: id('link', link.url), kind: 'link', link })
    }
  }

  const owned = new Set(ownedSkills(profile, resume).map((skill) => skill.slug))
  const slugs = new Set<string>()
  for (const piece of found.skillText) {
    for (const skill of skillsOf(piece)) {
      if (!owned.has(skill.slug) && isSkillSlug(skill.slug))
        slugs.add(skill.slug)
    }
  }
  for (const slug of [...slugs].slice(0, MAX_SKILL_PROPOSALS)) {
    proposals.push({ id: id('skill', slug), kind: 'skill', slug })
  }

  return proposals
}

/** Aplica **una** propuesta ya confirmada. No toca nada más del perfil. */
export function applyProposal(
  proposal: Proposal,
  resume: Resume,
  profile: Profile,
): { resume: Resume; profile: Profile } {
  switch (proposal.kind) {
    case 'name':
      return {
        resume: sanitizeResume({ ...resume, name: proposal.value }),
        profile,
      }
    case 'role':
      return {
        resume: sanitizeResume({ ...resume, role: proposal.value }),
        profile,
      }
    case 'place':
      return {
        resume: sanitizeResume({
          ...resume,
          department: proposal.department,
          city: proposal.city,
        }),
        profile,
      }
    case 'link': {
      if (
        resume.links.length >= MAX_LINKS ||
        resume.links.some((link) => link.url === proposal.link.url)
      ) {
        return { resume, profile }
      }
      return {
        resume: sanitizeResume({
          ...resume,
          links: [...resume.links, proposal.link],
        }),
        profile,
      }
    }
    case 'skill': {
      const owned = ownedSkills(profile, resume).map((skill) => skill.slug)
      if (owned.includes(proposal.slug) || owned.length >= MAX_SKILLS) {
        return { resume, profile }
      }
      return {
        resume,
        profile: withOwnedSkills(profile, resume, [...owned, proposal.slug]),
      }
    }
  }
}
