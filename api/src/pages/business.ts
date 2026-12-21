import {
  INDICATORS,
  INDICATORS_VERIFIED,
  INDICATOR_CARDS,
  type Indicator,
  type IndicatorCardId,
  type IndicatorId,
  MONOTRIBUTO_PAYMENTS,
  type MonotributoCoverage,
  formatAmount,
  formatIndicator,
  formatIndicatorDate,
  needsReview,
  sourcesOf,
} from '@jobit/worker/business-indicators'
import { type QA, externalLink, faqLd, faqSection, metaWith } from './aeo.ts'
import { button, card, grid, hero, section } from './components.ts'

import { layout } from './layout.ts'

/**
 * `/emprendedores`: la puerta indexable de la sección Emprendedores. Los
 * números salen de `worker/src/business-indicators.ts`, los mismos de la app;
 * el dólar y el mercado por rubro, que cambian solos, quedan en la app
 * (`?view=business`).
 */

const TAG = 'es-UY'

const CARD_TITLE: Record<IndicatorCardId, string> = {
  inflation: 'Inflación (IPC)',
  wage: 'Salario mínimo nacional',
  contributions: 'BPC y aporte jubilatorio',
  iva: 'IVA',
  irae: 'IRAE',
  literalE: 'IVA mínimo (literal E)',
  monotributoCaps: 'Topes anuales del monotributo',
}

const LABEL: Record<IndicatorId, string> = {
  ipcMonth: 'En el mes',
  ipcYear: 'Acumulado del año',
  ipc12: 'Últimos 12 meses',
  wageMonth: 'Por mes',
  wageDay: 'Por jornal',
  wageHour: 'Por hora',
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

const show = (id: IndicatorId): string => formatIndicator(INDICATORS[id], TAG)
const day = (date: string): string => formatIndicatorDate(date, TAG)

function provenance(
  entry: Pick<Indicator, 'source' | 'from' | 'period' | 'reviewBy'>,
): string {
  const facts = [
    entry.period ? `dato de ${day(entry.period)}` : '',
    entry.from ? `vigente desde el ${day(entry.from)}` : '',
    `verificado el ${day(INDICATORS_VERIFIED)}`,
  ].filter(Boolean)
  const stale = needsReview(entry)
    ? ' <strong>Puede haber un valor más nuevo: miralo en la fuente.</strong>'
    : ''
  return `<p class="muted">Fuente: ${externalLink(entry.source.url, entry.source.name)}, ${facts.join(', ')}.${stale}</p>`
}

const indicatorSection = ({
  id,
  indicators,
}: (typeof INDICATOR_CARDS)[number]): string =>
  section(
    id,
    CARD_TITLE[id],
    `<div class="table-wrap fit"><table><tbody>${indicators
      .map(
        (indicator) =>
          `<tr><th scope="row">${LABEL[indicator]}</th><td><strong>${show(indicator)}</strong></td></tr>`,
      )
      .join(
        '',
      )}</tbody></table></div>${sourcesOf(indicators).map(provenance).join('')}`,
  )

const monotributoSection = (): string =>
  section(
    'monotributo',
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

function faq(): QA[] {
  const [first, , full] = MONOTRIBUTO_PAYMENTS.rows[0]?.amounts ?? []
  return [
    {
      question: '¿Cuánto es el salario mínimo nacional en Uruguay?',
      answer: `${show('wageMonth')} por mes desde el ${day(INDICATORS.wageMonth.from ?? '')}. Un rubro puede tener un mínimo más alto en su Consejo de Salarios.`,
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

const TITLE = 'Indicadores para emprendedores en Uruguay'
const DESCRIPTION =
  'Salario mínimo, IPC, IVA, IRAE, IVA mínimo y monotributo en Uruguay, con la fuente oficial y la fecha de cada valor. Sin cuenta.'

export function businessPageHtml(): string {
  const questions = faq()
  const caps = INDICATOR_CARDS.filter((entry) => entry.id === 'monotributoCaps')
  const rest = INDICATOR_CARDS.filter((entry) => entry.id !== 'monotributoCaps')

  const body = `
${hero(
  'Emprendedores',
  TITLE,
  'Los números que mira un negocio: precios, sueldos mínimos, impuestos y monotributo. Cada uno con su fuente oficial y desde cuándo rige.',
  [
    button('/?view=business', 'Abrir en JobIt'),
    button('/?view=business#mercado', 'Sueldos por rubro y zona', 'ghost'),
  ],
)}
${monotributoSection()}
${[...caps, ...rest].map(indicatorSection).join('\n')}
${section(
  'mas',
  'En la app',
  grid([
    card(
      'wallet',
      'Dólar, euro, real y UI',
      'La cotización del Banco Central, con su fecha.',
      { href: '/?view=business#precios', label: 'Ver cotizaciones' },
    ),
    card(
      'chart',
      'Cuánto se paga en tu rubro',
      'Sueldos y puestos de las ofertas publicadas, por rubro y departamento.',
      { href: '/?view=business#mercado', label: 'Ver el mercado' },
    ),
    card(
      'briefcase',
      'Contratar',
      'Publicar una oferta en JobIt es gratis hoy.',
      { href: '/publicar', label: 'Publicar una oferta' },
    ),
  ]),
)}
${faqSection(questions)}`

  const ld = faqLd(questions)
  return layout(
    metaWith(TITLE, DESCRIPTION, '/emprendedores', ld ? [ld] : []),
    body,
    { wide: true },
  )
}
