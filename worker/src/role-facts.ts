import { fold, namesRole, type Role } from './roles.ts'
import { monthlyPayOf, type SalarySummary, summarize } from './salary.ts'
import type { Job } from './types.ts'

/**
 * Qué piden las ofertas de un puesto, contado sobre su texto y sin modelos.
 *
 * Los campos estructurados no alcanzan: experiencia y educación llegan casi
 * siempre vacías, y `no_experience` aparece en avisos que piden experiencia.
 * El texto sí lo dice, así que cada dato es una regla sobre palabras. Una regla
 * se equivoca, y por eso todo se informa con el total que hay detrás.
 */

export type Experience = 'required' | 'valued' | 'none' | 'unstated'
export type Education = 'primaria' | 'basico' | 'bachillerato' | 'terciaria'

interface Rule {
  key: string
  label: string
  pattern: RegExp
}

/** Condiciones: se buscan en todo el aviso, también en "te ofrecemos". */
export const CONDITIONS: readonly Rule[] = [
  {
    key: 'salud',
    label: 'Carné de salud',
    pattern: /carnet? (de )?salud/,
  },
  {
    key: 'manipulacion',
    label: 'Carné de manipulación de alimentos',
    pattern: /manipulacion (de )?alimento|carnet? (de )?manipula/,
  },
  {
    key: 'libreta',
    label: 'Libreta de conducir',
    pattern: /(libreta|licencia) (de )?(conduc|chofer|categoria|cat\b|prof)/,
  },
  {
    key: 'disponibilidad',
    label: 'Disponibilidad horaria',
    pattern:
      /(disponibilidad|flexibilidad) (horaria|de horario|total|full|para trabajar(?! (en |los |en los )?(horarios? rotativ|turnos? rotativ|fin(es)? de|sabado|domingo)))|amplia disponibilidad/,
  },
  { key: 'rotativo', label: 'Horarios rotativos', pattern: /rotativ/ },
  {
    key: 'finde',
    label: 'Fines de semana',
    pattern: /fin(es)? de semana|domingo/,
  },
  {
    key: 'noche',
    label: 'Noche',
    pattern:
      /\b(turno|horario|de la|por la) noche|nocturn|madrugada|medianoche|\b(23|00):\d\d|\b1 am\b/,
  },
  {
    key: 'zafral',
    label: 'Zafral o eventual',
    pattern:
      /zafra|eventual\b|\btempora(l|les|da)\b|contrato a termino|suplencia/,
  },
  {
    key: 'pc',
    label: 'PC u Office',
    pattern: /\boffice\b|\bexcel\b|informatic|\bpc\b|computacion/,
  },
]

/** Tareas: no se buscan en los beneficios, donde "descuento en ventas" o
 * "tarjeta de débito" hablan de lo que recibe la persona. */
export const TASKS: readonly Rule[] = [
  {
    key: 'caja',
    label: 'Manejo de caja y cobro',
    pattern: /\bcajas?\b|\bcobr(o|os|ar|anza)\b|manejo de efectivo/,
  },
  {
    key: 'arqueo',
    label: 'Apertura, arqueo o cierre de caja',
    pattern: /arqueo|(apertura|cierre)[^.]{0,25}\bcaja|rendicion de/,
  },
  {
    key: 'cobro-electronico',
    label: 'Medios de pago electrónicos',
    pattern:
      /medios? (electronicos? )?de pago|medios electronicos|tarjetas? de (credito|debito)|\bpos\b/,
  },
  {
    key: 'atencion',
    label: 'Atención al público',
    pattern:
      /\baten(cion|der|diendo)\b[^.]{0,40}(client|public|mostrador|usuari)/,
  },
  {
    key: 'ventas',
    label: 'Ventas y asesoramiento',
    pattern:
      /asesora(r|miento)|\bvender\b|(?<!(salon|puntos?|local|locales|area) de )\bventas?\b/,
  },
  {
    key: 'reposicion',
    label: 'Reposición',
    pattern: /reposicion|reponer|reponiendo|gondola/,
  },
  {
    key: 'orden',
    label: 'Limpieza y orden',
    pattern:
      /limpieza|limpiar|higiene|\borden (y|e|del?|de la|en el)\b|organizacion y orden|ordenar/,
  },
  {
    key: 'stock',
    label: 'Depósito y stock',
    pattern:
      /\bstock\b|inventario|\bdeposito\b(?! bancari)|recepcion (y|de)[^.]{0,20}mercaderia/,
  },
  {
    key: 'carga',
    label: 'Carga, descarga y armado de pedidos',
    pattern:
      /carga y descarga|descargar?\b|picking|(armado|preparacion) de pedidos|estiba/,
  },
  {
    key: 'reparto',
    label: 'Reparto y entregas',
    pattern: /reparto|\bentregas? (de|a)\b|distribucion/,
  },
  {
    key: 'papeles',
    label: 'Facturación y documentación',
    pattern: /facturacion|documentacion|planillas|tareas administrativas/,
  },
  {
    key: 'produccion',
    label: 'Producción y envasado',
    pattern: /envasado|empaque|lineas? de produccion|elaboracion de/,
  },
  {
    key: 'reparacion',
    label: 'Reparación y mantenimiento',
    pattern: /reparacion|reparar|mantenimiento (preventivo|correctivo|edili)/,
  },
]

export interface RoleFacts {
  experience: Experience
  education: Education | null
  conditions: string[]
  tasks: string[]
  pay: number | null
}

type Section = 'asks' | 'valued' | 'tasks' | 'offers' | null

interface Segment {
  text: string
  section: Section
  question: boolean
}

/** Computrabajo pega al final un resumen de su formulario. Sirve solo para lo
 * que el texto no dice: suele pedir menos estudios que el propio aviso. */
const FORM = /-\s*requerimientos\s*-/

const HEADINGS: [Exclude<Section, null>, RegExp][] = [
  ['offers', /ofrec|benefici|brindamos/],
  ['valued', /valora|deseable|suma puntos|preferente/],
  ['tasks', /tarea|responsabilidad|desafio|funcion|actividades/],
  ['asks', /requisit|necesit|excluyente|perfil|indispensable|se requiere/],
]

function headingOf(line: string): Section | undefined {
  const words = line.split(/\s+/).length
  const looksLikeHeading =
    /:\s*$/.test(line) || (/\?\s*$/.test(line) && words <= 12) || words <= 4
  if (!looksLikeHeading) return undefined
  return HEADINGS.find(([, pattern]) => pattern.test(line))?.[0]
}

function segmentsOf(text: string): Segment[] {
  const segments: Segment[] = []
  let section: Section = null

  for (const raw of fold(text).split(/\n|·|•/)) {
    const line = raw.replace(/^[\s\-–*]+/, '').trim()
    if (!line) continue
    const heading = headingOf(line)
    if (heading !== undefined) section = heading

    for (const part of line.split(/(?<=[.;?!])\s+/)) {
      if (!part) continue
      segments.push({ text: part, section, question: /\?\s*$/.test(part) })
    }
  }
  return segments
}

const NOT_NEEDED =
  /sin experiencia|primer(a)? (empleo|experiencia)|\bno (es |se |hace )?(necesari|requier|falta)[^.]{0,30}experiencia|experiencia[^.]{0,20}\bno (es )?(necesari|requerid)/
const VALUED =
  /valora|deseable|preferente|no excluyente|\bsuma\b|\bplus\b|ideal/
/** La experiencia de la empresa o del cliente no es un requisito. */
const NOT_THEIRS =
  /experiencia (de|del) (compra|client|usuari)|(durante su|acorde a (la|su|tu)) experiencia/

function experienceOf(segments: Segment[], form: string): Experience {
  const seen = new Set<Experience>()

  for (const { text, section, question } of segments) {
    if (NOT_NEEDED.test(text)) {
      seen.add('none')
      continue
    }
    if (!text.includes('experiencia') || question) continue
    if (section === 'offers' || NOT_THEIRS.test(text)) continue
    const optional = section === 'valued' || VALUED.test(text)
    seen.add(optional ? 'valued' : 'required')
  }

  if (seen.has('none')) return 'none'
  if (seen.has('required')) return 'required'
  if (/\b[1-9]\d? anos? de experiencia/.test(form)) return 'required'
  if (seen.has('valued')) return 'valued'
  return 'unstated'
}

/** De menor a mayor: un aviso que nombra dos niveles pide el más bajo. */
const LEVELS: [Education, RegExp][] = [
  ['primaria', /\bprimaria\b/],
  ['basico', /ciclo basico|basica secundaria/],
  [
    'bachillerato',
    /bachiller|educacion media|(secundaria|liceo) (completa|completo)/,
  ],
  [
    'terciaria',
    /tecnicatura|terciari|universitari|licenciatura|estudiante (avanzad|de )/,
  ],
]

const levelIn = (text: string): Education | null =>
  LEVELS.find(([, pattern]) => pattern.test(text))?.[0] ?? null

function educationOf(segments: Segment[], form: string): Education | null {
  const asked = segments
    .filter(({ section }) => section !== 'offers' && section !== 'valued')
    .filter(({ text }) => !VALUED.test(text))
    .map(({ text }) => text)
    .join('\n')
  return levelIn(asked) ?? levelIn(form)
}

/** El texto del aviso, sin tildes, separado de ese resumen del final. */
const bodyOf = (job: Job): { body: string; form: string } => {
  const text = fold(
    [job.title, job.requirements ?? '', job.description].join('\n').trim(),
  )
  const at = text.search(FORM)
  return at < 0
    ? { body: text, form: '' }
    : { body: text.slice(0, at), form: text.slice(at) }
}

const keysIn = (rules: readonly Rule[], text: string): string[] =>
  rules.filter(({ pattern }) => pattern.test(text)).map(({ key }) => key)

export function factsOf(job: Job): RoleFacts {
  const { body, form } = bodyOf(job)
  const segments = segmentsOf(body)
  const said = segments.map(({ text }) => text).join('\n')
  const doing = segments
    .filter(({ section }) => section !== 'offers')
    .map(({ text }) => text)
    .join('\n')

  return {
    experience: experienceOf(segments, form),
    education: educationOf(segments, form),
    conditions: keysIn(CONDITIONS, `${said}\n${fold(job.schedule ?? '')}`),
    tasks: keysIn(TASKS, doing),
    pay: monthlyPayOf(job),
  }
}

/** Palabras del título que nombran un puesto y el catálogo no usa: sumarlas a
 * `ROLES` cambiaría cómo cuenta el tablero. */
const ALSO_TITLED: Record<string, RegExp> = { cajero: /\bcajas?\b/ }

export function offersOf(jobs: Job[], role: Role): Job[] {
  const also = ALSO_TITLED[role.slug]
  return jobs.filter(
    ({ title }) => namesRole(title, role) || also?.test(fold(title)),
  )
}

const SAME_TEXT = 0.75

const shingles = (job: Job): Set<string> => {
  const place = new Set(
    fold(`${job.city ?? ''} ${job.department ?? ''}`).split(/[^a-z0-9]+/),
  )
  const { body } = bodyOf({ ...job, title: '' })
  const words = body
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !place.has(word))
  if (words.length < 3) return new Set(words)
  return new Set(
    words.slice(2).map((word, i) => `${words[i]} ${words[i + 1]} ${word}`),
  )
}

const overlap = (a: Set<string>, b: Set<string>): number => {
  let shared = 0
  for (const item of a) if (b.has(item)) shared++
  const total = a.size + b.size - shared
  return total === 0 ? 0 : shared / total
}

/**
 * Junta los avisos que son el mismo texto con otra ciudad. Una agencia publica
 * un molde en trece departamentos, y contarlo trece veces hace pasar lo que
 * pide una empresa por lo que pide el puesto.
 */
export function groupByText(jobs: Job[]): Job[][] {
  const groups: { key: Set<string>; jobs: Job[] }[] = []
  for (const job of jobs) {
    const key = shingles(job)
    const group = groups.find((known) => overlap(known.key, key) >= SAME_TEXT)
    if (group) group.jobs.push(job)
    else groups.push({ key, jobs: [job] })
  }
  return groups.map((group) => group.jobs)
}

export interface Count {
  label: string
  offers: number
  /** Textos distintos donde al menos la mitad de sus avisos lo dice. */
  texts: number
}

export interface RoleReport {
  role: Role
  /** Ofertas cuyo título nombra el puesto. */
  found: number
  /** Las que traen descripción: el total detrás de cada conteo. */
  offers: number
  texts: number
  /** Los textos que más se repiten, para ver quién pesa en el total. */
  repeated: { company: string | null; offers: number }[]
  experience: Count[]
  education: Count[]
  conditions: Count[]
  tasks: Count[]
  pay: { texts: number; summary: SalarySummary | null }
  phrases: { label: string; texts: number }[]
}

const EXPERIENCES: [Experience, string][] = [
  ['required', 'La piden'],
  ['valued', 'Solo la valoran'],
  ['none', 'Dicen que no hace falta'],
  ['unstated', 'No la nombran'],
]

const EDUCATIONS: [Education | null, string][] = [
  ['primaria', 'Primaria'],
  ['basico', 'Ciclo básico'],
  ['bachillerato', 'Bachillerato'],
  ['terciaria', 'Terciaria o en curso'],
  [null, 'No los nombran'],
]

/** Palabras sin peso: una frase no puede empezar ni terminar en una. */
const LIGHT =
  /^(..?|con|del|ella|entre|las|los|mas|otr[ao]s?|para|por|que|segun|sin|sus|una)$/

/** El título de la lista ("¿Cuáles serán tus desafíos?"), no una tarea. "Tareas
 * de limpieza" sí es una tarea, y por eso no alcanza con mirar el largo. */
const TITLE =
  /[:?]\s*$|^((las|tus|sus|principales|del|puesto|cargo|a|realizar|y|tareas|funciones|responsabilidades|actividades|desafios)\b[\s.]*)+$/

/** Lo que se repite en la parte de tareas, tal cual está escrito: muestra las
 * tareas de un puesto que todavía no tienen regla en `TASKS`. */
function phrasesOf(groups: Job[][], limit: number): RoleReport['phrases'] {
  const seen = new Map<string, number>()

  for (const group of groups) {
    const [first] = group
    if (!first) continue
    const phrases = new Set<string>()
    for (const { text, section } of segmentsOf(bodyOf(first).body)) {
      if (section !== 'tasks' || TITLE.test(text)) continue
      const words = text.split(/[^a-z0-9]+/).filter(Boolean)
      for (const size of [2, 3]) {
        for (let i = 0; i + size <= words.length; i++) {
          const slice = words.slice(i, i + size)
          const edges = [slice[0] ?? '', slice[size - 1] ?? '']
          if (!edges.some((word) => LIGHT.test(word))) {
            phrases.add(slice.join(' '))
          }
        }
      }
    }
    for (const phrase of phrases) {
      seen.set(phrase, (seen.get(phrase) ?? 0) + 1)
    }
  }

  return [...seen]
    .map(([label, texts]) => ({ label, texts }))
    .filter(({ texts }) => texts >= 3)
    .sort((a, b) => b.texts - a.texts || a.label.localeCompare(b.label))
    .slice(0, limit)
}

export function reportOf(jobs: Job[], role: Role): RoleReport {
  const found = offersOf(jobs, role)
  const readable = found.filter((job) => job.description.trim().length > 0)
  const groups = groupByText(readable)
  const facts = groups.map((group) => group.map(factsOf))

  const count = (label: string, test: (fact: RoleFacts) => boolean): Count => {
    let offers = 0
    let texts = 0
    for (const group of facts) {
      const hits = group.filter(test).length
      offers += hits
      if (hits > 0 && hits * 2 >= group.length) texts++
    }
    return { label, offers, texts }
  }
  const countRules = (
    field: 'conditions' | 'tasks',
    rules: readonly Rule[],
  ): Count[] => {
    const counts: Count[] = []
    for (const { key, label } of rules) {
      const counted = count(label, (fact) => fact[field].includes(key))
      if (counted.offers > 0) counts.push(counted)
    }
    return counts.sort((a, b) => b.texts - a.texts || b.offers - a.offers)
  }

  /** Un sueldo por texto: la mediana es de lo que se ofrece, no de lo que más
   * se republica. */
  const pays = facts
    .map((group) => group.find(({ pay }) => pay !== null)?.pay ?? null)
    .filter((pay) => pay !== null)

  return {
    role,
    found: found.length,
    offers: readable.length,
    texts: groups.length,
    repeated: groups
      .filter((group) => group.length > 1)
      .sort((a, b) => b.length - a.length)
      .slice(0, 5)
      .map((group) => ({
        company: group[0]?.company ?? null,
        offers: group.length,
      })),
    experience: EXPERIENCES.map(([key, label]) =>
      count(label, ({ experience }) => experience === key),
    ),
    education: EDUCATIONS.map(([key, label]) =>
      count(label, ({ education }) => education === key),
    ),
    conditions: countRules('conditions', CONDITIONS),
    tasks: countRules('tasks', TASKS),
    pay: {
      texts: pays.length,
      summary: summarize(pays),
    },
    phrases: phrasesOf(groups, 15),
  }
}
