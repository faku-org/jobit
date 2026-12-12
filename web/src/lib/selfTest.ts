/**
 * Test de autoconocimiento laboral: los cinco grandes rasgos de personalidad
 * (Big Five) medidos con el IPIP-50 de Goldberg.
 *
 * Los ítems del IPIP (International Personality Item Pool, ipip.ori.org) son de
 * dominio público: se pueden usar, traducir y adaptar sin permiso. Las tres
 * versiones son traducciones propias: la española, en neutro y sin adjetivos con
 * género para que la frase sirva igual a cualquiera, y las de inglés y portugués
 * desde ella, con los mismos ítems y la misma inversión. Las frases viven en el
 * diccionario (`selftest.item.*`), así cada idioma dice lo mismo del mismo ítem.
 *
 * Todo lo de este módulo corre en el navegador. Las respuestas no tienen
 * ningún camino hacia la API: lo único que sale, si la persona tiene prendida la
 * casilla de estadísticas, es el aviso de "test completado" sin contenido.
 */

import type { MessageKey } from './i18n.ts'

export type TraitKey =
  | 'extroversion'
  | 'amabilidad'
  | 'responsabilidad'
  | 'estabilidad'
  | 'apertura'

/** 1 a 5: qué tanto describe la frase a quien responde. */
export type Answer = 1 | 2 | 3 | 4 | 5

export const ANSWER_SCALE: { value: Answer; key: MessageKey }[] = [
  { value: 1, key: 'selftest.answer.1' },
  { value: 2, key: 'selftest.answer.2' },
  { value: 3, key: 'selftest.answer.3' },
  { value: 4, key: 'selftest.answer.4' },
  { value: 5, key: 'selftest.answer.5' },
]

export interface Item {
  id: string
  trait: TraitKey
  /** La frase, en el diccionario (`selftest.item.<id>`): la misma escala en los
   * tres idiomas, traducida cada frase por su cuenta. */
  key: MessageKey
  /** Las frases invertidas puntúan al revés: estar de acuerdo baja el rasgo. */
  reversed: boolean
}

/**
 * La estabilidad emocional es el polo opuesto del neuroticismo del IPIP-50.
 * Las frases siguen siendo las de Goldberg; lo que cambia es el signo con el que
 * suman, así los cinco rasgos se leen igual: más puntos, más de lo que dice el
 * nombre.
 */
const item = (id: string, trait: TraitKey, reversed = false): Item => ({
  id,
  trait,
  key: `selftest.item.${id}` as MessageKey,
  reversed,
})

/**
 * El orden es el del cuestionario: un ítem de cada rasgo por vez, para que no
 * se sienta como diez preguntas seguidas sobre lo mismo.
 */
export const ITEMS: Item[] = [
  item('e1', 'extroversion'),
  item('n1', 'estabilidad', true),
  item('a1', 'amabilidad', true),
  item('c1', 'responsabilidad'),
  item('o1', 'apertura'),

  item('e2', 'extroversion', true),
  item('n2', 'estabilidad'),
  item('a2', 'amabilidad'),
  item('c2', 'responsabilidad', true),
  item('o2', 'apertura', true),

  item('e3', 'extroversion'),
  item('n3', 'estabilidad', true),
  item('a3', 'amabilidad', true),
  item('c3', 'responsabilidad'),
  item('o3', 'apertura'),

  item('e4', 'extroversion', true),
  item('n4', 'estabilidad'),
  item('a4', 'amabilidad'),
  item('c4', 'responsabilidad', true),
  item('o4', 'apertura', true),

  item('e5', 'extroversion'),
  item('n5', 'estabilidad', true),
  item('a5', 'amabilidad', true),
  item('c5', 'responsabilidad'),
  item('o5', 'apertura'),

  item('e6', 'extroversion', true),
  item('n6', 'estabilidad', true),
  item('a6', 'amabilidad'),
  item('c6', 'responsabilidad', true),
  item('o6', 'apertura', true),

  item('e7', 'extroversion'),
  item('n7', 'estabilidad', true),
  item('a7', 'amabilidad', true),
  item('c7', 'responsabilidad'),
  item('o7', 'apertura'),

  item('e8', 'extroversion', true),
  item('n8', 'estabilidad', true),
  item('a8', 'amabilidad'),
  item('c8', 'responsabilidad', true),
  item('o8', 'apertura'),

  item('e9', 'extroversion'),
  item('n9', 'estabilidad', true),
  item('a9', 'amabilidad'),
  item('c9', 'responsabilidad'),
  item('o9', 'apertura'),

  item('e10', 'extroversion', true),
  item('n10', 'estabilidad', true),
  item('a10', 'amabilidad'),
  item('c10', 'responsabilidad'),
  item('o10', 'apertura'),
]

export const ITEM_COUNT = ITEMS.length

/** Cuántas frases por pantalla. Diez es una parte: cinco partes en total. */
export const PAGE_SIZE = 10
export const PAGE_COUNT = Math.ceil(ITEM_COUNT / PAGE_SIZE)

export const pageItems = (page: number): Item[] =>
  ITEMS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)

export type Answers = Record<string, Answer>

export const TRAITS: {
  key: TraitKey
  label: MessageKey
  /** Los dos extremos de la escala, para que "bajo" no suene a "malo". */
  low: MessageKey
  high: MessageKey
}[] = [
  {
    key: 'extroversion',
    label: 'selftest.trait.extroversion',
    low: 'selftest.trait.extroversion.low',
    high: 'selftest.trait.extroversion.high',
  },
  {
    key: 'amabilidad',
    label: 'selftest.trait.amabilidad',
    low: 'selftest.trait.amabilidad.low',
    high: 'selftest.trait.amabilidad.high',
  },
  {
    key: 'responsabilidad',
    label: 'selftest.trait.responsabilidad',
    low: 'selftest.trait.responsabilidad.low',
    high: 'selftest.trait.responsabilidad.high',
  },
  {
    key: 'estabilidad',
    label: 'selftest.trait.estabilidad',
    low: 'selftest.trait.estabilidad.low',
    high: 'selftest.trait.estabilidad.high',
  },
  {
    key: 'apertura',
    label: 'selftest.trait.apertura',
    low: 'selftest.trait.apertura.low',
    high: 'selftest.trait.apertura.high',
  },
]

const PER_TRAIT = ITEMS.filter((entry) => entry.trait === 'apertura').length
const MIN_SUM = PER_TRAIT
const MAX_SUM = PER_TRAIT * 5

/** El puntaje de un ítem, con la inversión aplicada: 1 y 5 se cruzan. */
export const scoreOf = (entry: Item, answer: Answer): number =>
  entry.reversed ? 6 - answer : answer

export const answeredCount = (answers: Answers): number =>
  ITEMS.filter((entry) => answers[entry.id] !== undefined).length

export const isComplete = (answers: Answers): boolean =>
  answeredCount(answers) === ITEM_COUNT

/** La primera parte con alguna frase sin responder, o la última si no queda. */
export function firstOpenPage(answers: Answers): number {
  const page = Array.from({ length: PAGE_COUNT }, (_, index) => index).find(
    (index) =>
      pageItems(index).some((entry) => answers[entry.id] === undefined),
  )
  return page ?? PAGE_COUNT - 1
}

export type Level = 'low' | 'mid' | 'high'

export interface TraitScore {
  key: TraitKey
  /** 0 a 100: 0 es la suma mínima posible del rasgo, 100 la máxima. */
  percent: number
  level: Level
}

/** Sin baremo: no hay con quién compararse, así que los cortes son de la
 * escala misma (un tercio, un tercio, un tercio) y no de una población. */
export function levelOf(percent: number): Level {
  if (percent < 40) return 'low'
  if (percent > 60) return 'high'
  return 'mid'
}

/** Cómo se lee un puntaje: hacia qué extremo del rasgo se acerca, por clave y
 * con el extremo que le toca. El texto lo pone quien traduce. */
export function levelPhrase(score: TraitScore): {
  key: MessageKey
  trait?: MessageKey
} {
  const trait = TRAITS.find((entry) => entry.key === score.key)
  if (!trait || score.level === 'mid') return { key: 'selftest.phrase.mid' }
  return {
    key: 'selftest.phrase.side',
    trait: score.level === 'high' ? trait.high : trait.low,
  }
}

/** La frase de un puntaje, ya en texto: el extremo se traduce con la misma
 * función que el resto, así el conjunto nunca mezcla idiomas. */
export const phraseText = (
  score: TraitScore,
  t: (key: MessageKey, params?: Record<string, string | number>) => string,
): string => {
  const phrase = levelPhrase(score)
  return t(phrase.key, {
    trait: phrase.trait === undefined ? '' : t(phrase.trait),
  })
}

/**
 * Puntaje de los cinco rasgos. Devuelve `null` si falta alguna respuesta: un
 * resultado a medias sería una lectura inventada.
 */
export function scoreTest(answers: Answers): TraitScore[] | null {
  if (!isComplete(answers)) return null

  return TRAITS.map(({ key }) => {
    const sum = ITEMS.filter((entry) => entry.trait === key).reduce(
      (total, entry) => {
        const answer = answers[entry.id]
        return total + (answer === undefined ? 0 : scoreOf(entry, answer))
      },
      0,
    )
    const percent = Math.round(((sum - MIN_SUM) / (MAX_SUM - MIN_SUM)) * 100)
    return { key, percent, level: levelOf(percent) }
  })
}

/**
 * La lectura de cada rasgo, en lenguaje de todos los días y hablando de cómo
 * trabajar, no de quién es la persona. Ninguno de los tres niveles es mejor que
 * otro: cada uno encaja en cosas distintas.
 */
export const READING: Record<TraitKey, Record<Level, MessageKey>> = {
  extroversion: {
    low: 'selftest.reading.extroversion.low',
    mid: 'selftest.reading.extroversion.mid',
    high: 'selftest.reading.extroversion.high',
  },
  amabilidad: {
    low: 'selftest.reading.amabilidad.low',
    mid: 'selftest.reading.amabilidad.mid',
    high: 'selftest.reading.amabilidad.high',
  },
  responsabilidad: {
    low: 'selftest.reading.responsabilidad.low',
    mid: 'selftest.reading.responsabilidad.mid',
    high: 'selftest.reading.responsabilidad.high',
  },
  estabilidad: {
    low: 'selftest.reading.estabilidad.low',
    mid: 'selftest.reading.estabilidad.mid',
    high: 'selftest.reading.estabilidad.high',
  },
  apertura: {
    low: 'selftest.reading.apertura.low',
    mid: 'selftest.reading.apertura.mid',
    high: 'selftest.reading.apertura.high',
  },
}

/**
 * Cuánto pesa cada rasgo en cada rubro, de 0 a 1. Son orientaciones de sentido
 * común sobre qué rasgos ayudan en el día a día de un trabajo, no una tabla de
 * selección: dicen "suele encajar", nunca "sirve" o "no sirve".
 *
 * Los slugs son los de los rubros del tablero. Un rubro sin entrada acá (como
 * "otros") no se sugiere nunca.
 */
export const RUBRO_WEIGHTS: Record<
  string,
  Partial<Record<TraitKey, number>>
> = {
  ventas: { extroversion: 1, amabilidad: 0.5, estabilidad: 0.5 },
  'atencion-cliente': { amabilidad: 1, estabilidad: 0.7, extroversion: 0.5 },
  administracion: { responsabilidad: 1, amabilidad: 0.3 },
  oficios: { responsabilidad: 0.8, estabilidad: 0.4, amabilidad: 0.2 },
  produccion: { responsabilidad: 1, estabilidad: 0.5 },
  logistica: { responsabilidad: 1, estabilidad: 0.4 },
  'contabilidad-finanzas': {
    responsabilidad: 1,
    estabilidad: 0.3,
    apertura: 0.2,
  },
  tecnologia: { apertura: 1, responsabilidad: 0.5 },
  'datos-analisis': { apertura: 0.7, responsabilidad: 0.7 },
  salud: { amabilidad: 1, estabilidad: 0.6, responsabilidad: 0.5 },
  ingenieria: { responsabilidad: 0.6, apertura: 0.7 },
  marketing: { apertura: 0.7, extroversion: 0.7 },
  rrhh: { amabilidad: 1, extroversion: 0.5, estabilidad: 0.3 },
  educacion: { amabilidad: 0.7, extroversion: 0.5, apertura: 0.5 },
  diseno: { apertura: 1, extroversion: 0.1 },
}

export interface RubroSuggestion {
  slug: string
  /** De 0 a 100, solo para ordenar; no se muestra como número. */
  affinity: number
}

/**
 * Los rubros que más se parecen al perfil: la media de los rasgos del rubro,
 * cada uno medido contra el punto medio de la escala y ponderado por su peso.
 * Solo se sugiere lo que queda por encima del medio.
 */
export function suggestRubros(
  scores: TraitScore[],
  limit = 4,
): RubroSuggestion[] {
  const byKey = new Map(scores.map((score) => [score.key, score.percent]))

  return Object.entries(RUBRO_WEIGHTS)
    .map(([slug, weights]) => {
      let weighted = 0
      let total = 0
      for (const [key, weight] of Object.entries(weights)) {
        const percent = byKey.get(key as TraitKey) ?? 50
        weighted += weight * percent
        total += weight
      }
      return { slug, affinity: total === 0 ? 0 : Math.round(weighted / total) }
    })
    .filter((entry) => entry.affinity > 50)
    .sort(
      (first, second) =>
        second.affinity - first.affinity ||
        first.slug.localeCompare(second.slug),
    )
    .slice(0, limit)
}

/** Los dos rasgos que más se alejan del medio, para abrir la lectura por ahí. */
export function standouts(scores: TraitScore[]): TraitScore[] {
  return [...scores]
    .sort(
      (first, second) =>
        Math.abs(second.percent - 50) - Math.abs(first.percent - 50),
    )
    .slice(0, 2)
}

/* ---------------------------------------------------------------------------
 * Importar un resultado hecho en otro lado
 * ------------------------------------------------------------------------ */

/** Plegado para comparar nombres de rasgo sin importar tildes ni mayúsculas. */
const foldTrait = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

interface TraitAlias {
  key: TraitKey
  /** El neuroticismo es el polo opuesto de la estabilidad de acá: se invierte. */
  inverted?: boolean
  names: string[]
}

/** Nombres con los que otros tests (y éste) nombran los cinco rasgos. */
const TRAIT_ALIASES: TraitAlias[] = [
  {
    key: 'extroversion',
    names: ['extroversion', 'extraversion', 'extroversao'],
  },
  { key: 'amabilidad', names: ['amabilidad', 'amabilidade', 'agreeableness'] },
  {
    key: 'responsabilidad',
    names: ['responsabilidad', 'responsabilidade', 'conscientiousness'],
  },
  {
    key: 'estabilidad',
    names: [
      'estabilidad emocional',
      'emotional stability',
      'estabilidade emocional',
      'estabilidad',
      'estabilidade',
    ],
  },
  {
    key: 'estabilidad',
    inverted: true,
    names: ['neuroticismo', 'neuroticism'],
  },
  {
    key: 'apertura',
    names: [
      'apertura a la experiencia',
      'apertura a lo nuevo',
      'openness to experience',
      'apertura',
      'abertura',
      'openness',
    ],
  },
]

const aliasMap = new Map<string, TraitAlias>()
for (const alias of TRAIT_ALIASES) {
  for (const name of alias.names) aliasMap.set(foldTrait(name), alias)
}

/** Los alias, del más largo al más corto, para que "estabilidad emocional"
 * gane sobre "estabilidad" al buscar en una línea. */
const ALIASES_LONGEST_FIRST = [...aliasMap.entries()].sort(
  (a, b) => b[0].length - a[0].length,
)

interface ImportedRaw {
  key: TraitKey
  inverted: boolean
  raw: number
  /** Traía "%" o "/100": la escala es de porcentaje aunque el número sea chico. */
  percentMarked: boolean
}

const numberFrom = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string') return null
  const match = value.replace(',', '.').match(/-?\d+(?:\.\d+)?/)
  return match ? Number(match[0]) : null
}

const percentMarked = (value: unknown): boolean =>
  typeof value === 'string' && (/%|\/\s*100/.test(value) || value.includes('/'))

const SCORE_FIELDS = [
  'percent',
  'percentage',
  'score',
  'value',
  'puntaje',
  'puntuacion',
  'resultado',
]
const NAME_FIELDS = ['key', 'name', 'trait', 'rasgo', 'nombre']

const scoreFieldOf = (record: Record<string, unknown>): unknown => {
  for (const field of SCORE_FIELDS) {
    if (field in record) return record[field]
  }
  return undefined
}

function collectFromJson(
  data: unknown,
  add: (key: TraitKey, inverted: boolean, raw: number, marked: boolean) => void,
): void {
  if (Array.isArray(data)) {
    for (const entry of data) collectFromJson(entry, add)
    return
  }
  if (typeof data !== 'object' || data === null) return
  const record = data as Record<string, unknown>

  const nameField = NAME_FIELDS.map((field) => record[field]).find(
    (value): value is string => typeof value === 'string',
  )
  const ownScore = scoreFieldOf(record)
  if (nameField !== undefined && ownScore !== undefined) {
    const alias = aliasMap.get(foldTrait(nameField))
    const raw = numberFrom(ownScore)
    if (alias && raw !== null) {
      add(alias.key, alias.inverted === true, raw, percentMarked(ownScore))
    }
    return
  }

  for (const [field, value] of Object.entries(record)) {
    const alias = aliasMap.get(foldTrait(field))
    if (alias) {
      const direct =
        typeof value === 'object' && value !== null && !Array.isArray(value)
          ? scoreFieldOf(value as Record<string, unknown>)
          : value
      const raw = numberFrom(direct)
      if (raw !== null) {
        add(alias.key, alias.inverted === true, raw, percentMarked(direct))
        continue
      }
    }
    if (typeof value === 'object' && value !== null) {
      collectFromJson(value, add)
    }
  }
}

function collectFromText(
  text: string,
  add: (key: TraitKey, inverted: boolean, raw: number, marked: boolean) => void,
): void {
  for (const line of text.split(/\r?\n/)) {
    const folded = foldTrait(line)
    if (folded === '') continue
    for (const [name, alias] of ALIASES_LONGEST_FIRST) {
      const pattern = new RegExp(
        `${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s*:_=\\-—–]{0,4}(-?\\d+(?:[.,]\\d+)?)(\\s*(?:%|/\\s*100))?`,
      )
      const match = folded.match(pattern)
      if (!match) continue
      const raw = numberFrom(match[1])
      if (raw !== null) {
        add(
          alias.key,
          alias.inverted === true,
          raw,
          match[2] !== undefined || percentMarked(match[1]),
        )
      }
      break
    }
  }
}

/**
 * Lee el resultado de otro test, pegado o en un archivo, y lo deja como los
 * puntajes de éste. Acepta JSON (un objeto rasgo→puntaje, o una lista de
 * `{trait/name/key, percent/score/value}`) y líneas de texto "Apertura: 72",
 * "extroversion 72%". Los puntajes vienen de 0 a 100, o de 0 a 1 si ninguno
 * supera 1 ni trae "%". Sin los cinco rasgos devuelve `null`: no hay medio
 * resultado que mostrar como si fuera completo, y quien llama no cambia nada.
 */
export function parseImportedResult(text: string): TraitScore[] | null {
  const rawByKey = new Map<TraitKey, ImportedRaw>()
  const add = (
    key: TraitKey,
    inverted: boolean,
    raw: number,
    marked: boolean,
  ) => {
    rawByKey.set(key, { key, inverted, raw, percentMarked: marked })
  }

  const trimmed = text.trim()
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      collectFromJson(JSON.parse(trimmed), add)
    } catch {
      /* No era JSON: se sigue como texto, que también lo puede leer. */
    }
  }
  if (rawByKey.size === 0) collectFromText(text, add)
  if (rawByKey.size !== TRAITS.length) return null

  const entries = [...rawByKey.values()]
  const percentScale = entries.some(
    (entry) => entry.percentMarked || Math.abs(entry.raw) > 1,
  )
  const scores: TraitScore[] = []
  for (const trait of TRAITS) {
    const entry = rawByKey.get(trait.key)
    if (!entry) return null
    const scaled = percentScale ? entry.raw : entry.raw * 100
    if (scaled < 0 || scaled > 100) return null
    const percent = Math.round(entry.inverted ? 100 - scaled : scaled)
    scores.push({ key: trait.key, percent, level: levelOf(percent) })
  }
  return scores
}

/* ---------------------------------------------------------------------------
 * Guardado en el dispositivo
 * ------------------------------------------------------------------------ */

export const SELF_TEST_KEY = 'jobit.selftest.v1'

export interface StoredTest {
  answers: Answers
  /** Si ya se avisó el "completado" de esta tanda, para no contarlo dos veces. */
  reported: boolean
  /** Resultado importado de otro test (`parseImportedResult`): sin respuestas
   * propias que lo respalden, pero completo y listo para mostrar. */
  scores?: TraitScore[]
}

export const EMPTY_TEST: StoredTest = { answers: {}, reported: false }

const isAnswer = (value: unknown): value is Answer =>
  value === 1 || value === 2 || value === 3 || value === 4 || value === 5

/**
 * Lee lo guardado sin confiar en él: el storage es de la persona y puede
 * traer cualquier cosa, de una versión vieja a un JSON editado a mano. Solo
 * pasan las respuestas a ítems que existen y valores del 1 al 5.
 */
/** Los puntajes importados guardados, validados igual que las respuestas:
 * los cinco rasgos, cada uno de 0 a 100. El nivel se recalcula, no se cree. */
function parseStoredScores(value: unknown): TraitScore[] | undefined {
  if (!Array.isArray(value)) return undefined
  const byKey = new Map<TraitKey, number>()
  for (const entry of value) {
    if (typeof entry !== 'object' || entry === null) return undefined
    const record = entry as Record<string, unknown>
    const key = TRAITS.find((trait) => trait.key === record.key)?.key
    const percent = record.percent
    if (
      key === undefined ||
      typeof percent !== 'number' ||
      !Number.isFinite(percent) ||
      percent < 0 ||
      percent > 100
    ) {
      return undefined
    }
    byKey.set(key, Math.round(percent))
  }
  if (byKey.size !== TRAITS.length) return undefined
  return TRAITS.map((trait) => {
    const percent = byKey.get(trait.key) ?? 0
    return { key: trait.key, percent, level: levelOf(percent) }
  })
}

export function parseStored(raw: string | null): StoredTest {
  if (raw === null) return EMPTY_TEST
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return EMPTY_TEST
    const record = data as Record<string, unknown>
    const source =
      typeof record.answers === 'object' && record.answers !== null
        ? (record.answers as Record<string, unknown>)
        : {}

    const answers: Answers = {}
    for (const entry of ITEMS) {
      const value = source[entry.id]
      if (isAnswer(value)) answers[entry.id] = value
    }
    const scores = parseStoredScores(record.scores)
    return {
      answers,
      reported: record.reported === true,
      ...(scores ? { scores } : {}),
    }
  } catch {
    return EMPTY_TEST
  }
}

export function readTest(): StoredTest {
  try {
    return parseStored(localStorage.getItem(SELF_TEST_KEY))
  } catch {
    /** Un navegador que no deja leer el storage empieza de cero. */
    return EMPTY_TEST
  }
}

export function writeTest(test: StoredTest): void {
  try {
    if (
      answeredCount(test.answers) === 0 &&
      !test.reported &&
      !test.scores?.length
    ) {
      localStorage.removeItem(SELF_TEST_KEY)
      return
    }
    localStorage.setItem(SELF_TEST_KEY, JSON.stringify(test))
  } catch {
    /** Sin storage el test sigue andando; solo no se puede pausar. */
  }
}

export function clearTest(): void {
  try {
    localStorage.removeItem(SELF_TEST_KEY)
  } catch {
    /** Sin storage no hay nada que borrar. */
  }
}
