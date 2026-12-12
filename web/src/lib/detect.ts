import { COURSES, DEGREES, fold } from './catalog.ts'
import type { Profile } from './profile.ts'
import { DEPARTMENT_NAMES, type Resume } from './resume.ts'
import type { Facet } from './types.ts'

/**
 * Qué rubros y departamentos ordenar primero. Nada de esto marca nada: sólo
 * decide el orden en el que se muestran las opciones del onboarding. Las
 * palabras de cada rubro (`CATEGORY_HINTS`) viven acá y `cv.ts` las importa
 * para leer un CV, así un cambio se hace una sola vez.
 */

/** The rubros a CV points at, from the words it uses for the work itself. */
export const CATEGORY_HINTS: [RegExp, string][] = [
  [
    /desarroll\w*\s+(?:de\s+)?(?:software|web|movil|aplicaciones|sistemas)|full ?stack|programaci|javascript|typescript|python\b|\bjava\b|\breact\b|backend|frontend|devops|\bqa\b|base de datos|\bsql\b|soporte tecnico|help ?desk|redes y|ciberseguridad/,
    'tecnologia',
  ],
  [
    /analisis de datos|power ?bi|data science|ciencia de datos|\bestadistica\b|analisis estadistico|investigacion de mercado/,
    'datos-analisis',
  ],
  [
    /contabilidad|contador|auditoria (?:contable|interna|externa|financiera|de gestion)|liquidacion de sueldos|conciliaci|balance (?:general|contable)|impuestos|finanzas/,
    'contabilidad-finanzas',
  ],
  [
    /marketing|publicidad|community manager|redes sociales|\bseo\b|comunicacion institucional/,
    'marketing',
  ],
  [
    /recursos humanos|\brrhh\b|seleccion de personal|reclutamiento|capacitacion de personal/,
    'rrhh',
  ],
  [
    /diseno grafico|diseno ux|ilustracion|photoshop|illustrator|figma|audiovisual|fotografia/,
    'diseno',
  ],
  [
    /ventas|vendedor|comercial|atencion al cliente|cajer|telemarketing|call ?center|mostrador/,
    'ventas',
  ],
  [
    /recepcion|secretari|administrativ|back ?office|asistente de gerencia|archivo/,
    'administracion',
  ],
  [
    /logistic|deposito|\balmacen(?:es|ero|era)?\b|distribucion|reparto|chofer|autoelevador|inventario|picking/,
    'logistica',
  ],
  /** Not a bare "producción": a CV that puts an API "en producción" is talking
   * about deploying software, not about a planta. */
  [
    /planta industrial|manufactura|operari[oa]|linea de produccion|control de calidad|envasado|produccion industrial|produccion en planta/,
    'produccion',
  ],
  [
    /electricista|sanitaria|plomer|soldadura|carpinter|albanil|construccion|obra|refrigeracion|mecanic/,
    'oficios',
  ],
  [
    /enfermer|medic|farmac|odontolog|nutricion|fisioterap|laboratorio clinico|paciente|cuidado de adultos/,
    'salud',
  ],
  [
    /docente|profesor|maestr|educacion inicial|dictado de clases|tallerista/,
    'educacion',
  ],
  [
    /ingenieria (?:civil|industrial|electrica|mecanica|quimica)|calculo estructural|proyecto de obra/,
    'ingenieria',
  ],
  [
    /atencion al publico|servicio al cliente|mesa de ayuda|postventa/,
    'atencion-cliente',
  ],
]

/** Puntos por fuente: un título o un puesto dice más de un rubro que un curso suelto. */
const WEIGHTS = { degree: 3, role: 3, course: 2, skill: 2 } as const

export interface RubroScore {
  /** El `value` de la faceta del tablero (el slug del rubro). */
  slug: string
  score: number
}

/**
 * Los rubros que el perfil sugiere, con puntaje, de más a menos. Usa los títulos,
 * los cursos, las habilidades sumadas a mano y el puesto buscado; cada fuente
 * suma una vez por rubro que nombra. Sin ninguna señal devuelve [].
 */
export function detectRubros(
  profile: Pick<Profile, 'degrees' | 'courses' | 'skills'>,
  resume: Pick<Resume, 'role'>,
): RubroScore[] {
  const sources: [number, string][] = [
    ...profile.degrees.flatMap((id): [number, string][] => {
      const entry = DEGREES.find((degree) => degree.id === id)
      return entry ? [[WEIGHTS.degree, entry.label]] : []
    }),
    ...profile.courses.flatMap((id): [number, string][] => {
      const entry = COURSES.find((course) => course.id === id)
      return entry ? [[WEIGHTS.course, entry.label]] : []
    }),
    ...profile.skills.map((slug): [number, string] => [
      WEIGHTS.skill,
      slug.replace(/[-_]/g, ' '),
    ]),
  ]
  if (resume.role.trim() !== '') sources.push([WEIGHTS.role, resume.role])

  const scores = new Map<string, number>()
  for (const [weight, text] of sources) {
    const folded = fold(text)
    for (const [pattern, slug] of CATEGORY_HINTS) {
      if (pattern.test(folded)) {
        scores.set(slug, (scores.get(slug) ?? 0) + weight)
      }
    }
  }

  /** Empates por el orden de CATEGORY_HINTS, que es estable y se lee. */
  const order = CATEGORY_HINTS.map(([, slug]) => slug)
  return [...scores.entries()]
    .map(([slug, score]) => ({ slug, score }))
    .sort(
      (a, b) =>
        b.score - a.score || order.indexOf(a.slug) - order.indexOf(b.slug),
    )
}

/**
 * Vecinos de cada departamento. Pares de la misma frontera, a mano: sirve para
 * ordenar la zona, no para filtrar nada. Se simetriza abajo.
 */
const BORDERS: [string, string[]][] = [
  ['Artigas', ['Salto', 'Rivera']],
  [
    'Canelones',
    ['Montevideo', 'San José', 'Florida', 'Lavalleja', 'Maldonado'],
  ],
  ['Cerro Largo', ['Rivera', 'Tacuarembó', 'Treinta y Tres']],
  ['Colonia', ['San José', 'Soriano']],
  ['Durazno', ['Soriano', 'Flores', 'Florida', 'Tacuarembó', 'Treinta y Tres']],
  ['Flores', ['Soriano', 'Durazno', 'Florida', 'San José']],
  ['Florida', ['Durazno', 'Flores', 'San José', 'Lavalleja', 'Treinta y Tres']],
  ['Lavalleja', ['Maldonado', 'Rocha', 'Treinta y Tres']],
  ['Maldonado', ['Rocha']],
  ['Montevideo', ['San José']],
  ['Paysandú', ['Río Negro', 'Salto', 'Soriano']],
  ['Río Negro', ['Salto', 'Tacuarembó', 'Durazno', 'Soriano']],
  ['Rivera', ['Tacuarembó']],
  ['Rocha', ['Treinta y Tres']],
  ['Salto', ['Tacuarembó']],
  ['San José', ['Soriano']],
  ['Soriano', ['Durazno']],
  ['Tacuarembó', ['Treinta y Tres']],
]

const NEIGHBOURS = new Map<string, Set<string>>(
  DEPARTMENT_NAMES.map((name) => [name, new Set<string>()]),
)
for (const [name, others] of BORDERS) {
  for (const other of others) {
    NEIGHBOURS.get(name)?.add(other)
    NEIGHBOURS.get(other)?.add(name)
  }
}

/** Los departamentos que tocan a `name`, en el orden de la lista oficial. */
export function neighboursOf(name: string): string[] {
  const near = NEIGHBOURS.get(name)
  if (!near) return []
  return DEPARTMENT_NAMES.filter((other) => near.has(other))
}

type DepartmentSource = Pick<Resume, 'department'> &
  Partial<Pick<Resume, 'city'>>

/**
 * El departamento que se puede sacar de la ciudad o barrio cargado, si un
 * tramo separado por comas coincide con un nombre oficial ("Montevideo",
 * "Las Piedras, Canelones"). Sin coincidencia exacta no se adivina nada: el
 * campo es texto libre y "Salto" como barrio de otro lado no debe ordenar
 * como el departamento Salto.
 */
function departmentFromCity(city: string | undefined): string | null {
  if (!city) return null
  for (const part of city.split(',')) {
    const folded = fold(part.trim())
    if (folded === '') continue
    const found = DEPARTMENT_NAMES.find((name) => fold(name) === folded)
    if (found) return found
  }
  return null
}

/**
 * El departamento de la persona primero y después sus vecinos. Vacío si no
 * cargó ninguno; si el departamento está vacío, una ciudad que nombra un
 * departamento conocido siembra el mismo orden.
 */
export function detectDepartments(resume: DepartmentSource): string[] {
  const declared = resume.department
  const home =
    declared !== '' && NEIGHBOURS.has(declared)
      ? declared
      : departmentFromCity(resume.city)
  if (home === null || !NEIGHBOURS.has(home)) return []
  return [home, ...neighboursOf(home)]
}

/**
 * La clave con la que se compara una faceta de departamento con el nombre
 * oficial. Las facetas del tablero traen texto extra ("Salto, litoral").
 */
export const departmentKey = (value: string): string =>
  fold(value).split(',')[0]?.trim() ?? ''

/**
 * Las facetas de departamento en el orden de `detectDepartments`, y el resto
 * en el orden que ya traían. No saca ninguna.
 */
export function rankDepartments(
  facets: Facet[],
  resume: DepartmentSource,
): Facet[] {
  const ranking = detectDepartments(resume).map((name) => fold(name))
  const position = (facet: Facet): number => {
    const index = ranking.indexOf(departmentKey(facet.value))
    return index === -1 ? Number.POSITIVE_INFINITY : index
  }
  return [...facets].sort((a, b) => position(a) - position(b))
}

/**
 * Separa los rubros detectados (en su orden de puntaje) del resto, que sigue en
 * el orden que traía. Para mostrar "Detectamos experiencia en estas áreas".
 */
export function splitRubros(
  facets: Facet[],
  scores: RubroScore[],
): { detected: Facet[]; rest: Facet[] } {
  const detected: Facet[] = []
  for (const { slug } of scores) {
    const facet = facets.find((entry) => entry.value === slug)
    if (facet) detected.push(facet)
  }
  const taken = new Set(detected.map((facet) => facet.value))
  return {
    detected,
    rest: facets.filter((facet) => !taken.has(facet.value)),
  }
}

/**
 * Las zonas del perfil (el departamento de la persona y sus vecinos) separadas
 * del resto, en el orden de `detectDepartments`. Para el paso "¿Dónde podés
 * trabajar?". Sin departamento, `detected` queda vacío.
 */
export function splitDepartments(
  facets: Facet[],
  resume: DepartmentSource,
): { detected: Facet[]; rest: Facet[] } {
  const ranked = rankDepartments(facets, resume)
  const names = new Set(detectDepartments(resume).map((name) => fold(name)))
  const detected = ranked.filter((facet) =>
    names.has(departmentKey(facet.value)),
  )
  const taken = new Set(detected.map((facet) => facet.value))
  return {
    detected,
    rest: facets.filter((facet) => !taken.has(facet.value)),
  }
}
