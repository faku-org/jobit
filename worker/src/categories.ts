export interface Category {
  slug: string
  label: string
}

/**
 * The rubros the UI filters by. Sources publish finer-grained taxonomies
 * (BuscoJobs has 34 subcanales); each one is folded into a rubro here and the
 * original label is kept on the job as category_raw.
 */
export const CATEGORIES: Category[] = [
  { slug: 'ventas', label: 'Ventas y comercial' },
  { slug: 'atencion-cliente', label: 'Atención al cliente' },
  { slug: 'administracion', label: 'Administración y gestión' },
  { slug: 'oficios', label: 'Oficios y construcción' },
  { slug: 'produccion', label: 'Producción e industria' },
  { slug: 'logistica', label: 'Logística y distribución' },
  { slug: 'contabilidad-finanzas', label: 'Contabilidad y finanzas' },
  { slug: 'tecnologia', label: 'Tecnología' },
  { slug: 'datos-analisis', label: 'Análisis e investigación' },
  { slug: 'salud', label: 'Salud' },
  { slug: 'ingenieria', label: 'Ingeniería' },
  { slug: 'marketing', label: 'Marketing y publicidad' },
  { slug: 'rrhh', label: 'Recursos humanos' },
  { slug: 'educacion', label: 'Educación' },
  { slug: 'diseno', label: 'Diseño y creatividad' },
  { slug: 'otros', label: 'Otros' },
]

const LABEL_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c.label]))

export const categoryLabel = (slug: string): string =>
  LABEL_BY_SLUG.get(slug) ?? 'Otros'

/** BuscoJobs subcanal id to rubro slug. */
const BUSCOJOBS_SUBCANAL: Record<string, string> = {
  '1030': 'ventas',
  '1006': 'ventas',
  '1014': 'ventas',
  '1003': 'marketing',
  '1021': 'marketing',
  '1026': 'atencion-cliente',
  '1008': 'atencion-cliente',
  '1002': 'administracion',
  '1019': 'administracion',
  '1025': 'administracion',
  '1023': 'administracion',
  '1018': 'administracion',
  '1037': 'oficios',
  '1036': 'oficios',
  '1024': 'produccion',
  '1020': 'produccion',
  '1028': 'produccion',
  '1010': 'logistica',
  '1027': 'logistica',
  '1033': 'logistica',
  '1001': 'contabilidad-finanzas',
  '1013': 'contabilidad-finanzas',
  '1017': 'tecnologia',
  '1004': 'datos-analisis',
  '1031': 'datos-analisis',
  '1029': 'datos-analisis',
  '1015': 'salud',
  '1012': 'ingenieria',
  '1016': 'rrhh',
  '1034': 'rrhh',
  '1011': 'educacion',
  '1009': 'diseno',
  '1005': 'diseno',
  '1022': 'otros',
  '33': 'otros',
}

export const buscojobsCategory = (subcanalId: string): string =>
  BUSCOJOBS_SUBCANAL[subcanalId] ?? 'otros'

/**
 * Neither portal publishes a rubro fine enough on its own: Uruguay Concursa
 * sends a task family ("Profesionales" covers doctors, lawyers and engineers
 * alike) and Empleo.com.uy mixes rubros with departments and flags. The title
 * decides first and the taxonomy is the fallback.
 */
const TITLE_RULES: [RegExp, string][] = [
  [/venta|vendedor|comercial|mostrador/i, 'ventas'],
  [/docent|profesor|maestr|educador|ayudante de clase|adscript/i, 'educacion'],
  [
    /m[eé]dic|enfermer|odont|psic[oó]log|nutricion|farmac|fisioterap|partera|salud/i,
    'salud',
  ],
  [/ingenier|arquitect|agr[oó]nom/i, 'ingenieria'],
  [
    /contad|contab|financier|finanzas|tesorer|econom|auditor/i,
    'contabilidad-finanzas',
  ],
  [
    /inform[aá]tic|sistemas|programador|desarrollador|soporte t[eé]cnico|redes|ciberseg|datos/i,
    'tecnologia',
  ],
  [/analista|investigac|estad[ií]stic/i, 'datos-analisis'],
  [/comunicaci|prensa|marketing|publicid/i, 'marketing'],
  [/dise[ñn]|audiovisual|fot[oó]graf/i, 'diseno'],
  [/recursos humanos|rrhh|gesti[oó]n humana/i, 'rrhh'],
  [/chofer|conductor|log[ií]stic|dep[oó]sito|almacen/i, 'logistica'],
  [
    /albañil|electricist|sanitari|carpinter|pintor|herrer|mec[aá]nic|obra|oficial de/i,
    'oficios',
  ],
  [/administrativ|secretari|recepcion|gestor/i, 'administracion'],
  [/atenci[oó]n al p[uú]blico|cajer/i, 'atencion-cliente'],
]

const UC_TASK_FAMILY: Record<string, string> = {
  Docentes: 'educacion',
  Administrativas: 'administracion',
  'Administrativas con supervisión': 'administracion',
  Dirección: 'administracion',
  'Operativas de oficio': 'oficios',
  'Operativa oficio con supervisión': 'oficios',
  'Operativas de servicio': 'otros',
  'Operativa servicio con supervisión': 'otros',
  'Asistente/Auxiliar': 'administracion',
}

/** El rubro que nombra el título, o null si no lo dice. Exportado para que
 * la web elija el contenido de preparación con el mismo criterio. */
export function titleCategory(title: string): string | null {
  const rule = TITLE_RULES.find(([pattern]) => pattern.test(title))
  return rule ? rule[1] : null
}

export function uruguayconcursaCategory(
  taskFamily: string,
  title: string,
): string {
  return titleCategory(title) ?? UC_TASK_FAMILY[taskFamily] ?? 'otros'
}

/**
 * Empleo.com.uy puts rubros, departments and flags in the same taxonomy: a post
 * carries "ventas" next to "montevideo" and "part-time". Only the slugs that
 * name a rubro are mapped here; the coarse ones ("profesionales", "varios",
 * "publicos") leave it to the title, which says more.
 */
const EMPLEO_CATEGORY: Record<string, string> = {
  'administracion-secretariado': 'administracion',
  ventas: 'ventas',
  'atencion-al-cliente': 'atencion-cliente',
  'call-center': 'atencion-cliente',
  finanzas: 'contabilidad-finanzas',
  cobranzas: 'contabilidad-finanzas',
  logistica: 'logistica',
  oficios: 'oficios',
  construccion: 'oficios',
  vigilancia: 'oficios',
  limpieza: 'oficios',
  industria: 'produccion',
  it: 'tecnologia',
  marketing: 'marketing',
  salud: 'salud',
  'educacion-y-deportes': 'educacion',
}

export function empleoCategory(categorySlugs: string[], title: string): string {
  for (const slug of categorySlugs) {
    const rubro = EMPLEO_CATEGORY[slug]
    if (rubro) return rubro
  }
  return titleCategory(title) ?? 'otros'
}
/**
 * Gallito publica el área como texto visible ("Ventas - Comercial"). El
 * título decide primero, igual que en Empleo.com.uy, y el área es el respaldo.
 */
const GALLITO_AREA: [RegExp, string][] = [
  [/ventas/i, 'ventas'],
  [/administraci[oó]n|secretariado/i, 'administracion'],
  [/atenci[oó]n al cliente/i, 'atencion-cliente'],
  [/log[ií]stica|distribuci[oó]n/i, 'logistica'],
  [/producci[oó]n/i, 'produccion'],
  [/tecnolog[ií]as de la informaci[oó]n/i, 'tecnologia'],
  [/contabilidad|finanzas|auditor/i, 'contabilidad-finanzas'],
  [/marketing|publicidad/i, 'marketing'],
  [/recursos humanos/i, 'rrhh'],
  [/salud/i, 'salud'],
  [/educaci[oó]n|recreaci[oó]n|deportes/i, 'educacion'],
  [/arte|dise[ñn]o|comunicaci[oó]n/i, 'diseno'],
  [/servicios|oficios|construcci[oó]n|arquitectura/i, 'oficios'],
  [/hoteler[ií]a|gastronom[ií]a|turismo/i, 'otros'],
  [/teleoperadores|call center/i, 'atencion-cliente'],
  [/agroindustria/i, 'produccion'],
  [/seguridad|vigilancia/i, 'oficios'],
  [/legal/i, 'administracion'],
  [/directivos|ejecutivos/i, 'administracion'],
]
export function gallitoCategory(area: string, title: string): string {
  if (titleCategory(title)) return titleCategory(title) ?? 'otros'
  const rule = GALLITO_AREA.find(([pattern]) => pattern.test(area))
  return rule ? rule[1] : 'otros'
}

/**
 * Randstad expone la categoría de su breadcrumb ("administración y
 * secretariado", "ventas"...). Igual que Gallito, el título decide primero y
 * el área es el respaldo.
 */
const RANDSTAD_AREA: [RegExp, string][] = [
  [/ventas/i, 'ventas'],
  [/administraci[oó]n|secretariado/i, 'administracion'],
  [/atenci[oó]n al cliente|call center/i, 'atencion-cliente'],
  [/log[ií]stica|transporte|distribuci[oó]n/i, 'logistica'],
  [/producci[oó]n|industria|manufactura/i, 'produccion'],
  [/tecnolog[ií]a|inform[aá]tica|\bit\b/i, 'tecnologia'],
  [/contabilidad|finanzas/i, 'contabilidad-finanzas'],
  [/recursos humanos/i, 'rrhh'],
  [/salud/i, 'salud'],
  [/ingenier[ií]a/i, 'ingenieria'],
  [/marketing|comunicaci[oó]n|publicidad/i, 'marketing'],
  [/mantenimiento|construcci[oó]n|oficios|t[eé]cnic/i, 'oficios'],
]
export function randstadCategory(area: string, title: string): string {
  if (titleCategory(title)) return titleCategory(title) ?? 'otros'
  const rule = RANDSTAD_AREA.find(([pattern]) => pattern.test(area))
  return rule ? rule[1] : 'otros'
}
