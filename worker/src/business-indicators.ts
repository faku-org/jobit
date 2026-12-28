/**
 * Los indicadores públicos de la sección Emprendedores, escritos una sola vez:
 * los usan la app (`?view=business`) y la página indexable (`/emprender`).
 *
 * Cada valor se leyó en la página oficial que figura en `source`, en la fecha
 * `verified`. Acá no entra nada de memoria ni de una nota de prensa: lo que no
 * se pudo verificar va en `PENDING_INDICATORS`, sin número. Cómo se actualizan
 * y cada cuánto está en `docs/emprendedores.md`.
 */

export interface IndicatorSource {
  name: string
  url: string
}

export type IndicatorUnit = 'pesos' | 'percent' | 'ui' | 'count'

export interface Indicator {
  value: number
  unit: IndicatorUnit
  /** Desde cuándo rige (AAAA-MM-DD). Null si la fuente no lo dice claro. */
  from: string | null
  /** Para lo que mide un período y no rige desde un día: AAAA-MM (el IPC),
   * AAAA-T1 a AAAA-T4 (el PIB) o AAAA (el censo). */
  period?: string
  /** Desde este día puede haber un valor más nuevo y se avisa en pantalla.
   * Null para las tasas sin fecha de ajuste. */
  reviewBy: string | null
  source: IndicatorSource
}

/** El día en que se leyeron todas las fuentes de este archivo. */
export const INDICATORS_VERIFIED = '2026-12-26'

const YEAR_START = '2026-01-01'
/** BPC, salario mínimo, topes y cuotas se ajustan cada 1 de enero. */
const NEXT_YEAR = '2027-01-01'

const INE_IPC: IndicatorSource = {
  name: 'INE, IPC noviembre 2026',
  url: 'https://www.gub.uy/instituto-nacional-estadistica/comunicacion/publicaciones/indice-precios-del-consumo-ipc-noviembre-2026',
}
const INE_CENSUS: IndicatorSource = {
  name: 'INE, Censo 2023',
  url: 'https://www.gub.uy/instituto-nacional-estadistica/censos2023pvh',
}
const INE_ECH: IndicatorSource = {
  name: 'INE, Mercado laboral, noviembre 2026',
  url: 'https://www5.ine.gub.uy/documents/Demograf%C3%ADayEESS/HTML/ECH/Empleo/2026/Mercado_laboral_IN_SOC_MEL_2026_M_11_v1_0.html',
}
const INE_COMPANIES: IndicatorSource = {
  name: 'INE, Demografía de Empresas, 3.er trimestre 2026',
  url: 'https://www5.ine.gub.uy/documents/Estad%C3%ADsticasecon%C3%B3micas/PDF/Demograf%C3%ADa%20de%20Empresas/Boletin%20de%20Prensa_3T%20_2026.pdf',
}
const BCU_GDP: IndicatorSource = {
  name: 'BCU, Cuentas Nacionales, último informe',
  url: 'https://www.bcu.gub.uy/Estadisticas-e-Indicadores/Paginas/Ultimo-informe-disponible.aspx',
}
const SMN_2027: IndicatorSource = {
  name: 'Presidencia, anuncio del salario mínimo 2027',
  url: 'https://www.gub.uy/presidencia/comunicacion/noticias/gobierno-definio-aumento-7-para-salario-minimo-nacional-2027',
}
const SMN_DECREE: IndicatorSource = {
  name: 'IMPO, Decreto 319/025',
  url: 'https://www.impo.com.uy/bases/decretos/319-2025',
}
const BPS_VALUES: IndicatorSource = {
  name: 'BPS, Valores actuales',
  url: 'https://www.bps.gub.uy/5478/valores-actuales.html',
}
const BPS_RATES: IndicatorSource = {
  name: 'BPS, Tasas',
  url: 'https://www.bps.gub.uy/835/tasas.html',
}
const IVA_LAW: IndicatorSource = {
  name: 'IMPO, Texto Ordenado 2023, Título 10, art. 34',
  url: 'https://www.impo.com.uy/bases/todgi2023/101-2024/34_T10',
}
const IRAE_LAW: IndicatorSource = {
  name: 'IMPO, Texto Ordenado 2023, Título 4',
  url: 'https://www.impo.com.uy/bases/todgi-2023/4-2024',
}
const DGI_IVA_MINIMO: IndicatorSource = {
  name: 'DGI, Cuota de IVA mínimo',
  url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/cuota-iva-minimo-valores-vigentes',
}
const DGI_SMALL: IndicatorSource = {
  name: 'DGI, Pequeños contribuyentes (IVA mínimo)',
  url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/pequenos-contribuyentes-iva-minimo',
}
const DGI_MONOTRIBUTO: IndicatorSource = {
  name: 'DGI, Topes de monotributo',
  url: 'https://www.gub.uy/direccion-general-impositiva/comunicacion/publicaciones/tope-ingresos-activos-anuales-monotributo',
}
export const BPS_MONOTRIBUTO: IndicatorSource = {
  name: 'BPS, Monotributo Ley 19.942',
  url: 'https://www.bps.gub.uy/18051/monotributo-ley-19942.html',
}
export const BCU_RATES: IndicatorSource = {
  name: 'BCU, Cotizaciones',
  url: 'https://www.bcu.gub.uy/Estadisticas-e-Indicadores/Paginas/Cotizaciones.aspx',
}

/** Salario mínimo mensual desde el 1/7/2026 (Decreto 319/025, art. 1). */
const MINIMUM_WAGE = 25_383

/** El IPC de diciembre sale a principios de enero, como el de noviembre salió
 * el 3 de diciembre. */
const ipc = (value: number): Indicator => ({
  value,
  unit: 'percent',
  from: null,
  period: '2026-11',
  reviewBy: '2027-01-03',
  source: INE_IPC,
})

const wage = (value: number): Indicator => ({
  value,
  unit: 'pesos',
  from: '2026-07-01',
  reviewBy: NEXT_YEAR,
  source: SMN_DECREE,
})

const yearly = (
  value: number,
  source: IndicatorSource,
  unit: IndicatorUnit = 'pesos',
): Indicator => ({
  value,
  unit,
  from: YEAR_START,
  reviewBy: NEXT_YEAR,
  source,
})

const rate = (value: number, source: IndicatorSource): Indicator => ({
  value,
  unit: 'percent',
  from: null,
  reviewBy: null,
  source,
})

/** La Encuesta Continua de Hogares sale cada mes, unas tres semanas después. */
const labour = (value: number): Indicator => ({
  value,
  unit: 'percent',
  from: null,
  period: '2026-11',
  reviewBy: '2027-01-20',
  source: INE_ECH,
})

/** Los datos trimestrales del tercer trimestre salieron en diciembre: los del
 * cuarto, en marzo. */
const quarterly = (
  value: number,
  unit: IndicatorUnit,
  source: IndicatorSource,
): Indicator => ({
  value,
  unit,
  from: null,
  period: '2026-T3',
  reviewBy: '2027-03-15',
  source,
})

/** Anunciado y sin decreto a la vista: hay que mirarlo apenas empiece a regir. */
const nextWage = (value: number, from: string): Indicator => ({
  value,
  unit: 'pesos',
  from,
  reviewBy: NEXT_YEAR,
  source: SMN_2027,
})

export const INDICATORS = {
  population: {
    value: 3_499_451,
    unit: 'count',
    from: null,
    period: '2023',
    reviewBy: null,
    source: INE_CENSUS,
  },
  gdpYear: quarterly(1.5, 'percent', BCU_GDP),
  gdpQuarter: quarterly(1.1, 'percent', BCU_GDP),
  labourActivity: labour(64.5),
  labourEmployment: labour(60.1),
  labourUnemployment: labour(6.9),
  labourInformal: labour(21),
  companiesActive: quarterly(210_668, 'count', INE_COMPANIES),
  companiesGrowth: quarterly(3.76, 'percent', INE_COMPANIES),
  companiesBorn: quarterly(10_922, 'count', INE_COMPANIES),
  companiesClosed: quarterly(8_075, 'count', INE_COMPANIES),

  ipcMonth: ipc(0.3),
  ipcYear: ipc(5.14),
  ipc12: ipc(5.04),

  /* Art. 2 del mismo decreto: el jornal es el mensual sobre 25 y la hora, el
     mensual sobre 200. */
  wageMonth: wage(MINIMUM_WAGE),
  wageDay: wage(MINIMUM_WAGE / 25),
  wageHour: wage(MINIMUM_WAGE / 200),
  wageNextJanuary: nextWage(26_300, '2027-01-01'),
  wageNextJuly: nextWage(27_150, '2027-07-01'),
  bpc: yearly(6_864, BPS_VALUES),
  pensionWorker: rate(15, BPS_RATES),
  pensionEmployer: rate(7.5, BPS_RATES),

  ivaBasic: rate(22, IVA_LAW),
  ivaMinimum: rate(10, IVA_LAW),
  irae: rate(25, IRAE_LAW),
  literalE: yearly(5_910, DGI_IVA_MINIMO),
  literalEFirst: yearly(1_478, DGI_IVA_MINIMO),
  literalESecond: yearly(2_955, DGI_IVA_MINIMO),
  literalEInvoice: yearly(3.3, DGI_IVA_MINIMO, 'percent'),
  /* El tope es en UI, a la cotización del 1 de enero: no vence cada año. */
  literalECap: { ...rate(305_000, DGI_SMALL), unit: 'ui' },

  monotributoSolo: yearly(1_175_537, DGI_MONOTRIBUTO),
  monotributoPartners: yearly(1_959_229, DGI_MONOTRIBUTO),
  monotributoAssets: yearly(979_614, DGI_MONOTRIBUTO),
} as const satisfies Record<string, Indicator>

export type IndicatorId = keyof typeof INDICATORS

export type IndicatorSection =
  | 'pais'
  | 'precios'
  | 'sueldos'
  | 'impuestos'
  | 'monotributo'

/** Las tarjetas de indicadores: en qué sección va cada una y qué muestra, en
 * orden. Las fuentes de cada tarjeta salen de `sourcesOf`. */
export const INDICATOR_CARDS = [
  {
    id: 'companies',
    section: 'pais',
    indicators: [
      'companiesActive',
      'companiesGrowth',
      'companiesBorn',
      'companiesClosed',
    ],
  },
  { id: 'gdp', section: 'pais', indicators: ['gdpYear', 'gdpQuarter'] },
  {
    id: 'labour',
    section: 'pais',
    indicators: [
      'labourActivity',
      'labourEmployment',
      'labourUnemployment',
      'labourInformal',
    ],
  },
  { id: 'population', section: 'pais', indicators: ['population'] },
  {
    id: 'inflation',
    section: 'precios',
    indicators: ['ipcMonth', 'ipcYear', 'ipc12'],
  },
  {
    id: 'wage',
    section: 'sueldos',
    indicators: ['wageMonth', 'wageDay', 'wageHour'],
  },
  {
    id: 'wageNext',
    section: 'sueldos',
    indicators: ['wageNextJanuary', 'wageNextJuly'],
  },
  {
    id: 'contributions',
    section: 'sueldos',
    indicators: ['bpc', 'pensionWorker', 'pensionEmployer'],
  },
  { id: 'iva', section: 'impuestos', indicators: ['ivaBasic', 'ivaMinimum'] },
  { id: 'irae', section: 'impuestos', indicators: ['irae'] },
  {
    id: 'literalE',
    section: 'impuestos',
    indicators: [
      'literalE',
      'literalEFirst',
      'literalESecond',
      'literalEInvoice',
      'literalECap',
    ],
  },
  {
    id: 'monotributoCaps',
    section: 'monotributo',
    indicators: ['monotributoSolo', 'monotributoPartners', 'monotributoAssets'],
  },
] as const satisfies readonly {
  id: string
  section: IndicatorSection
  indicators: readonly IndicatorId[]
}[]

export type IndicatorCard = (typeof INDICATOR_CARDS)[number]
export type IndicatorCardId = IndicatorCard['id']

/** Las fuentes de una lista de valores, una vez cada una, con su vigencia. */
export function sourcesOf(ids: readonly IndicatorId[]): Indicator[] {
  const byUrl = new Map<string, Indicator>()
  for (const id of ids) {
    const entry: Indicator = INDICATORS[id]
    if (!byUrl.has(entry.source.url)) byUrl.set(entry.source.url, entry)
  }
  return [...byUrl.values()]
}

export type MonotributoCoverage =
  | 'none'
  | 'alone'
  | 'aloneChildren'
  | 'couple'
  | 'coupleChildren'

/**
 * Aporte mensual total del monotributo (régimen general, ley 19.942): empresa
 * unipersonal sin empleados que empezó desde el 1/1/2021. Tres pagos según la
 * antigüedad: meses 1 a 12, 13 a 24 y 25 en adelante.
 */
export const MONOTRIBUTO_PAYMENTS: {
  from: string
  reviewBy: string
  source: IndicatorSource
  rows: readonly {
    coverage: MonotributoCoverage
    amounts: readonly [number, number, number]
  }[]
} = {
  from: YEAR_START,
  reviewBy: NEXT_YEAR,
  source: {
    name: 'BPS, Monotributo Ley 19.942, valores 2026',
    url: 'https://www.bps.gub.uy/bps/file/18051/9/monotributo-ley-19.942---2026.pdf',
  },
  rows: [
    { coverage: 'none', amounts: [1_071, 1_594, 2_637] },
    { coverage: 'alone', amounts: [4_761, 5_284, 6_327] },
    { coverage: 'aloneChildren', amounts: [5_430, 5_953, 6_996] },
    { coverage: 'couple', amounts: [5_653, 6_176, 7_219] },
    { coverage: 'coupleChildren', amounts: [6_322, 6_845, 7_888] },
  ],
}

/** Lo que falta verificar: se dice, con dónde mirarlo, y sin número. */
export const PENDING_INDICATORS = {
  employerRest: { section: 'sueldos', source: BPS_RATES },
  monotributoPartnerPayments: {
    section: 'monotributo',
    source: BPS_MONOTRIBUTO,
  },
} as const satisfies Record<
  string,
  { section: IndicatorSection; source: IndicatorSource }
>

export type PendingIndicatorId = keyof typeof PENDING_INDICATORS

/** True desde el día en que puede haber un valor más nuevo que el de acá. */
export function needsReview(
  entry: { reviewBy: string | null },
  now: Date = new Date(),
): boolean {
  if (entry.reviewBy === null) return false
  return now.getTime() >= Date.parse(`${entry.reviewBy}T00:00:00-03:00`)
}

/** Los formatos de Intl son caros de armar y siempre los mismos. */
const FORMATS = new Map<string, Intl.NumberFormat>()

const numberFormat = (
  tag: string,
  style: 'decimal' | 'percent',
  min: number,
  max: number,
): Intl.NumberFormat => {
  const key = `${tag}:${style}:${min}:${max}`
  const known = FORMATS.get(key)
  if (known) return known
  const created = new Intl.NumberFormat(tag, {
    style,
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  })
  FORMATS.set(key, created)
  return created
}

/** "$ 25.383", "$ 126,92": centavos solo cuando los hay. El espacio es duro
 * para que el signo no quede solo al final de un renglón. */
export const formatAmount = (value: number, tag: string): string => {
  const digits = Number.isInteger(value) ? 0 : 2
  return `$\u00a0${numberFormat(tag, 'decimal', digits, digits).format(value)}`
}

/** Un indicador con su unidad, en el idioma de `tag` (`es-UY`). */
export function formatIndicator(
  { value, unit }: Pick<Indicator, 'value' | 'unit'>,
  tag: string,
): string {
  if (unit === 'percent')
    return numberFormat(tag, 'percent', 0, 2).format(value / 100)
  if (unit === 'count') return numberFormat(tag, 'decimal', 0, 0).format(value)
  if (unit === 'ui')
    return `${numberFormat(tag, 'decimal', 0, 0).format(value)}\u00a0UI`
  return formatAmount(value, tag)
}

/** Una cotización: hasta cuatro decimales, que el peso argentino los precisa. */
export const formatRate = (value: number, tag: string): string =>
  `$\u00a0${numberFormat(tag, 'decimal', 2, 4).format(value)}`

/** Intl no sabe de trimestres. */
function formatQuarter(quarter: string, year: string, tag: string): string {
  if (tag.startsWith('en')) return `Q${quarter} ${year}`
  if (tag.startsWith('pt')) return `${quarter}º trimestre de ${year}`
  return `${{ 1: '1.er', 2: '2.º', 3: '3.er', 4: '4.º' }[quarter] ?? quarter} trimestre de ${year}`
}

/** "1 de julio de 2026" para AAAA-MM-DD; "noviembre de 2026" para AAAA-MM;
 * "3.er trimestre de 2026" para AAAA-T3; AAAA queda igual. */
export function formatIndicatorDate(date: string, tag: string): string {
  const [year = '', part = ''] = date.split('-')
  if (part === '') return year
  if (part.startsWith('T')) return formatQuarter(part.slice(1), year, tag)
  const month = date.length === 7
  return new Intl.DateTimeFormat(tag, {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    ...(month ? {} : { day: 'numeric' }),
  }).format(new Date(`${month ? `${date}-01` : date}T00:00:00Z`))
}

/** Las monedas que se le piden al BCU, con su código en el servicio. */
export const BCU_CURRENCIES = [
  { code: 2225, id: 'USD' },
  { code: 1111, id: 'EUR' },
  { code: 1000, id: 'BRL' },
  { code: 501, id: 'ARS' },
  { code: 9800, id: 'UI' },
] as const

export type CurrencyId = (typeof BCU_CURRENCIES)[number]['id']

export interface ExchangeRate {
  id: CurrencyId
  /** Pesos uruguayos por unidad. */
  value: number
  /** El día de la cotización, AAAA-MM-DD. */
  date: string
}
