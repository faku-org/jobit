import {
  BCU_RATES,
  type CurrencyId,
  type ExchangeRate,
  INDICATORS,
  INDICATORS_VERIFIED,
  INDICATOR_CARDS,
  type Indicator,
  type IndicatorCardId,
  type IndicatorId,
  type IndicatorSection,
  MONOTRIBUTO_PAYMENTS,
  type MonotributoCoverage,
  PENDING_INDICATORS,
  type PendingIndicatorId,
  formatAmount,
  formatIndicator,
  formatIndicatorDate,
  formatRate,
  needsReview,
  sourcesOf,
} from '@jobit/worker/business-indicators'
import {
  SECTORS,
  SECTOR_YEAR,
  companiesNow,
  isIndexableSector,
} from '@jobit/worker/business-sectors'
import { type QA, externalLink, faqLd, faqList, metaWith } from './aeo.ts'
import { card, dataTable, grid, hero, stack } from './components.ts'
import { publicOrigin } from './html.ts'
import { layout } from './layout.ts'
import { rankList } from './listing.ts'
import { dataCard, sectorPicker, sectorSources } from './sectors.ts'
import { type PageSection, sectionsHtml } from './sections.ts'

/**
 * `/emprender`: los datos de Uruguay para quien tiene o abre un negocio, y la
 * entrada a cada sector (`sectors.ts`). Los números salen de
 * `worker/src/business-indicators.ts`, los mismos de la app
 * (`?view=business`); las cotizaciones, del BCU.
 */

const TAG = 'es-UY'

const CARD_TEXT: Record<IndicatorCardId, { title: string; hint?: string }> = {
  companies: { title: 'Empresas' },
  gdp: {
    title: 'Producto Interno Bruto (PIB)',
    hint: 'Cuánto creció la economía.',
  },
  labour: { title: 'Mercado de trabajo' },
  population: { title: 'Población' },
  inflation: { title: 'Inflación (IPC)' },
  wage: {
    title: 'Salario mínimo nacional',
    hint: 'Es el piso general. Tu rubro puede tener uno más alto en su Consejo de Salarios.',
  },
  wageNext: {
    title: 'Salario mínimo de 2027',
    hint: 'Lo anunció el gobierno el 16 de diciembre de 2026. Todavía no encontramos el decreto publicado.',
  },
  contributions: { title: 'BPC y aporte jubilatorio' },
  iva: { title: 'IVA' },
  irae: { title: 'IRAE' },
  literalE: { title: 'IVA mínimo (literal E)' },
  monotributoCaps: {
    title: 'Topes anuales del monotributo',
    hint: 'Pasado el tope, ya no corresponde monotributo.',
  },
}

const LABEL: Record<IndicatorId, string> = {
  population: 'Habitantes',
  gdpYear: 'Contra el mismo trimestre del año anterior',
  gdpQuarter: 'Contra el trimestre anterior, sin efecto de estación',
  labourActivity: 'Tasa de actividad',
  labourEmployment: 'Tasa de empleo',
  labourUnemployment: 'Tasa de desempleo',
  labourInformal: 'Trabajan sin registro en la seguridad social',
  companiesActive: 'Empresas activas',
  companiesGrowth: 'Variación en un año',
  companiesBorn: 'Empresas que abrieron en el trimestre',
  companiesClosed: 'Empresas que cerraron en el trimestre',
  ipcMonth: 'En el mes',
  ipcYear: 'Acumulado del año',
  ipc12: 'Últimos 12 meses',
  wageMonth: 'Por mes',
  wageDay: 'Por jornal',
  wageHour: 'Por hora',
  wageNextJanuary: 'Por mes, desde el 1 de enero de 2027',
  wageNextJuly: 'Por mes, desde el 1 de julio de 2027',
  bpc: 'BPC (base de cálculo de aportes e IRPF)',
  pensionWorker: 'Jubilatorio, a cargo de quien trabaja',
  pensionEmployer: 'Jubilatorio, a cargo de la empresa',
  ivaBasic: 'Tasa básica',
  ivaMinimum: 'Tasa mínima, para los bienes y servicios que lista la ley',
  irae: 'Tasa sobre la renta neta fiscal',
  literalE: 'Cuota mensual',
  literalEFirst: 'Primeros 12 meses (25 %)',
  literalESecond: 'Segundos 12 meses (50 %)',
  literalEInvoice:
    'Si se factura solo con e-factura: máximo sobre los ingresos del mes',
  literalECap: 'Tope de ingresos por año',
  monotributoSolo: 'Ingresos, empresa unipersonal',
  monotributoPartners: 'Ingresos, sociedad de hecho',
  monotributoAssets: 'Activos',
}

const COVERAGE: Record<MonotributoCoverage, string> = {
  none: 'Sin Fonasa',
  alone: 'Fonasa, sin cónyuge ni hijos',
  aloneChildren: 'Fonasa, con hijos',
  couple: 'Fonasa, con cónyuge',
  coupleChildren: 'Fonasa, con cónyuge e hijos',
}

const PENDING: Record<PendingIndicatorId, string> = {
  employerRest: 'Fonasa, FRL y Fondo de Garantía a cargo de la empresa',
  monotributoPartnerPayments: 'Aportes de monotributo para sociedades de hecho',
}

const CURRENCY: Record<CurrencyId, string> = {
  USD: 'Dólar',
  EUR: 'Euro',
  BRL: 'Real',
  ARS: 'Peso argentino',
  UI: 'Unidad Indexada (UI)',
}

const show = (id: IndicatorId): string => formatIndicator(INDICATORS[id], TAG)
const day = (date: string): string => formatIndicatorDate(date, TAG)

function provenance(
  entry: Pick<Indicator, 'source' | 'from' | 'period' | 'reviewBy'>,
): string {
  const facts = [
    entry.period
      ? `dato ${entry.period.includes('T') ? 'del' : 'de'} ${day(entry.period)}`
      : '',
    entry.from ? `rige desde el ${day(entry.from)}` : '',
    `verificado el ${day(INDICATORS_VERIFIED)}`,
  ].filter(Boolean)
  const stale = needsReview(entry)
    ? ' <strong>Puede haber un valor más nuevo: miralo en la fuente.</strong>'
    : ''
  return `<p class="muted">Fuente: ${externalLink(entry.source.url, entry.source.name)}, ${facts.join(', ')}.${stale}</p>`
}

const row = (label: string, value: string): string =>
  `<tr><th scope="row">${label}</th><td><strong>${value}</strong></td></tr>`

const indicatorCards = (section: IndicatorSection): string[] =>
  INDICATOR_CARDS.filter((entry) => entry.section === section).map(
    ({ id, indicators }) =>
      dataCard(
        CARD_TEXT[id].title,
        dataTable(
          indicators
            .map((indicator) => row(LABEL[indicator], show(indicator)))
            .join(''),
        ) + sourcesOf(indicators).map(provenance).join(''),
        CARD_TEXT[id].hint,
      ),
  )

/** Lo que falta verificar se dice, con dónde mirarlo; nunca un número. */
const pendingCards = (section: IndicatorSection): string[] =>
  (Object.keys(PENDING_INDICATORS) as PendingIndicatorId[])
    .filter((id) => PENDING_INDICATORS[id].section === section)
    .map((id) => {
      const { source } = PENDING_INDICATORS[id]
      return dataCard(
        PENDING[id],
        `<p class="muted">Fuente: ${externalLink(source.url, source.name)}.</p>`,
        'Pendiente: no pudimos confirmar el valor en la fuente oficial, así que no ponemos un número.',
      )
    })

/** Las cotizaciones cambian todos los días: sin respuesta del BCU va el enlace. */
const ratesCard = (rates: ExchangeRate[]): string =>
  dataCard(
    'Dólar, otras monedas y UI',
    (rates.length > 0
      ? dataTable(
          rates
            .map((rate) =>
              row(
                `${CURRENCY[rate.id]}<br/><span class="muted">${day(rate.date)}</span>`,
                formatRate(rate.value, TAG),
              ),
            )
            .join(''),
        )
      : '<p>El Banco Central todavía no contestó. Mirá la cotización de hoy en su página.</p>') +
      `<p class="muted">Fuente: ${externalLink(BCU_RATES.url, BCU_RATES.name)}.</p>`,
    'Pesos uruguayos por unidad. Es la referencia oficial, no el precio de una casa de cambio.',
  )

const paymentsCard = (): string =>
  dataCard(
    'Cuánto se paga de monotributo por mes',
    `<div class="table-wrap fit"><table><thead><tr><th>Cobertura</th><th>Meses 1 a 12</th><th>Meses 13 a 24</th><th>Desde el 25</th></tr></thead><tbody>${MONOTRIBUTO_PAYMENTS.rows
      .map(
        ({ coverage, amounts }) =>
          `<tr><td>${COVERAGE[coverage]}</td>${amounts
            .map((amount) => `<td>${formatAmount(amount, TAG)}</td>`)
            .join('')}</tr>`,
      )
      .join('')}</tbody></table></div>${provenance(MONOTRIBUTO_PAYMENTS)}`,
    'Empresa unipersonal sin empleados, régimen general, empezada desde 2021.',
  )

const sectorsCard = (): string =>
  `<article class="card rank"><h3>Empresas por sector, ${SECTOR_YEAR}</h3>${rankList(
    SECTORS.map((sector) => ({
      label: sector.label,
      count: companiesNow(sector),
      href: `/emprender/${sector.slug}`,
    })),
  )}${sectorSources()}</article>`

function faq(): QA[] {
  const [first, , full] = MONOTRIBUTO_PAYMENTS.rows[0]?.amounts ?? []
  return [
    {
      question: '¿Cuántas empresas hay en Uruguay?',
      answer: `${show('companiesActive')} empresas activas en el ${day(INDICATORS.companiesActive.period ?? '')}, según el INE. En ese trimestre abrieron ${show('companiesBorn')} y cerraron ${show('companiesClosed')}.`,
    },
    {
      question: '¿Cuánto es el salario mínimo nacional en Uruguay?',
      answer: `${show('wageMonth')} por mes desde el ${day(INDICATORS.wageMonth.from ?? '')}. El gobierno anunció ${show('wageNextJanuary')} desde el ${day(INDICATORS.wageNextJanuary.from ?? '')}. Un rubro puede tener un mínimo más alto en su Consejo de Salarios.`,
    },
    ...(first !== undefined && full !== undefined
      ? [
          {
            question: '¿Cuánto se paga de monotributo por mes?',
            answer: `Una empresa unipersonal sin empleados y sin Fonasa paga ${formatAmount(first, TAG)} por mes el primer año y ${formatAmount(full, TAG)} desde el mes 25, en valores de 2026. Con cobertura de Fonasa es más.`,
          },
        ]
      : []),
    {
      question: '¿Cuáles son las tasas de IVA en Uruguay?',
      answer: `La tasa básica es ${show('ivaBasic')} y la mínima ${show('ivaMinimum')}, solo para los bienes y servicios que lista la ley.`,
    },
    {
      question: '¿Esto reemplaza a un contador?',
      answer:
        'No. Es información general tomada de fuentes oficiales, con su enlace y su fecha. Para tu caso, consultá a tu contador, a BPS o a DGI.',
    },
  ]
}

const TITLE = 'Emprender en Uruguay: datos, impuestos y sectores'
const DESCRIPTION =
  'Cuántas empresas hay por sector, salario mínimo, dólar, IPC, IVA, IRAE y monotributo en Uruguay. Cada dato con su fuente oficial y su fecha. Sin cuenta.'

export function businessPageHtml(rates: ExchangeRate[] = []): string {
  const questions = faq()
  const sections: PageSection[] = [
    {
      id: 'pais',
      label: 'Uruguay hoy',
      icon: 'globe',
      lede: 'Cuántas empresas hay, cómo viene la economía y cuánta gente trabaja.',
      html: stack(indicatorCards('pais')),
    },
    {
      id: 'sectores',
      label: 'Sectores',
      icon: 'store',
      lede: 'Entrá a un sector para ver cómo cambió, qué actividades tiene y a quién se busca contratar.',
      html: stack([sectorsCard()]),
    },
    {
      id: 'precios',
      label: 'Precios y dólar',
      icon: 'chart',
      html: stack([...indicatorCards('precios'), ratesCard(rates)]),
    },
    {
      id: 'sueldos',
      label: 'Sueldos y aportes',
      icon: 'wallet',
      html: stack([...indicatorCards('sueldos'), ...pendingCards('sueldos')]),
    },
    {
      id: 'impuestos',
      label: 'Impuestos',
      icon: 'scale',
      html: stack(indicatorCards('impuestos')),
    },
    {
      id: 'monotributo',
      label: 'Monotributo',
      icon: 'fileText',
      html: stack([
        paymentsCard(),
        ...indicatorCards('monotributo'),
        ...pendingCards('monotributo'),
      ]),
    },
    {
      id: 'contratar',
      label: 'Contratar y vender',
      icon: 'briefcase',
      html: grid(
        [
          card(
            'chart',
            'Cuánto se paga en tu rubro',
            'Sueldos y puestos de las ofertas publicadas, por rubro y departamento.',
            { href: '/?view=business#mercado', label: 'Ver sueldos por rubro' },
          ),
          card(
            'briefcase',
            'Publicar una oferta',
            'Publicar una oferta en JobIt es gratis hoy.',
            { href: '/publicar', label: 'Cómo publicar' },
          ),
          card(
            'handshake',
            'Servicios y oficios',
            'Los servicios que la gente ofrece en JobIt, por rubro.',
            { href: '/servicios', label: 'Ver servicios' },
          ),
        ],
        true,
      ),
    },
    {
      id: 'preguntas',
      label: 'Preguntas',
      icon: 'quote',
      html: faqList(questions),
    },
  ]

  const body = `
${hero(
  'Emprender',
  TITLE,
  'Los números que mira un negocio, cada uno con su fuente oficial y su fecha. Elegí tu sector o recorré los datos del país.',
  [sectorPicker()],
)}
${sectionsHtml('Datos para emprender', sections)}`

  const ld = faqLd(questions)
  const origin = publicOrigin()
  return layout(
    metaWith(TITLE, DESCRIPTION, '/emprender', [
      ...(ld ? [ld] : []),
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: 'Sectores de actividad en Uruguay',
        itemListElement: SECTORS.filter(isIndexableSector).map(
          (sector, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${origin}/emprender/${sector.slug}`,
            name: sector.label,
          }),
        ),
      },
    ]),
    body,
    { wide: true },
  )
}
