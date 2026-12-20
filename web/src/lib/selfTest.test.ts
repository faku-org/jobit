import { describe, expect, test } from 'bun:test'
import { CATEGORIES } from '@jobit/worker/categories'
import { LOCALES, translate } from './i18n.ts'
import {
  type Answer,
  type Answers,
  ITEMS,
  ITEM_COUNT,
  MIN_RUBRO_COVERAGE,
  RUBRO_WEIGHTS,
  SECTIONS,
  SECTION_COUNT,
  SECTION_ITEM_COUNT,
  SECTION_PAGE_COUNT,
  SECTION_PAGE_SIZE,
  type SectionId,
  TRAITS,
  type TraitKey,
  allSectionProgress,
  answeredCount,
  clearSection,
  completedSections,
  firstOpenSectionPage,
  isComplete,
  isSectionId,
  levelOf,
  nextSection,
  parseImportedResult,
  parseStored,
  pendingSections,
  resumeSection,
  scoreOf,
  scoreSection,
  scoreSections,
  scoreTest,
  sectionItems,
  sectionOf,
  sectionPageItems,
  sectionProgress,
  standouts,
  suggestRubros,
  writeTest,
} from './selfTest.ts'

/** Todas las respuestas iguales, o decididas por ítem. */
const answersWith = (
  pick: number | ((item: (typeof ITEMS)[number]) => number),
) =>
  Object.fromEntries(
    ITEMS.map((entry) => [
      entry.id,
      (typeof pick === 'number' ? pick : pick(entry)) as Answer,
    ]),
  ) as Answers

/** Responde como alguien que "se parece" al polo alto de los rasgos pedidos. */
const profile = (high: TraitKey[]): Answers =>
  answersWith((entry) => {
    const wantsHigh = high.includes(entry.trait)
    return wantsHigh === entry.reversed ? 1 : 5
  })

const percentOf = (answers: Answers, key: TraitKey): number =>
  scoreTest(answers)?.find((score) => score.key === key)?.percent ?? -1

describe('los ítems', () => {
  test('son 50, diez por rasgo, en cinco secciones de dos pantallas', () => {
    expect(ITEM_COUNT).toBe(50)
    expect(SECTION_COUNT).toBe(5)
    expect(SECTION_ITEM_COUNT).toBe(10)
    expect(SECTION_PAGE_COUNT).toBe(2)
    for (const trait of TRAITS) {
      expect(ITEMS.filter((entry) => entry.trait === trait.key)).toHaveLength(
        10,
      )
    }
    for (const section of SECTIONS) {
      expect(sectionItems(section.id)).toHaveLength(10)
      for (let page = 0; page < SECTION_PAGE_COUNT; page += 1) {
        expect(sectionPageItems(section.id, page)).toHaveLength(
          SECTION_PAGE_SIZE,
        )
      }
    }
  })

  test('los ids no se repiten y las frases tampoco, en ningún idioma', () => {
    expect(new Set(ITEMS.map((entry) => entry.id)).size).toBe(50)
    expect(new Set(ITEMS.map((entry) => entry.key)).size).toBe(50)
    for (const { code } of LOCALES) {
      const phrases = ITEMS.map((entry) => translate(code, entry.key))
      expect({ code, unique: new Set(phrases).size }).toEqual({
        code,
        unique: 50,
      })
      expect({
        code,
        empty: phrases.filter((text) => text.trim() === ''),
      }).toEqual({ code, empty: [] })
    }
  })

  test('cada rasgo mezcla frases directas e invertidas', () => {
    for (const trait of TRAITS) {
      const own = ITEMS.filter((entry) => entry.trait === trait.key)
      const reversed = own.filter((entry) => entry.reversed).length
      expect(reversed).toBeGreaterThan(0)
      expect(reversed).toBeLessThan(own.length)
    }
  })

  test('el IPIP-50 tiene 24 frases invertidas en total', () => {
    /* Extroversión 5, amabilidad 4, responsabilidad 4, apertura 3 y, en la
       estabilidad (neuroticismo invertido), las 8 que apuntan al malestar. */
    const reversedBy = (key: TraitKey) =>
      ITEMS.filter((entry) => entry.trait === key && entry.reversed).length

    expect(reversedBy('extroversion')).toBe(5)
    expect(reversedBy('amabilidad')).toBe(4)
    expect(reversedBy('responsabilidad')).toBe(4)
    expect(reversedBy('apertura')).toBe(3)
    expect(reversedBy('estabilidad')).toBe(8)
  })
})

describe('scoreOf', () => {
  const direct = ITEMS.find((entry) => !entry.reversed)!
  const reversed = ITEMS.find((entry) => entry.reversed)!

  test('una frase directa suma lo que se contestó', () => {
    expect(scoreOf(direct, 1)).toBe(1)
    expect(scoreOf(direct, 5)).toBe(5)
  })

  test('una invertida cruza el 1 con el 5 y deja el 3 donde está', () => {
    expect(scoreOf(reversed, 1)).toBe(5)
    expect(scoreOf(reversed, 2)).toBe(4)
    expect(scoreOf(reversed, 3)).toBe(3)
    expect(scoreOf(reversed, 5)).toBe(1)
  })
})

describe('scoreTest', () => {
  test('con una respuesta sin contestar no hay resultado', () => {
    const answers = answersWith(3)
    delete answers.e1

    expect(isComplete(answers)).toBe(false)
    expect(scoreTest(answers)).toBeNull()
  })

  test('responder todo 3 da el medio exacto en los cinco rasgos', () => {
    const scores = scoreTest(answersWith(3))

    expect(scores).toHaveLength(5)
    for (const score of scores ?? []) {
      expect(score.percent).toBe(50)
      expect(score.level).toBe('mid')
    }
  })

  test('estar de acuerdo con todo NO da el máximo: las invertidas restan', () => {
    const scores = scoreTest(answersWith(5)) ?? []
    const byKey = Object.fromEntries(scores.map((s) => [s.key, s.percent]))

    /* Extroversión: 5 directas en 5 + 5 invertidas en 1 = 30 de 50 -> 50 %. */
    expect(byKey.extroversion).toBe(50)
    /* Estabilidad: 2 directas en 5 + 8 invertidas en 1 = 18 -> 20 %. */
    expect(byKey.estabilidad).toBe(20)
    /* Responsabilidad: 6 directas en 5 + 4 invertidas en 1 = 34 -> 60 %. */
    expect(byKey.responsabilidad).toBe(60)
    /* Amabilidad: 6 directas en 5 + 4 invertidas en 1 = 34 -> 60 %. */
    expect(byKey.amabilidad).toBe(60)
    /* Apertura: 7 directas en 5 + 3 invertidas en 1 = 38 -> 70 %. */
    expect(byKey.apertura).toBe(70)
  })

  test('el polo alto de un rasgo da 100 y el bajo da 0', () => {
    for (const trait of TRAITS) {
      expect(percentOf(profile([trait.key]), trait.key)).toBe(100)
      const others = TRAITS.filter((entry) => entry.key !== trait.key).map(
        (entry) => entry.key,
      )
      expect(percentOf(profile(others), trait.key)).toBe(0)
    }
  })

  test('un rasgo no mueve a los otros', () => {
    const answers = profile(['apertura'])

    expect(percentOf(answers, 'apertura')).toBe(100)
    expect(percentOf(answers, 'extroversion')).toBe(0)
    expect(percentOf(answers, 'estabilidad')).toBe(0)
  })

  test('un ítem a la vez: cambiar una respuesta mueve un décimo de rasgo', () => {
    const base = answersWith(3)
    const before = percentOf(base, 'extroversion')
    const after = percentOf({ ...base, e1: 5 }, 'extroversion')

    /* e1 es directa: pasar de 3 a 5 suma 2 de un rango de 40. */
    expect(after - before).toBe(5)
  })
})

describe('levelOf', () => {
  test('parte la escala en tres, con el medio ancho', () => {
    expect(levelOf(0)).toBe('low')
    expect(levelOf(39)).toBe('low')
    expect(levelOf(40)).toBe('mid')
    expect(levelOf(60)).toBe('mid')
    expect(levelOf(61)).toBe('high')
    expect(levelOf(100)).toBe('high')
  })
})

/** Responde solo las secciones pedidas, con la misma respuesta en todas. */
const onlySections = (ids: SectionId[], value: Answer = 3): Answers =>
  Object.fromEntries(
    ids.flatMap((id) =>
      sectionItems(id).map((entry) => [entry.id, value] as const),
    ),
  ) as Answers

describe('las secciones', () => {
  test('cubren las 50 frases exactamente una vez', () => {
    const covered = SECTIONS.flatMap((section) =>
      sectionItems(section.id).map((entry) => entry.id),
    )

    expect(covered).toHaveLength(ITEM_COUNT)
    expect(new Set(covered)).toEqual(new Set(ITEMS.map((entry) => entry.id)))
  })

  test('una sección es un rasgo entero, y cada rasgo tiene la suya', () => {
    expect(new Set(SECTIONS.map((section) => section.trait)).size).toBe(5)
    expect(SECTIONS.map((section) => section.trait)).toEqual(
      TRAITS.map((trait) => trait.key),
    )
    for (const section of SECTIONS) {
      for (const entry of sectionItems(section.id)) {
        expect(entry.trait).toBe(section.trait)
      }
    }
  })

  test('los ids son únicos y se reconocen', () => {
    expect(new Set(SECTIONS.map((section) => section.id)).size).toBe(5)
    expect(isSectionId('gente')).toBe(true)
    expect(isSectionId('otra')).toBe(false)
    expect(sectionOf('equipo').trait).toBe('amabilidad')
  })

  test('las dos pantallas de una sección parten sus diez frases sin repetir', () => {
    for (const section of SECTIONS) {
      const ids = Array.from({ length: SECTION_PAGE_COUNT }, (_, page) =>
        sectionPageItems(section.id, page).map((entry) => entry.id),
      ).flat()

      expect(ids).toEqual(sectionItems(section.id).map((entry) => entry.id))
    }
  })

  test('tienen nombre y descripción en los tres idiomas', () => {
    for (const { code } of LOCALES) {
      for (const section of SECTIONS) {
        expect(translate(code, section.title).trim()).not.toBe('')
        expect(translate(code, section.hint).trim()).not.toBe('')
      }
    }
  })
})

describe('avance por sección', () => {
  test('sin nada contestado, todas sin empezar', () => {
    expect(answeredCount({})).toBe(0)
    expect(allSectionProgress({}).map((entry) => entry.state)).toEqual([
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ])
    expect(completedSections({})).toEqual([])
    expect(pendingSections({})).toEqual(SECTIONS.map((section) => section.id))
  })

  test('una sección a medias está en curso y una entera, completa', () => {
    const answers = {
      ...onlySections(['gente']),
      ...Object.fromEntries(
        sectionItems('equipo')
          .slice(0, 4)
          .map((entry) => [entry.id, 2 as Answer]),
      ),
    } as Answers

    expect(sectionProgress(answers, 'gente')).toEqual({
      id: 'gente',
      answered: 10,
      total: 10,
      state: 'complete',
    })
    expect(sectionProgress(answers, 'equipo')).toMatchObject({
      answered: 4,
      state: 'partial',
    })
    expect(sectionProgress(answers, 'ideas').state).toBe('empty')
    expect(completedSections(answers)).toEqual(['gente'])
    expect(pendingSections(answers)).toEqual([
      'equipo',
      'orden',
      'presion',
      'ideas',
    ])
  })

  test('las secciones se avanzan en cualquier orden', () => {
    const answers = onlySections(['ideas', 'orden'])

    expect(completedSections(answers)).toEqual(['orden', 'ideas'])
    expect(isComplete(answers)).toBe(false)
  })

  test('ubica la pantalla de la primera frase sin responder', () => {
    expect(firstOpenSectionPage({}, 'gente')).toBe(0)

    const firstFive = Object.fromEntries(
      sectionPageItems('gente', 0).map((entry) => [entry.id, 3 as Answer]),
    ) as Answers
    expect(firstOpenSectionPage(firstFive, 'gente')).toBe(1)
    expect(firstOpenSectionPage(onlySections(['gente']), 'gente')).toBe(
      SECTION_PAGE_COUNT - 1,
    )
  })

  test('"seguir" va a la que quedó a medias y si no a la primera sin empezar', () => {
    expect(resumeSection({})).toBe('gente')
    expect(resumeSection(onlySections(['gente']))).toBe('equipo')

    const half = {
      ...onlySections(['gente', 'equipo']),
      ...Object.fromEntries(
        sectionItems('presion')
          .slice(0, 3)
          .map((entry) => [entry.id, 4 as Answer]),
      ),
    } as Answers
    expect(resumeSection(half)).toBe('presion')
    expect(resumeSection(answersWith(3))).toBeNull()
  })

  test('la siguiente sección salta las completas y da la vuelta', () => {
    const answers = onlySections(['equipo', 'orden'])

    expect(nextSection(answers, 'gente')).toBe('presion')
    expect(nextSection(answers, 'presion')).toBe('ideas')
    expect(nextSection(answers, 'ideas')).toBe('gente')
    expect(nextSection(answersWith(3), 'gente')).toBeNull()
  })

  test('rehacer una sección borra solo sus respuestas', () => {
    const answers = answersWith(3)
    const after = clearSection(answers, 'orden')

    expect(answeredCount(after)).toBe(ITEM_COUNT - SECTION_ITEM_COUNT)
    expect(sectionProgress(after, 'orden').state).toBe('empty')
    expect(sectionProgress(after, 'gente').state).toBe('complete')
    /* No toca el original: el estado de la pantalla es inmutable. */
    expect(isComplete(answers)).toBe(true)
  })
})

describe('puntaje parcial', () => {
  test('una sección incompleta no tiene puntaje', () => {
    const answers = onlySections(['gente'])
    delete (answers as Record<string, Answer>).e10

    expect(scoreSection(answers, 'gente')).toBeNull()
    expect(scoreSections(answers)).toEqual([])
  })

  test('una sección completa puntúa su rasgo, igual que en el test entero', () => {
    const full = scoreTest(profile(['apertura'])) ?? []
    const only = onlySections(['ideas'])
    for (const entry of sectionItems('ideas')) {
      only[entry.id] = profile(['apertura'])[entry.id] as Answer
    }

    expect(scoreSection(only, 'ideas')).toEqual(
      full.find((score) => score.key === 'apertura') ?? null,
    )
    expect(scoreSection(only, 'ideas')?.percent).toBe(100)
  })

  test('devuelve solo los rasgos medidos, en el orden de TRAITS', () => {
    const scores = scoreSections(onlySections(['ideas', 'equipo', 'gente']))

    expect(scores.map((score) => score.key)).toEqual([
      'extroversion',
      'amabilidad',
      'apertura',
    ])
    /* Todo en 3 es el medio exacto: nada de rasgos sin responder en 0 o 50. */
    for (const score of scores) expect(score.percent).toBe(50)
  })

  test('el resultado completo sigue exigiendo las cinco secciones', () => {
    expect(
      scoreTest(onlySections(['gente', 'equipo', 'orden', 'presion'])),
    ).toBeNull()
    expect(scoreTest(answersWith(3))).toHaveLength(5)
    expect(scoreSections(answersWith(3))).toEqual(
      scoreTest(answersWith(3)) ?? [],
    )
  })

  test('contestar una sección no mueve el puntaje de las otras', () => {
    const before = scoreSections(onlySections(['gente', 'orden']))
    const after = scoreSections({
      ...onlySections(['gente', 'orden']),
      ...onlySections(['ideas'], 5),
    })

    expect(after.filter((score) => score.key !== 'apertura')).toEqual(before)
  })
})

describe('rubros con un resultado parcial', () => {
  const slugsOf = (scores: ReturnType<typeof scoreSections>) =>
    suggestRubros(scores).map((entry) => entry.slug)

  test('con los cinco rasgos da lo mismo que antes', () => {
    const scores = scoreTest(profile(['apertura'])) ?? []

    expect(slugsOf(scores)).toContain('tecnologia')
    expect(slugsOf(scoreSections(profile(['apertura'])))).toEqual(
      slugsOf(scores),
    )
  })

  test('no se sugiere un rubro cuyos rasgos casi no se midieron', () => {
    /* Solo apertura, al máximo: tecnología pesa apertura 1 y responsabilidad
       0.5, así que el 67 % de su peso está medido. Ventas no tiene ni un
       rasgo medido. */
    const scores = scoreSections({
      ...onlySections(['ideas'], 3),
      ...Object.fromEntries(
        sectionItems('ideas').map((entry) => [
          entry.id,
          (entry.reversed ? 1 : 5) as Answer,
        ]),
      ),
    })
    const slugs = slugsOf(scores)

    expect(scores).toHaveLength(1)
    expect(slugs).toContain('tecnologia')
    expect(slugs).toContain('diseno')
    expect(slugs).not.toContain('ventas')
    expect(slugs).not.toContain('administracion')
  })

  test('un rasgo medido que pesa poco en el rubro no alcanza para sugerirlo', () => {
    /* Contabilidad: responsabilidad 1, estabilidad 0.3, apertura 0.2. Con solo
       apertura medida cubre el 13 %, por debajo del mínimo. */
    expect(0.2 / 1.5).toBeLessThan(MIN_RUBRO_COVERAGE)
    const scores = scoreSections(
      Object.fromEntries(
        sectionItems('ideas').map((entry) => [
          entry.id,
          (entry.reversed ? 1 : 5) as Answer,
        ]),
      ) as Answers,
    )

    expect(slugsOf(scores)).not.toContain('contabilidad-finanzas')
  })

  test('sin ningún rasgo medido no hay sugerencias', () => {
    expect(suggestRubros([])).toEqual([])
  })
})

describe('guardado en el dispositivo', () => {
  const store = new Map<string, string>()
  /* Se guarda el descriptor entero (puede no existir, o ser asignable): al
     restaurar vuelve exactamente igual y los otros archivos de test, que
     asignan `globalThis.localStorage`, no se rompen. */
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const install = (impl: Partial<Storage>) => {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      writable: true,
      value: impl,
    })
  }
  const restore = () => {
    if (original) Object.defineProperty(globalThis, 'localStorage', original)
    else delete (globalThis as { localStorage?: unknown }).localStorage
    store.clear()
  }

  test('un avance a medias vuelve igual al retomarlo', () => {
    install({
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    })
    try {
      const answers = { ...onlySections(['gente', 'orden']), a1: 2 as Answer }
      expect(writeTest({ answers, reported: false })).toBe(true)

      const back = parseStored(store.get('jobit.selftest.v1') ?? null)
      expect(back.answers).toEqual(answers)
      expect(completedSections(back.answers)).toEqual(['gente', 'orden'])
      expect(sectionProgress(back.answers, 'equipo').answered).toBe(1)
      expect(resumeSection(back.answers)).toBe('equipo')
    } finally {
      restore()
    }
  })

  test('sin nada contestado se borra lo guardado', () => {
    install({
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => void store.set(key, value),
      removeItem: (key) => void store.delete(key),
    })
    try {
      writeTest({ answers: onlySections(['gente']), reported: false })
      expect(store.size).toBe(1)
      writeTest({ answers: {}, reported: false })
      expect(store.size).toBe(0)
    } finally {
      restore()
    }
  })

  test('un navegador que no deja guardar lo avisa', () => {
    install({
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    })
    try {
      expect(
        writeTest({ answers: onlySections(['gente']), reported: false }),
      ).toBe(false)
    } finally {
      restore()
    }
  })

  test('las respuestas guardadas por el test viejo siguen valiendo por sección', () => {
    /* Quien dejó el test a medias antes de las secciones tiene diez frases de
       las primeras dos "partes": dos de cada rasgo, ninguna sección completa. */
    const legacy = Object.fromEntries(
      ITEMS.slice(0, 10).map((entry) => [entry.id, 3 as Answer]),
    )
    const back = parseStored(
      JSON.stringify({ answers: legacy, reported: false }),
    )

    expect(answeredCount(back.answers)).toBe(10)
    expect(completedSections(back.answers)).toEqual([])
    for (const section of SECTIONS) {
      expect(sectionProgress(back.answers, section.id).answered).toBe(2)
    }
  })
})

describe('suggestRubros', () => {
  const slugsOf = (answers: Answers): string[] =>
    suggestRubros(scoreTest(answers) ?? []).map((entry) => entry.slug)

  test('todos los rubros del mapa existen en el tablero', () => {
    const known = new Set(CATEGORIES.map((category) => category.slug))

    for (const slug of Object.keys(RUBRO_WEIGHTS)) {
      expect(known.has(slug)).toBe(true)
    }
  })

  test('el medio exacto no sugiere nada: no hay un perfil que leer', () => {
    expect(slugsOf(answersWith(3))).toEqual([])
  })

  test('mucha apertura empuja tecnología y diseño', () => {
    const slugs = slugsOf(profile(['apertura']))

    expect(slugs).toContain('diseno')
    expect(slugs).toContain('tecnologia')
  })

  test('mucha amabilidad empuja salud, atención al cliente y RR. HH.', () => {
    const slugs = slugsOf(profile(['amabilidad', 'estabilidad']))

    expect(slugs).toContain('salud')
    expect(slugs).toContain('atencion-cliente')
    expect(slugs).toContain('rrhh')
  })

  test('mucha responsabilidad empuja administración y contabilidad', () => {
    const slugs = slugsOf(profile(['responsabilidad']))

    expect(slugs).toContain('administracion')
    expect(slugs).toContain('contabilidad-finanzas')
  })

  test('devuelve como mucho el límite, de mayor a menor afinidad', () => {
    const all = suggestRubros(
      scoreTest(profile(TRAITS.map((trait) => trait.key))) ?? [],
      3,
    )

    expect(all).toHaveLength(3)
    for (let index = 1; index < all.length; index += 1) {
      expect(all[index - 1]!.affinity).toBeGreaterThanOrEqual(
        all[index]!.affinity,
      )
    }
  })
})

describe('standouts', () => {
  test('elige los dos rasgos más lejos del medio', () => {
    const scores = scoreTest(profile(['apertura', 'responsabilidad'])) ?? []
    const keys = standouts(scores).map((score) => score.key)

    expect(keys).toHaveLength(2)
    /* Los cinco quedan a 0 o a 100: los dos primeros por orden estable. */
    for (const score of standouts(scores)) {
      expect(Math.abs(score.percent - 50)).toBe(50)
    }
  })
})

describe('parseStored', () => {
  test('sin nada guardado, vacío', () => {
    expect(parseStored(null)).toEqual({ answers: {}, reported: false })
  })

  test('un JSON roto o de otro tipo no rompe: vacío', () => {
    expect(parseStored('{no es json')).toEqual({ answers: {}, reported: false })
    expect(parseStored('42')).toEqual({ answers: {}, reported: false })
    expect(parseStored('null')).toEqual({ answers: {}, reported: false })
  })

  test('descarta ítems que no existen y valores fuera del 1 al 5', () => {
    const stored = parseStored(
      JSON.stringify({
        answers: { e1: 4, n1: 9, a1: 'cinco', zz: 3, c1: 0, o1: 2.5, e2: 1 },
        reported: true,
      }),
    )

    expect(stored.answers).toEqual({ e1: 4, e2: 1 })
    expect(stored.reported).toBe(true)
  })

  test('lo que se guarda vuelve igual', () => {
    const answers = answersWith(4)
    const back = parseStored(JSON.stringify({ answers, reported: false }))

    expect(back.answers).toEqual(answers)
  })

  test('los puntajes importados guardados vuelven validados', () => {
    const scores = parseImportedResult(
      'Extroversión: 70\nAmabilidad: 60\nResponsabilidad: 80\nEstabilidad: 50\nApertura: 90',
    )
    const back = parseStored(
      JSON.stringify({ answers: {}, reported: true, scores }),
    )

    expect(back.scores).toEqual(scores ?? undefined)
    expect(
      parseStored(
        JSON.stringify({
          answers: {},
          reported: true,
          scores: [{ key: 'apertura', percent: 999 }],
        }),
      ).scores,
    ).toBeUndefined()
  })
})

describe('parseImportedResult', () => {
  const byKey = (text: string) =>
    Object.fromEntries(
      (parseImportedResult(text) ?? []).map((score) => [
        score.key,
        score.percent,
      ]),
    )

  test('lee líneas "Rasgo: NN" y "NN%" en español e inglés', () => {
    expect(
      byKey(
        'Extroversión: 70\nAmabilidad: 60%\nResponsabilidad: 80\nEstabilidad emocional: 50\nApertura a lo nuevo: 90%',
      ),
    ).toEqual({
      extroversion: 70,
      amabilidad: 60,
      responsabilidad: 80,
      estabilidad: 50,
      apertura: 90,
    })
    expect(
      byKey(
        'extraversion 70\nagreeableness: 60\nconscientiousness: 80\nemotional stability: 50\nopenness: 90',
      ),
    ).toEqual({
      extroversion: 70,
      amabilidad: 60,
      responsabilidad: 80,
      estabilidad: 50,
      apertura: 90,
    })
  })

  test('el neuroticismo se invierte: es el polo opuesto de la estabilidad', () => {
    expect(
      byKey(
        'Extraversion: 70\nAgreeableness: 60\nConscientiousness: 80\nNeuroticism: 30\nOpenness: 90',
      ).estabilidad,
    ).toBe(70)
  })

  test('lee JSON: objeto rasgo→puntaje y lista de rasgos', () => {
    expect(
      byKey(
        JSON.stringify({
          extroversion: 70,
          amabilidad: { percent: 60 },
          responsabilidad: 80,
          estabilidad: '50%',
          openness: '90/100',
        }),
      ),
    ).toEqual({
      extroversion: 70,
      amabilidad: 60,
      responsabilidad: 80,
      estabilidad: 50,
      apertura: 90,
    })
    expect(
      byKey(
        JSON.stringify({
          traits: [
            { name: 'Extroversión', score: 70 },
            { trait: 'Amabilidad', value: 60 },
            { key: 'responsabilidad', percent: 80 },
            { nombre: 'Estabilidad', puntaje: 50 },
            { name: 'Apertura', resultado: 90 },
          ],
        }),
      ).apertura,
    ).toBe(90)
  })

  test('puntajes de 0 a 1 se leen como fracción', () => {
    expect(
      byKey(
        'Apertura: 0.9\nExtroversión: 0.7\nAmabilidad: 0.6\nResponsabilidad: 0.8\nEstabilidad: 0.5',
      ),
    ).toEqual({
      extroversion: 70,
      amabilidad: 60,
      responsabilidad: 80,
      estabilidad: 50,
      apertura: 90,
    })
  })

  test('sin los cinco rasgos, o con valores imposibles, no hay resultado', () => {
    expect(parseImportedResult('Apertura: 90\nExtroversión: 70')).toBeNull()
    expect(parseImportedResult('no dice nada de esto')).toBeNull()
    expect(parseImportedResult('')).toBeNull()
    expect(
      parseImportedResult(
        'Apertura: 190\nExtroversión: 70\nAmabilidad: 60\nResponsabilidad: 80\nEstabilidad: 50',
      ),
    ).toBeNull()
    expect(parseImportedResult('{esto no es json')).toBeNull()
  })

  test('lo importado alimenta las mismas sugerencias de rubros', () => {
    const scores =
      parseImportedResult(
        'Apertura: 95\nExtroversión: 40\nAmabilidad: 45\nResponsabilidad: 85\nEstabilidad: 55',
      ) ?? []
    const slugs = suggestRubros(scores).map((entry) => entry.slug)

    expect(scores).toHaveLength(5)
    expect(slugs).toContain('tecnologia')
  })
})
