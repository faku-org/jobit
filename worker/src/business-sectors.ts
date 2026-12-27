import type { IndicatorSource } from './business-indicators.ts'

/**
 * Las empresas de Uruguay por sector, para `/emprender` y `/emprender/<sector>`.
 *
 * Copiado de las tablas 4.1.1 y 4.1.2 del Anuario Estadístico del INE, hoja
 * "Serie histórica". Un sector es una sección de la CIIU Rev. 4, que es como
 * cuenta el INE: no es un rubro de JobIt. Quedan afuera administración pública,
 * hogares y organismos extraterritoriales, donde nadie abre un negocio. Cómo se
 * actualiza está en `docs/emprendedores.md`.
 */

export interface SectorActivity {
  label: string
  companies: number
  people: number
}

export interface BusinessSector {
  slug: string
  label: string
  description: string
  /** La letra de la sección en la CIIU Rev. 4. */
  section: string
  /** El rubro de JobIt más parecido, para mostrar ofertas. Null si ninguno. */
  rubro: string | null
  /** Empresas activas por año, en el orden de `SECTOR_YEARS`. */
  companies: readonly number[]
  /** Personas ocupadas en el último año. La serie no se muestra: tiene saltos
   * de un año a otro que el INE no explica en la tabla. */
  people: number
  /** Las divisiones de la CIIU, de más a menos empresas. */
  activities: readonly SectorActivity[]
}

export const SECTOR_YEARS = [
  2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025,
] as const

/** El último año de la serie. */
export const SECTOR_YEAR = 2025

/** El día en que se leyeron las dos tablas. */
export const SECTORS_VERIFIED = '2026-12-26'

const YEARBOOK =
  'https://www5.ine.gub.uy/documents/ANUARIOS/Anuario%202026/4%20-%20SECTORES%20EC%C3%93NOMICOS/4.1%20Caracter%C3%ADsticas%20Generales'

export const SECTOR_SOURCES = {
  companies: {
    name: 'INE, Anuario Estadístico 2026, tabla 4.1.1',
    url: `${YEARBOOK}/4.1.1.xls`,
  },
  people: {
    name: 'INE, Anuario Estadístico 2026, tabla 4.1.2',
    url: `${YEARBOOK}/4.1.2.xls`,
  },
} as const satisfies Record<string, IndicatorSource>

/** El total del país en las mismas tablas, con los sectores que no se listan. */
export const SECTOR_TOTAL = {
  companies: [
    175_605, 182_564, 187_136, 191_282, 192_815, 190_200, 211_711, 215_287,
    230_449, 241_235,
  ],
  people: 1_057_029,
} as const

export const SECTORS: readonly BusinessSector[] = [
  {
    slug: 'comercio',
    label: 'Comercio',
    description:
      'Negocios que venden al por mayor o al por menor, y talleres de vehículos.',
    section: 'G',
    rubro: 'ventas',
    companies: [
      60_193, 60_537, 61_726, 62_240, 62_649, 63_981, 68_982, 69_700, 73_940,
      75_884,
    ],
    people: 276_670,
    activities: [
      { label: 'Comercio al por menor', companies: 56_604, people: 179_417 },
      { label: 'Comercio al por mayor', companies: 10_996, people: 72_331 },
      {
        label: 'Venta y reparación de vehículos',
        companies: 8_284,
        people: 24_922,
      },
    ],
  },
  {
    slug: 'transporte',
    label: 'Transporte y logística',
    description: 'Carga, pasajeros, depósitos, correo y mensajería.',
    section: 'H',
    rubro: 'logistica',
    companies: [
      17_038, 21_356, 22_455, 22_902, 21_334, 20_808, 21_876, 21_098, 22_462,
      23_678,
    ],
    people: 90_927,
    activities: [
      { label: 'Transporte terrestre', companies: 17_506, people: 62_089 },
      { label: 'Correo y mensajería', companies: 3_924, people: 6_151 },
      {
        label: 'Depósito y apoyo al transporte',
        companies: 2_121,
        people: 21_022,
      },
      { label: 'Transporte por agua', companies: 78, people: 1_172 },
      { label: 'Transporte aéreo', companies: 49, people: 493 },
    ],
  },
  {
    slug: 'industria',
    label: 'Industria',
    description:
      'Fábricas y talleres: alimentos, ropa, muebles, metal, imprenta y más.',
    section: 'C',
    rubro: 'produccion',
    companies: [
      16_228, 16_435, 16_628, 17_070, 17_268, 17_365, 19_088, 19_380, 20_613,
      21_433,
    ],
    people: 128_306,
    activities: [
      { label: 'Alimentos', companies: 7_636, people: 61_277 },
      {
        label: 'Productos de metal, sin maquinaria',
        companies: 2_065,
        people: 8_167,
      },
      {
        label: 'Reparación e instalación de maquinaria',
        companies: 1_776,
        people: 5_375,
      },
      { label: 'Muebles', companies: 1_551, people: 4_722 },
      { label: 'Imprenta y grabaciones', companies: 1_280, people: 4_339 },
      { label: 'Prendas de vestir', companies: 1_069, people: 3_227 },
      { label: 'Madera y corcho, sin muebles', companies: 987, people: 4_271 },
      { label: 'Productos textiles', companies: 896, people: 2_106 },
      {
        label: 'Vidrio, cemento y otros minerales no metálicos',
        companies: 706,
        people: 3_250,
      },
      { label: 'Otras industrias', companies: 612, people: 1_425 },
      { label: 'Metales comunes', companies: 558, people: 2_409 },
      { label: 'Productos químicos', companies: 453, people: 4_658 },
      { label: 'Cuero y sus productos', companies: 377, people: 1_643 },
      { label: 'Bebidas', companies: 335, people: 3_903 },
      { label: 'Caucho y plástico', companies: 277, people: 3_480 },
      { label: 'Maquinaria', companies: 226, people: 1_210 },
      {
        label: 'Informática, electrónica y óptica',
        companies: 186,
        people: 2_549,
      },
      { label: 'Equipo eléctrico', companies: 107, people: 959 },
      { label: 'Papel', companies: 106, people: 2_203 },
      { label: 'Productos farmacéuticos', companies: 99, people: 4_497 },
      { label: 'Vehículos y remolques', companies: 86, people: 1_965 },
      { label: 'Otro equipo de transporte', companies: 38, people: 305 },
      { label: 'Refinación de petróleo', companies: 6, people: 25 },
      { label: 'Tabaco', companies: 1, people: 341 },
    ],
  },
  {
    slug: 'servicios-personales',
    label: 'Servicios personales',
    description:
      'Peluquerías, lavaderos, reparación de computadoras y artículos del hogar. El INE también cuenta acá a las asociaciones.',
    section: 'S',
    rubro: null,
    companies: [
      13_373, 13_779, 14_016, 14_746, 15_285, 15_407, 16_795, 17_925, 19_465,
      21_365,
    ],
    people: 46_043,
    activities: [
      {
        label: 'Otros servicios personales',
        companies: 15_912,
        people: 25_207,
      },
      {
        label: 'Reparación de computadoras y artículos personales',
        companies: 3_823,
        people: 5_076,
      },
      {
        label: 'Asociaciones y organizaciones',
        companies: 1_630,
        people: 15_760,
      },
    ],
  },
  {
    slug: 'servicios-profesionales',
    label: 'Servicios profesionales',
    description:
      'Estudios jurídicos, contables y de arquitectura, consultoría, publicidad y veterinarias.',
    section: 'M',
    rubro: null,
    companies: [
      12_537, 12_738, 12_825, 13_030, 13_179, 13_497, 14_704, 15_097, 15_838,
      16_234,
    ],
    people: 47_004,
    activities: [
      {
        label: 'Otras actividades profesionales y técnicas',
        companies: 4_824,
        people: 13_384,
      },
      {
        label: 'Oficinas centrales y consultoría de gestión',
        companies: 4_119,
        people: 10_042,
      },
      {
        label: 'Servicios jurídicos y contables',
        companies: 2_712,
        people: 9_380,
      },
      {
        label: 'Publicidad e investigación de mercado',
        companies: 2_278,
        people: 6_016,
      },
      { label: 'Arquitectura e ingeniería', companies: 1_683, people: 3_811 },
      { label: 'Veterinaria', companies: 395, people: 1_493 },
      { label: 'Investigación y desarrollo', companies: 223, people: 2_878 },
    ],
  },
  {
    slug: 'servicios-a-empresas',
    label: 'Servicios a empresas',
    description:
      'Limpieza, seguridad, alquiler de equipos, agencias de viaje y apoyo administrativo.',
    section: 'N',
    rubro: null,
    companies: [
      7_794, 8_225, 8_635, 9_296, 9_711, 9_786, 11_074, 12_103, 13_598, 15_243,
    ],
    people: 89_713,
    activities: [
      {
        label: 'Limpieza, edificios y jardines',
        companies: 8_870,
        people: 33_484,
      },
      {
        label: 'Apoyo administrativo a empresas',
        companies: 2_927,
        people: 12_640,
      },
      { label: 'Seguridad e investigación', companies: 1_349, people: 25_832 },
      {
        label: 'Alquiler de equipos y otros bienes',
        companies: 860,
        people: 2_866,
      },
      { label: 'Agencias de viaje', companies: 832, people: 3_540 },
      { label: 'Agencias de empleo', companies: 405, people: 11_351 },
    ],
  },
  {
    slug: 'tecnologia',
    label: 'Tecnología y comunicación',
    description:
      'Software, servicios informáticos, telecomunicaciones, medios y producción audiovisual.',
    section: 'J',
    rubro: 'tecnologia',
    companies: [
      5_149, 5_381, 5_647, 6_031, 6_407, 7_646, 9_317, 9_975, 10_837, 11_658,
    ],
    people: 37_949,
    activities: [
      {
        label: 'Tecnologías de la información',
        companies: 9_130,
        people: 23_814,
      },
      { label: 'Cine, video y música', companies: 908, people: 1_744 },
      { label: 'Servicios de información', companies: 629, people: 2_751 },
      {
        label: 'Radio, televisión y programación',
        companies: 531,
        people: 3_674,
      },
      { label: 'Telecomunicaciones', companies: 294, people: 5_641 },
      { label: 'Edición y publicaciones', companies: 166, people: 325 },
    ],
  },
  {
    slug: 'construccion',
    label: 'Construcción',
    description:
      'Obras, ingeniería civil y trabajos especializados, como sanitaria, electricidad o pintura.',
    section: 'F',
    rubro: 'oficios',
    companies: [
      8_040, 8_256, 8_574, 8_835, 8_715, 3_644, 9_352, 9_648, 10_570, 11_173,
    ],
    people: 28_511,
    activities: [
      {
        label: 'Trabajos especializados de construcción',
        companies: 7_777,
        people: 16_536,
      },
      { label: 'Construcción de edificios', companies: 3_216, people: 10_278 },
      { label: 'Ingeniería civil', companies: 180, people: 1_697 },
    ],
  },
  {
    slug: 'inmobiliarias',
    label: 'Inmobiliarias',
    description: 'Compra, venta, alquiler y administración de inmuebles.',
    section: 'L',
    rubro: null,
    companies: [
      7_832, 7_923, 7_912, 7_885, 7_922, 7_985, 8_543, 8_396, 8_882, 9_103,
    ],
    people: 25_908,
    activities: [
      { label: 'Actividades inmobiliarias', companies: 9_103, people: 25_908 },
    ],
  },
  {
    slug: 'gastronomia-y-alojamiento',
    label: 'Gastronomía y alojamiento',
    description:
      'Restaurantes, bares, comida para llevar, hoteles y otros alojamientos.',
    section: 'I',
    rubro: null,
    companies: [
      7_565, 7_810, 8_112, 8_388, 8_218, 7_917, 8_758, 8_233, 8_789, 9_022,
    ],
    people: 48_179,
    activities: [
      { label: 'Comidas y bebidas', companies: 7_807, people: 35_995 },
      { label: 'Alojamiento', companies: 1_215, people: 12_184 },
    ],
  },
  {
    slug: 'ensenanza',
    label: 'Enseñanza',
    description: 'Colegios, institutos, academias y clases.',
    section: 'P',
    rubro: 'educacion',
    companies: [
      4_452, 4_629, 4_810, 5_067, 5_232, 5_295, 6_009, 6_333, 7_080, 7_622,
    ],
    people: 62_657,
    activities: [{ label: 'Enseñanza', companies: 7_622, people: 62_657 }],
  },
  {
    slug: 'salud',
    label: 'Salud y cuidados',
    description: 'Consultorios, clínicas, residenciales y servicios sociales.',
    section: 'Q',
    rubro: 'salud',
    companies: [
      6_074, 6_090, 6_127, 6_288, 6_367, 6_385, 6_778, 6_752, 7_052, 7_116,
    ],
    people: 107_071,
    activities: [
      { label: 'Atención de la salud', companies: 5_513, people: 87_040 },
      { label: 'Residencias de cuidado', companies: 1_329, people: 16_780 },
      {
        label: 'Servicios sociales sin alojamiento',
        companies: 274,
        people: 3_251,
      },
    ],
  },
  {
    slug: 'arte-deporte-y-ocio',
    label: 'Arte, deporte y ocio',
    description: 'Espectáculos, gimnasios, clubes, museos y juegos.',
    section: 'R',
    rubro: null,
    companies: [
      3_085, 3_109, 3_418, 3_430, 3_343, 3_195, 3_591, 3_657, 4_029, 4_331,
    ],
    people: 23_076,
    activities: [
      { label: 'Deporte y recreación', companies: 2_098, people: 15_739 },
      { label: 'Arte y espectáculos', companies: 1_832, people: 5_314 },
      { label: 'Juegos y apuestas', companies: 330, people: 1_789 },
      { label: 'Bibliotecas, museos y cultura', companies: 71, people: 234 },
    ],
  },
  {
    slug: 'finanzas-y-seguros',
    label: 'Finanzas y seguros',
    description: 'Servicios financieros, seguros y corredores.',
    section: 'K',
    rubro: 'contabilidad-finanzas',
    companies: [
      2_303, 2_320, 2_322, 2_322, 2_366, 2_382, 2_592, 2_631, 2_805, 2_890,
    ],
    people: 11_455,
    activities: [
      {
        label: 'Servicios auxiliares financieros y de seguros',
        companies: 2_090,
        people: 7_784,
      },
      { label: 'Servicios financieros', companies: 746, people: 3_007 },
      { label: 'Seguros y fondos de pensión', companies: 54, people: 664 },
    ],
  },
  {
    slug: 'agro-y-pesca',
    label: 'Agro y pesca',
    description: 'Agricultura, ganadería, forestación y pesca.',
    section: 'A',
    rubro: null,
    companies: [
      1_712, 1_734, 1_730, 1_671, 2_580, 2_564, 1_723, 1_699, 1_688, 1_656,
    ],
    people: 13_014,
    activities: [
      {
        label: 'Agricultura, ganadería y caza',
        companies: 1_228,
        people: 10_810,
      },
      { label: 'Pesca y acuicultura', companies: 321, people: 1_019 },
      { label: 'Forestación', companies: 107, people: 1_185 },
    ],
  },
  {
    slug: 'agua-y-residuos',
    label: 'Agua y residuos',
    description: 'Agua, saneamiento, recolección de residuos y reciclaje.',
    section: 'E',
    rubro: null,
    companies: [640, 628, 632, 642, 659, 762, 882, 977, 1_022, 1_003],
    people: 6_265,
    activities: [
      { label: 'Residuos y reciclaje', companies: 848, people: 5_800 },
      { label: 'Agua potable', companies: 67, people: 182 },
      {
        label: 'Saneamiento y otros servicios de residuos',
        companies: 60,
        people: 234,
      },
      { label: 'Alcantarillado', companies: 28, people: 49 },
    ],
  },
  {
    slug: 'minas-y-canteras',
    label: 'Minas y canteras',
    description: 'Extracción de piedra, arena y otros minerales.',
    section: 'B',
    rubro: null,
    companies: [266, 271, 275, 275, 278, 306, 333, 329, 357, 357],
    people: 2_304,
    activities: [
      { label: 'Otras minas y canteras', companies: 285, people: 2_020 },
      { label: 'Apoyo a la explotación de minas', companies: 53, people: 226 },
      { label: 'Minerales metalíferos', companies: 17, people: 55 },
      { label: 'Petróleo y gas natural', companies: 2, people: 3 },
    ],
  },
  {
    slug: 'energia',
    label: 'Energía',
    description: 'Electricidad, gas y vapor.',
    section: 'D',
    rubro: null,
    companies: [55, 59, 57, 57, 55, 53, 69, 75, 80, 74],
    people: 486,
    activities: [
      { label: 'Electricidad, gas y vapor', companies: 74, people: 486 },
    ],
  },
]

/** Las empresas del último año de la serie. */
export const companiesNow = (entry: { companies: readonly number[] }): number =>
  entry.companies.at(-1) ?? 0

export const sectorBySlug = (slug: string): BusinessSector | undefined =>
  SECTORS.find((sector) => sector.slug === slug)

/** Con menos empresas, la página no le dice nada a quien busca el sector. */
const MIN_COMPANIES = 2_000

/**
 * Si la página del sector se ofrece a los buscadores: bastantes empresas y algo
 * más que el total, sea el detalle por actividad o las ofertas de un rubro.
 * Depende solo de este archivo, así no entra y sale del índice con las ofertas.
 */
export const isIndexableSector = (sector: BusinessSector): boolean =>
  companiesNow(sector) >= MIN_COMPANIES &&
  (sector.activities.length > 1 || sector.rubro !== null)
