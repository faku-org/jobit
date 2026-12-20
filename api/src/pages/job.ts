import {
  type PlaceState,
  commuteFareNote,
  directionsUrl,
  placeState,
  uberUrl,
} from '../place.ts'
import type { Job, JobsFile } from '../types.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { ICON, icon } from './icons.ts'
import { requirementsHtml, richText } from './job-text.ts'
import { type PageMeta, layout } from './layout.ts'
import {
  cleanLostSymbols,
  normalizeDescription,
} from '@jobit/worker/description-text'
import { companyDisplayName } from '@jobit/worker/company'
import {
  JOB_TYPE_LABEL,
  LEVEL_LABEL,
  SOURCE_LABEL,
  WORK_MODE_LABEL,
} from '@jobit/worker/labels'
import { roleOf } from '@jobit/worker/roles'

export const dateLabel = (value: string | null): string => {
  if (!value) return ''
  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) return ''
  return new Date(parsed).toLocaleDateString('es-UY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const salaryLabel = (job: Job): string => {
  if (!job.salary) return ''
  const { min, max, currency } = job.salary
  if (min === null && max === null) return ''
  const format = (value: number): string =>
    new Intl.NumberFormat('es-UY').format(value)
  const range =
    min !== null && max !== null
      ? `${format(min)} – ${format(max)}`
      : format((min ?? max) as number)
  return `${range} ${currency} por mes`
}

/**
 * Una oferta marcada como propia solo cuando vive acá: es el caso en el que
 * Google acepta —y premia— un `JobPosting`. Si enlaza a otro lado, marcarla
 * sería lo que sanciona a los agregadores, así que no se marca.
 */
export const isNativeOffer = (job: Job): boolean =>
  job.source === 'jobit' && job.apply_url.trim() === ''

const EMPLOYMENT_TYPE: Record<string, string> = {
  full_time: 'FULL_TIME',
  part_time: 'PART_TIME',
  internship: 'INTERN',
}

export function jobPostingLd(job: Job): Record<string, unknown> | null {
  if (!isNativeOffer(job)) return null

  const address = {
    '@type': 'PostalAddress',
    addressLocality: job.city ?? job.department ?? 'Montevideo',
    addressRegion: job.department ?? '',
    addressCountry: 'UY',
  }

  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: cleanLostSymbols(
      job.description || job.requirements || job.title,
    ),
    datePosted: job.date_posted.slice(0, 10),
    hiringOrganization: {
      '@type': 'Organization',
      name: companyDisplayName(job.company) ?? 'JobIt',
      ...(job.company_url ? { sameAs: job.company_url } : {}),
    },
    jobLocation: { '@type': 'Place', address },
    directApply: true,
    url: `${publicOrigin()}/empleo/${encodeURIComponent(job.id)}`,
  }

  if (job.closes_at) ld.validThrough = `${job.closes_at}T23:59:59-03:00`
  const employmentType = job.job_type
    ? EMPLOYMENT_TYPE[job.job_type]
    : undefined
  if (employmentType) ld.employmentType = employmentType

  if (job.salary) {
    ld.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.salary.currency || 'UYU',
      value: {
        '@type': 'QuantitativeValue',
        ...(job.salary.min !== null ? { minValue: job.salary.min } : {}),
        ...(job.salary.max !== null ? { maxValue: job.salary.max } : {}),
        unitText: 'MONTH',
      },
    }
  }

  return ld
}

const DAY_MS = 86_400_000

/**
 * Lo que dice el cierre de una oferta, como `closesIn` de la app: pasados 30
 * días es la fecha, antes es una cuenta regresiva. `urgent` marca hoy, mañana y
 * lo que ya cerró.
 */
export function closingLabel(
  closesAt: string | null,
  now: number = Date.now(),
): { text: string; urgent: boolean } | null {
  if (!closesAt) return null
  const closes = Date.parse(closesAt)
  if (Number.isNaN(closes)) return null

  const days = Math.ceil((closes - now) / DAY_MS)
  if (days < 0) return { text: 'Cerrada', urgent: true }
  if (days === 0) return { text: 'Cierra hoy', urgent: true }
  if (days === 1) return { text: 'Cierra mañana', urgent: true }
  if (days < 30) return { text: `Cierra en ${days} días`, urgent: false }
  return { text: `Cierra el ${dateLabel(closesAt)}`, urgent: false }
}

/**
 * "Abre el 26 de enero" cuando las inscripciones todavía no abrieron, con el
 * año si la apertura no es este año. Null si ya abrió o no publica fecha:
 * la fuente es la que manda, no la fecha de publicación.
 */
export function opensLabel(
  opensAt: string | null | undefined,
  now: number = Date.now(),
): string | null {
  if (!opensAt) return null
  /* El día de la fuente es de Uruguay (medianoche de acá, 03:00 UTC), no
   * medianoche UTC: si no, figuraba abierto desde las 21 h del día anterior.
   * Mismo criterio que `openingInstant` en web/src/lib/format.ts. */
  const calendar = opensAt.match(
    /^(\d{4}-\d{2}-\d{2})(?:T00:00(?::00(?:\.000)?)?Z)?$/,
  )
  const opens = calendar
    ? Date.parse(`${calendar[1]}T00:00:00-03:00`)
    : Date.parse(opensAt)
  if (Number.isNaN(opens) || opens <= now) return null
  const match = opensAt.match(/^(\d{4})-(\d{2})-(\d{2})/)
  const year = match?.[1] ? Number(match[1]) : new Date(opens).getUTCFullYear()
  const withYear = year !== new Date(now).getUTCFullYear()
  const day = new Date(
    Date.UTC(
      year,
      (match?.[2] ? Number(match[2]) : new Date(opens).getUTCMonth() + 1) - 1,
      match?.[3] ? Number(match[3]) : new Date(opens).getUTCDate(),
    ),
  )
  const label = day.toLocaleDateString('es-UY', {
    day: 'numeric',
    month: 'long',
    ...(withYear ? { year: 'numeric' as const } : {}),
    timeZone: 'UTC',
  })
  return `Abre el ${label}`
}

export const chip = (
  label: string,
  name?: keyof typeof ICON,
  tone = '',
): string =>
  `<span class="chip${tone ? ` ${tone}` : ''}">${name ? icon(name, 14) : ''}${escapeHtml(label)}</span>`

/** Los mismos chips que `JobChips` en la app, en el mismo orden. */
function jobChips(job: Job): string {
  const chips = [
    chip(job.category_label, 'tag'),
    job.no_experience ? chip('Sin experiencia', 'sparkles', 'hot') : '',
    job.job_type ? chip(JOB_TYPE_LABEL[job.job_type]) : '',
    job.remote
      ? chip(WORK_MODE_LABEL[job.remote], 'laptop', 'on')
      : chip(WORK_MODE_LABEL.onsite, 'laptop'),
    job.level ? chip(LEVEL_LABEL[job.level]) : '',
    job.education_level ? chip(job.education_level, 'cap') : '',
    job.schedule ? chip(job.schedule, 'clock') : '',
  ].filter(Boolean)

  return `<div class="chips">${chips.join('')}</div>`
}

/**
 * Ofertas parecidas, del feed que ya está en memoria: mismo puesto pesa más
 * que mismo rubro, y el mismo departamento desempata. Sin rubro ni puesto en
 * común no hay parecido, así que no se rellena con cualquier cosa.
 */
export function similarJobs(feed: JobsFile, job: Job, limit = 4): Job[] {
  const role = roleOf(job.title)?.slug
  return feed.jobs
    .filter((other) => other.id !== job.id)
    .map((other) => {
      const sameRole = role !== undefined && roleOf(other.title)?.slug === role
      const sameCategory = other.category === job.category
      if (!sameRole && !sameCategory) return { other, score: 0 }
      return {
        other,
        score:
          (sameRole ? 4 : 0) +
          (sameCategory ? 2 : 0) +
          (other.department && other.department === job.department ? 1 : 0),
      }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.other.date_posted.localeCompare(a.other.date_posted),
    )
    .slice(0, limit)
    .map((entry) => entry.other)
}

const mapUrl = (place: string, job: Job): string =>
  `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    [place, job.department, 'Uruguay'].filter(Boolean).join(', '),
  )}`

const whereOf = (job: Job): string =>
  [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'

/** Para que la persona siga en JobIt: más de lo mismo, en la página del puesto,
 * el rubro y el departamento, y la búsqueda de la app con ese filtro. */
function keepSearching(job: Job, similar: Job[]): string {
  const role = roleOf(job.title)
  const links = [
    role
      ? `<li><a href="/puesto/${encodeURIComponent(role.slug)}">${icon('chevronRight', 14)}${escapeHtml(role.label)}</a></li>`
      : '',
    `<li><a href="/rubro/${encodeURIComponent(job.category)}">${icon('chevronRight', 14)}${escapeHtml(job.category_label)}</a></li>`,
    job.department
      ? `<li><a href="/departamento/${encodeURIComponent(job.department)}">${icon('chevronRight', 14)}${escapeHtml(job.department)}</a></li>`
      : '',
  ].filter(Boolean)

  const query = new URLSearchParams({ category: job.category })
  if (job.department) query.set('department', job.department)

  const list =
    similar.length > 0
      ? `<section class="similar" aria-labelledby="similar-title"><h2 id="similar-title">Ofertas parecidas</h2><ul>${similar
          .map(
            (other) =>
              `<li><a href="/empleo/${encodeURIComponent(other.id)}"><strong>${escapeHtml(other.title)}</strong><span>${escapeHtml(companyDisplayName(other.company) ?? 'JobIt')} · ${escapeHtml(whereOf(other))}</span></a></li>`,
          )
          .join('')}</ul></section>`
      : ''

  return `<section class="keep" aria-labelledby="keep-title">
<h2 id="keep-title">Seguí buscando en JobIt</h2>
<p>Filtrá por rubro, departamento y jornada, guardá las que te interesan y seguí tus postulaciones. No pide cuenta.</p>
<a class="btn" href="/?${escapeHtml(query.toString())}">${icon('search')}Buscar en JobIt</a>
${job.apply_url ? `<a class="btn ghost" href="/?job=${encodeURIComponent(job.id)}">Abrir esta oferta en JobIt</a>` : ''}
<p>Ver más ofertas como esta:</p>
<ul>${links.join('')}</ul>
</section>${list}`
}

const EXTERNAL = 'rel="noopener noreferrer" target="_blank"'

/**
 * "Dónde se trabaja": la dirección, el horario de atención y qué se puede hacer
 * con ella. Todo lo que sale de acá a un tercero es un enlace que la persona
 * toca: la página no pide nada hasta entonces. El mapa y la estimación de
 * tiempo y costo con la ubicación propia solo se ofrecen con coordenadas y con
 * la isla; el clic los carga (`islands/job.ts`).
 */
function placeFact(
  job: Job,
  state: PlaceState,
  hours: string | null,
  islandReady: boolean,
): string {
  if (state.kind === 'region') return ''
  const head = `<div class="fact place">${icon('pin', 20)}<dl><dt>Dónde se trabaja</dt>`
  if (state.kind === 'none')
    return `${head}<dd class="none">Sin ubicación publicada</dd></dl></div>`

  const text = state.text || whereOf(job)
  const geo = state.kind === 'geo' ? state.geo : null
  const destination =
    geo ?? [state.text, job.department, 'Uruguay'].filter(Boolean).join(', ')
  const link = (href: string, label: string): string =>
    `<a class="act" href="${escapeHtml(href)}" ${EXTERNAL}>${label}${icon('out', 14)}</a>`

  const openMap = geo
    ? `https://www.openstreetmap.org/?mlat=${geo.lat}&mlon=${geo.lng}#map=17/${geo.lat}/${geo.lng}`
    : mapUrl(text, job)
  const showMap =
    geo && islandReady
      ? `<button type="button" class="act" data-map-open aria-expanded="false" aria-controls="place-map" data-open-label="Ver en el mapa" data-close-label="Ocultar el mapa">${icon('pin', 14)}<span data-map-label>Ver en el mapa</span></button>`
      : link(openMap, 'Ver en el mapa')

  const commute =
    geo && islandReady
      ? `<button type="button" class="act" data-commute-open aria-expanded="false" aria-controls="place-commute" data-open-label="Tiempo y costo desde tu ubicación" data-close-label="Ocultar la estimación">${icon('clock', 14)}<span data-commute-label>Tiempo y costo</span></button>`
      : ''

  const acts = [
    showMap,
    link(directionsUrl(destination, 'transit'), 'Cómo llegar'),
    link(directionsUrl(destination, 'driving'), 'En auto'),
    geo ? link(uberUrl(geo, text), 'Pedir un Uber') : '',
    commute,
  ]
    .filter(Boolean)
    .join('')

  const fares = `<small class="commute-fares">${escapeHtml(commuteFareNote())}. Estimación para Montevideo; los tiempos son aproximados.</small>`
  const mapNote =
    geo && islandReady
      ? '<small data-map-note>El mapa se carga desde CARTO/OpenStreetMap solo si lo abrís.</small>'
      : ''
  const mapSlot =
    geo && islandReady
      ? `<div class="place-map" id="place-map" data-map-slot data-lat="${geo.lat}" data-lng="${geo.lng}" hidden></div>`
      : ''
  const commuteSlot =
    geo && islandReady
      ? '<div class="place-commute" id="place-commute" data-commute-slot hidden></div>'
      : ''

  return `${head}<dd>${escapeHtml(text)}${hours ? `<small>Atención: ${escapeHtml(hours)}</small>` : ''}<span class="acts">${acts}</span>${fares}${mapNote}</dd></dl>${mapSlot}${commuteSlot}</div>`
}

/**
 * En desarrollo la isla la sirve Vite como entrada del dev server
 * (`/src/islands/job.ts`). Ahí React corre con Fast Refresh y el módulo exige
 * el preámbulo que Vite normalmente inyecta en `index.html`; esta ficha no pasa
 * por ese HTML, así que se agrega acá, solo cuando la isla es de desarrollo.
 * En el build la isla es `/assets/job-island-….js` y no lleva preámbulo.
 */
export const DEV_REFRESH_PREAMBLE = `<script type="module">import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true</script>`

const isDevIsland = (island: string): boolean => island.startsWith('/src/')

/** Los datos de la oferta para la isla, dentro de un `<script>` que no se
 * ejecuta: el `<` y los separadores de línea escapados no pueden cerrarlo. */
const islandData = (job: Job): string =>
  `<script type="application/json" id="job-data">${JSON.stringify(job)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')}</script>`

/**
 * `island` es la dirección del script que arma "En qué encajás" con el perfil
 * que la persona guarda en este navegador (`web/src/islands`). Sin ella la
 * ficha sale igual, sin el hueco ni los datos.
 */
export function jobPageHtml(
  job: Job,
  similar: Job[] = [],
  island: string | null = null,
): string {
  const company = companyDisplayName(job.company)
  const title = company ? `${job.title} · ${company}` : `${job.title} · JobIt`
  const where = whereOf(job)
  const pay = salaryLabel(job)
  const description = cleanLostSymbols(job.description)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 155)
  const inApp = `/?job=${encodeURIComponent(job.id)}`
  const meta: PageMeta = {
    title,
    description:
      `${job.title} en ${where}.${pay ? ` ${pay}.` : ''} ${description}`.slice(
        0,
        300,
      ),
    path: `/empleo/${encodeURIComponent(job.id)}`,
    jsonLd: jobPostingLd(job),
  }

  const closing = closingLabel(job.closes_at)
  const upcoming = opensLabel(job.opens_at)
  const {
    text: descriptionText,
    place,
    hours,
  } = normalizeDescription(job.description, { extractPlace: true })
  const requirementsText = job.requirements
    ? normalizeDescription(job.requirements).text
    : ''
  const facts = [
    pay
      ? `<div class="fact">${icon('wallet', 20)}<dl><dt>Sueldo</dt><dd>${escapeHtml(pay)}</dd></dl></div>`
      : '',
    closing && job.closes_at
      ? `<div class="fact${closing.urgent ? ' urgent' : ''}">${icon('hourglass', 20)}<dl><dt>Cierre</dt><dd>${escapeHtml(closing.text)}${closing.text.includes(dateLabel(job.closes_at)) ? '' : `<small>${dateLabel(job.closes_at)}</small>`}</dd></dl></div>`
      : '',
    placeFact(job, placeState(job, place), hours, island !== null),
  ].filter(Boolean)

  const body = `
<a class="back" href="/">${icon('back')}Volver a las ofertas</a>
<article class="sheet">
<header>
<h1>${escapeHtml(job.title)}</h1>
<p class="byline"><span>${icon('building')}${escapeHtml(company ?? 'JobIt')}</span><span>${icon('pin')}${escapeHtml(where)}</span>${job.date_posted ? `<span>${icon('clock')}Publicada el ${dateLabel(job.date_posted)}</span>` : ''}</p>
</header>
${jobChips(job)}
${facts.length > 0 ? `<div class="facts">${facts.join('')}</div>` : ''}
${island ? '<div id="job-fit"></div>' : ''}
<section class="sec" aria-labelledby="desc-title">
<h2 id="desc-title">Descripción</h2>
${descriptionText ? richText(descriptionText) : '<p class="muted">La fuente no publicó una descripción. Podés abrir el aviso original.</p>'}
</section>
${
  requirementsText
    ? `<section class="sec req" aria-labelledby="req-title">
<h2 id="req-title">${icon('checks')}Requisitos</h2>
${requirementsHtml(requirementsText)}
</section>`
    : ''
}
<div class="apply-zone"><i></i><i></i><i></i><i></i><i></i>
<div class="apply">
${
  upcoming
    ? `<span class="btn main" aria-disabled="true">${escapeHtml(upcoming)}</span>`
    : job.apply_url
      ? `<a class="btn main" href="${escapeHtml(job.apply_url)}" rel="noopener nofollow" target="_blank">Postularme en el aviso original${icon('out')}</a>`
      : `<a class="btn main" href="${inApp}">Abrir en JobIt y postularme${icon('out')}</a>`
}
</div>
</div>
<p class="muted source">Fuente: ${escapeHtml(SOURCE_LABEL[job.source] ?? job.source)}${job.vacancies && job.vacancies > 1 ? ` · ${job.vacancies} vacantes` : ''}. JobIt reúne avisos de portales uruguayos y llamados del Estado, y siempre enlaza al aviso original.</p>
</article>
${keepSearching(job, similar)}${
    island
      ? `
${islandData(job)}
${isDevIsland(island) ? `${DEV_REFRESH_PREAMBLE}\n` : ''}<script type="module" src="${escapeHtml(island)}"></script>`
      : ''
  }`

  return layout(meta, body)
}
