import {
  type BusinessSector,
  SECTORS,
  SECTORS_VERIFIED,
  SECTOR_SOURCES,
  SECTOR_TOTAL,
  SECTOR_YEAR,
  SECTOR_YEARS,
  companiesNow,
  isIndexableSector,
} from '@jobit/worker/business-sectors'
import {
  formatAmount,
  formatIndicator,
  formatIndicatorDate,
} from '@jobit/worker/business-indicators'
import { categoryLabel } from '@jobit/worker/categories'
import { departmentOf } from '@jobit/worker/departments'
import { roleOf } from '@jobit/worker/roles'
import { monthlyPayOf, summarize } from '@jobit/worker/salary'
import type { Job } from '../types.ts'
import { type QA, externalLink, faqLd, faqList, metaWith } from './aeo.ts'
import { button, dataTable, hero, stack } from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { layout } from './layout.ts'
import { rankList } from './listing.ts'
import { type PageSection, pickerForm, sectionsHtml } from './sections.ts'
import { MIN_LISTING_OFFERS } from './sitemap.ts'

/**
 * `/emprender/<sector>`: cuántas empresas tiene un sector, cómo cambió y qué
 * actividades lo forman, con los datos del INE (`business-sectors.ts`). Las
 * ofertas de JobIt van aparte y dichas como lo que son: las del rubro más
 * parecido, que no es el mismo recorte que el del INE.
 */

const TAG = 'es-UY'

/** Las primeras de la lista; el resto va sumado en una fila. */
const MAX_ACTIVITIES = 12
const MAX_ROWS = 8

const count = (value: number): string =>
  formatIndicator({ value, unit: 'count' }, TAG)
const percent = (value: number): string =>
  formatIndicator({ value: Math.round(value * 10) / 10, unit: 'percent' }, TAG)

/** Una tarjeta de datos: título, de qué se trata y el contenido. */
export const dataCard = (title: string, inner: string, hint = ''): string =>
  `<article class="card"><h3>${title}</h3>${hint ? `<p>${hint}</p>` : ''}${inner}</article>`

export const sectorPicker = (selected?: string): string =>
  pickerForm({
    action: '/emprender',
    name: 'sector',
    label: 'Sector',
    all: 'Todos los sectores',
    submit: 'Ver datos',
    values: SECTORS.map(({ slug, label }) => ({ value: slug, label })),
    selected,
  })

/** De dónde salen los números de un sector y con qué no hay que compararlos. */
export const sectorSources = (): string =>
  `<p class="muted">Fuentes: ${Object.values(SECTOR_SOURCES)
    .map((source) => externalLink(source.url, source.name))
    .join(
      ' y ',
    )}, datos de ${SECTOR_YEAR}, verificado el ${formatIndicatorDate(SECTORS_VERIFIED, TAG)}. Sale del directorio anual de empresas del INE, que cuenta distinto a su informe trimestral: los dos totales no se comparan.</p>`

function overviewCard(sector: BusinessSector): string {
  const now = companiesNow(sector)
  const before = sector.companies.at(-2) ?? now
  const change = ((now - before) / before) * 100
  const facts: [string, string][] = [
    [`Empresas en ${SECTOR_YEAR}`, count(now)],
    [`Cambio contra ${SECTOR_YEAR - 1}`, percent(change)],
    [
      'Parte de las empresas del país',
      percent((now / companiesNow(SECTOR_TOTAL)) * 100),
    ],
    ['Personas ocupadas', count(sector.people)],
    [
      'Personas por empresa, en promedio',
      new Intl.NumberFormat(TAG, { maximumFractionDigits: 1 }).format(
        sector.people / now,
      ),
    ],
  ]
  return dataCard(
    'El sector en números',
    dataTable(
      facts
        .map(
          ([label, value]) =>
            `<tr><th scope="row">${label}</th><td><strong>${value}</strong></td></tr>`,
        )
        .join(''),
    ) + sectorSources(),
  )
}

const historyCard = (sector: BusinessSector): string =>
  `<article class="card rank"><h3>Empresas por año</h3>${rankList(
    SECTOR_YEARS.map((year, index) => ({
      label: String(year),
      count: sector.companies[index] ?? 0,
      href: null,
    })).toReversed(),
  )}${sectorSources()}</article>`

function activitiesCard({ activities }: BusinessSector): string {
  /* Una fila "otras" con una sola actividad adentro es más larga que nombrarla. */
  const cut =
    activities.length > MAX_ACTIVITIES + 1 ? MAX_ACTIVITIES : activities.length
  const rest = activities.slice(cut)
  const add = (key: 'companies' | 'people'): number =>
    rest.reduce((total, entry) => total + entry[key], 0)
  const rows = [
    ...activities.slice(0, cut),
    ...(rest.length > 0
      ? [
          {
            label: `Otras ${rest.length} actividades`,
            companies: add('companies'),
            people: add('people'),
          },
        ]
      : []),
  ]
  return dataCard(
    'Empresas y personas por actividad',
    `<div class="table-wrap fit"><table><thead><tr><th>Actividad</th><th>Empresas</th><th>Personas</th></tr></thead><tbody>${rows
      .map(
        (entry) =>
          `<tr><th scope="row">${entry.label}</th><td>${count(entry.companies)}</td><td>${count(entry.people)}</td></tr>`,
      )
      .join('')}</tbody></table></div>${sectorSources()}`,
  )
}

/** Cuántas veces aparece cada clave, de más a menos. */
function top<T extends { key: string }>(
  entries: (T | null)[],
): (T & { count: number })[] {
  const tally = new Map<string, T & { count: number }>()
  for (const entry of entries) {
    if (!entry) continue
    const known = tally.get(entry.key)
    if (known) known.count++
    else tally.set(entry.key, { ...entry, count: 1 })
  }
  return [...tally.values()]
    .toSorted((a, b) => b.count - a.count)
    .slice(0, MAX_ROWS)
}

/** Las ofertas del rubro más parecido. Null si no hay rubro o hay muy pocas. */
function hiringSection(rubro: string | null, jobs: Job[]): PageSection | null {
  if (rubro === null || jobs.length < MIN_LISTING_OFFERS) return null
  const label = escapeHtml(categoryLabel(rubro))
  const pay = summarize(
    jobs.map(monthlyPayOf).filter((value) => value !== null),
  )
  const roles = top(
    jobs.map((job) => {
      const role = roleOf(job.title)
      return role ? { key: role.slug, label: role.label } : null
    }),
  )
  const departments = top(
    jobs.map((job) => {
      const name = departmentOf(job.department ?? undefined)
      return name ? { key: name, label: name } : null
    }),
  )
  const rank = (
    title: string,
    prefix: string,
    entries: { key: string; label: string; count: number }[],
  ): string =>
    entries.length > 0
      ? `<article class="card rank"><h3>${title}</h3>${rankList(
          entries.map((entry) => ({
            label: entry.label,
            count: entry.count,
            href: `${prefix}/${encodeURIComponent(entry.key)}`,
          })),
        )}</article>`
      : ''

  return {
    id: 'contratar',
    label: 'Contratar',
    icon: 'users',
    lede: `Las ofertas de ${label} que hay hoy en JobIt. Es el rubro más parecido, no el mismo recorte que usa el INE.`,
    html: stack(
      [
        dataCard(
          'Ofertas y sueldos',
          `${dataTable(
            `<tr><th scope="row">Ofertas publicadas</th><td><strong>${count(jobs.length)}</strong></td></tr>${
              pay
                ? `<tr><th scope="row">Sueldo mediano por mes, en las ${pay.count} ofertas que lo dicen</th><td><strong>${formatAmount(Math.round(pay.median), TAG)}</strong></td></tr>`
                : ''
            }`,
          )}<p class="muted">Sale de las ofertas que reúne JobIt. No es una encuesta de sueldos${pay ? '' : ', y hoy muy pocas dicen cuánto pagan'}.</p><p><a href="/rubro/${encodeURIComponent(rubro)}">Ver las ofertas de ${label}</a> · <a href="/?view=business#mercado">Cruzar rubro y departamento</a></p>`,
        ),
        rank('Puestos más pedidos', '/puesto', roles),
        rank('Dónde se busca gente', '/departamento', departments),
      ].filter(Boolean),
    ),
  }
}

function sectorFaq(sector: BusinessSector): QA[] {
  const now = companiesNow(sector)
  const first = sector.companies[0] ?? now
  const [main] = sector.activities
  const name = sector.label.toLowerCase()
  return [
    {
      question: `¿Cuántas empresas de ${name} hay en Uruguay?`,
      answer: `${count(now)} en ${SECTOR_YEAR}, según el directorio de empresas del INE. En ${SECTOR_YEARS[0]} eran ${count(first)}.`,
    },
    {
      question: `¿Cuánta gente trabaja en ${name}?`,
      answer: `${count(sector.people)} personas ocupadas en ${SECTOR_YEAR}, según el INE.`,
    },
    ...(main && sector.activities.length > 1
      ? [
          {
            question: `¿Qué actividad de ${name} tiene más empresas?`,
            answer: `${main.label}, con ${count(main.companies)} empresas y ${count(main.people)} personas ocupadas en ${SECTOR_YEAR}.`,
          },
        ]
      : []),
  ]
}

export const sectorTitle = (sector: BusinessSector): string =>
  `${sector.label} en Uruguay: empresas y datos para emprender`

export function sectorPageHtml(sector: BusinessSector, jobs: Job[]): string {
  const path = `/emprender/${sector.slug}`
  const title = sectorTitle(sector)
  const questions = sectorFaq(sector)
  const hiring = hiringSection(sector.rubro, jobs)
  const sections: PageSection[] = [
    {
      id: 'empresas',
      label: 'Empresas',
      icon: 'store',
      html: stack([overviewCard(sector)]),
    },
    {
      id: 'evolucion',
      label: 'Evolución',
      icon: 'chart',
      html: stack([historyCard(sector)]),
    },
    ...(sector.activities.length > 1
      ? [
          {
            id: 'actividades',
            label: 'Actividades',
            icon: 'layers' as const,
            html: stack([activitiesCard(sector)]),
          },
        ]
      : []),
    ...(hiring ? [hiring] : []),
    {
      id: 'preguntas',
      label: 'Preguntas',
      icon: 'quote',
      html: faqList(questions),
    },
  ]

  const body = `
${hero(
  '<a href="/emprender">Emprender</a>',
  title,
  `${sector.description} ${count(companiesNow(sector))} empresas y ${count(sector.people)} personas ocupadas en ${SECTOR_YEAR}.`,
  [sectorPicker(sector.slug)],
)}
${sectionsHtml(`Datos de ${sector.label}`, sections)}
<div class="ctas">${button('/emprender#monotributo', 'Impuestos y monotributo', 'ghost')}${button('/emprender#sectores', 'Todos los sectores', 'ghost')}</div>`

  const origin = publicOrigin()
  const ld = faqLd(questions)
  const meta = metaWith(
    title,
    `${count(companiesNow(sector))} empresas y ${count(sector.people)} personas en ${sector.label.toLowerCase()} en Uruguay: evolución desde ${SECTOR_YEARS[0]} y actividades, con datos del INE.`,
    path,
    [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { name: 'Emprender en Uruguay', url: `${origin}/emprender` },
          { name: sector.label, url: `${origin}${path}` },
        ].map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: item.url,
        })),
      },
      ...(ld ? [ld] : []),
    ],
  )
  return layout({ ...meta, noindex: !isIndexableSector(sector) }, body, {
    wide: true,
  })
}
