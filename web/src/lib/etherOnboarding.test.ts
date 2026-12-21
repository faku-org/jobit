import { describe, expect, test } from 'bun:test'
import {
  type EtherContext,
  type EtherPhase,
  etherContext,
  etherCue,
  etherWordReaction,
  isStepAnswered,
} from './etherOnboarding.ts'
import { LOCALES, type Locale, translate } from './i18n.ts'
import { type MessageKey, es } from './locales/es.ts'
import { EMPTY_PROFILE } from './profile.ts'
import { EMPTY_RESUME } from './resume.ts'
import { EMPTY_PREFERENCES } from './types.ts'

const t = (key: MessageKey, params?: Record<string, string | number>) =>
  translate('es', key, params)

const base: EtherContext = etherContext({
  phase: 'steps',
  step: 'studies',
  index: 0,
  total: 10,
  zdr: false,
  cvMissed: false,
  cvAnswered: 0,
  skippedPrevious: false,
  profile: EMPTY_PROFILE,
  preferences: EMPTY_PREFERENCES,
  resume: EMPTY_RESUME,
  test: { done: 0, total: 5 },
  summaryLines: 0,
})

const at = (patch: Partial<EtherContext>): EtherContext => ({
  ...base,
  ...patch,
})

const cue = (patch: Partial<EtherContext>) => etherCue(at(patch), t)

describe('Ether: qué dice en cada pantalla', () => {
  test('saluda en la bienvenida, y acompaña si ya prendió el modo privado', () => {
    expect(cue({ phase: 'welcome', step: null })).toMatchObject({
      mood: 'greet',
      key: 'onboarding.ether.welcome.hello',
    })
    expect(cue({ phase: 'welcome', step: null, zdr: true })).toMatchObject({
      mood: 'support',
      key: 'onboarding.ether.welcome.zdr',
    })
  })

  test('señala la tarjeta del alta y despide al final', () => {
    expect(cue({ phase: 'setup', step: null })).toMatchObject({
      mood: 'point',
      key: 'onboarding.ether.setup.ask',
    })
    expect(cue({ phase: 'done', step: null, summaryLines: 3 })).toMatchObject({
      mood: 'celebrate',
      key: 'onboarding.ether.done.answered',
    })
    expect(cue({ phase: 'done', step: null })).toMatchObject({
      key: 'onboarding.ether.done.empty',
    })
  })

  test('cada paso se explica antes de que se conteste', () => {
    const asks: [string, MessageKey][] = [
      ['studies', 'onboarding.ether.studies.ask'],
      ['skills', 'onboarding.ether.skills.ask'],
      ['perfil', 'onboarding.ether.perfil.ask'],
      ['areas', 'onboarding.ether.areas.ask'],
      ['order', 'onboarding.ether.order.ask'],
      ['where', 'onboarding.ether.where.ask'],
      ['pay', 'onboarding.ether.pay.ask'],
      ['shape', 'onboarding.ether.shape.ask'],
      ['test', 'onboarding.ether.test.ask'],
      ['devices', 'onboarding.ether.devices.ask'],
      ['summary', 'onboarding.ether.summary.empty'],
    ]
    for (const [step, key] of asks) {
      // El primer paso recibe lo del CV: se prueba con un índice posterior.
      expect(cue({ step, index: 2 }).key).toBe(key)
    }
  })
})

describe('Ether: reacciona a lo contestado', () => {
  test('estudios: dice el nivel con las palabras de la persona', () => {
    const reply = cue({ step: 'studies', education: 'secondary' })
    expect(reply.key).toBe('onboarding.ether.studies.level')
    expect(reply.text).toContain('bachillerato')
  })

  test('habilidades: sin experiencia acompaña, con cursos cuenta cuántos', () => {
    expect(cue({ step: 'skills', experienceYears: 0 })).toMatchObject({
      mood: 'support',
      key: 'onboarding.ether.skills.noExperience',
    })
    const courses = cue({ step: 'skills', courses: 2 })
    expect(courses.key).toBe('onboarding.ether.skills.courses')
    expect(courses.text).toContain('2')
  })

  test('rubros: uno, o varios con festejo y aviso del orden', () => {
    expect(cue({ step: 'areas', areas: 1 }).key).toBe(
      'onboarding.ether.areas.one',
    )
    const many = cue({ step: 'areas', areas: 3 })
    expect(many).toMatchObject({
      mood: 'celebrate',
      key: 'onboarding.ether.areas.many',
    })
    expect(many.text).toContain('3')
  })

  test('zona, sueldo y modalidad notan que se contestó', () => {
    expect(cue({ step: 'where', zones: 2 }).key).toBe(
      'onboarding.ether.where.some',
    )
    expect(cue({ step: 'pay', salary: true }).key).toBe(
      'onboarding.ether.pay.set',
    )
    expect(cue({ step: 'shape', shape: 1 }).key).toBe(
      'onboarding.ether.shape.some',
    )
  })

  test('el test cuenta las secciones hechas y festeja el completo', () => {
    expect(cue({ step: 'test', test: { done: 2, total: 5 } })).toMatchObject({
      key: 'onboarding.ether.test.partial',
    })
    expect(cue({ step: 'test', test: { done: 2, total: 5 } }).text).toContain(
      '2 de 5',
    )
    expect(cue({ step: 'test', test: { done: 5, total: 5 } })).toMatchObject({
      mood: 'celebrate',
      key: 'onboarding.ether.test.done',
    })
  })

  test('el resumen festeja si hay algo que decir y acompaña si no', () => {
    expect(cue({ step: 'summary', summaryLines: 4 })).toMatchObject({
      mood: 'celebrate',
      key: 'onboarding.ether.summary.some',
    })
    expect(cue({ step: 'summary' })).toMatchObject({
      mood: 'support',
      key: 'onboarding.ether.summary.empty',
    })
  })

  test('lo que contestó el CV se comenta en la primera pregunta', () => {
    const answered = cue({ cvAnswered: 1 })
    expect(answered.key).toBe('onboarding.ether.cv.answered')
    expect(answered.text).toContain('una pregunta')
    expect(cue({ cvAnswered: 3 }).text).toContain('3 preguntas')
    expect(cue({ cvMissed: true }).key).toBe('onboarding.ether.cv.missed')
    // En otra pregunta ya no se repite.
    expect(cue({ cvAnswered: 3, index: 1 }).key).toBe(
      'onboarding.ether.studies.ask',
    )
  })
})

describe('Ether: anima a quien pasa de largo', () => {
  test('antes del texto del paso va la línea que le saca el peso', () => {
    const next = cue({ step: 'skills', index: 1, skippedPrevious: true })
    expect(next.lead).toBe('onboarding.ether.lead.skipped')
    expect(next.text.startsWith(t('onboarding.ether.lead.skipped'))).toBe(true)
    expect(next.text.endsWith(t('onboarding.ether.skills.ask'))).toBe(true)
  })

  test('no se dice en el primer paso ni cuando no se salteó nada', () => {
    expect(cue({ index: 0, skippedPrevious: true }).lead).toBeUndefined()
    expect(cue({ index: 2, skippedPrevious: false }).lead).toBeUndefined()
  })

  test('isStepAnswered separa preguntas contestadas de saltadas', () => {
    const none = [EMPTY_PROFILE, EMPTY_PREFERENCES, EMPTY_RESUME] as const
    for (const step of [
      'studies',
      'skills',
      'perfil',
      'areas',
      'where',
      'pay',
      'shape',
    ])
      expect({ step, answered: isStepAnswered(step, ...none) }).toEqual({
        step,
        answered: false,
      })
    // Los pasos que no son preguntas nunca cuentan como salteados.
    for (const step of ['order', 'test', 'devices', 'summary'])
      expect(isStepAnswered(step, ...none)).toBe(true)

    expect(
      isStepAnswered(
        'studies',
        { ...EMPTY_PROFILE, education: 'secondary' },
        EMPTY_PREFERENCES,
        EMPTY_RESUME,
      ),
    ).toBe(true)
    expect(
      isStepAnswered('perfil', EMPTY_PROFILE, EMPTY_PREFERENCES, {
        ...EMPTY_RESUME,
        name: 'Ana',
      }),
    ).toBe(true)
  })
})

describe('Ether: palabras escritas', () => {
  test('saluda, agradece, acompaña la duda y festeja', () => {
    expect(etherWordReaction('Hola!')?.id).toBe('greet')
    expect(etherWordReaction('hello there')?.reaction).toBe('hop')
    expect(etherWordReaction('muchas gracias')?.reaction).toBe('wink')
    expect(etherWordReaction('obrigado')?.id).toBe('thanks')
    expect(etherWordReaction('no sé qué poner')?.reaction).toBe('ground')
    expect(etherWordReaction('Buenísimo')?.reaction).toBe('excited')
  })

  test('texto común o vacío no dispara nada', () => {
    expect(etherWordReaction('Cajero')).toBeNull()
    expect(etherWordReaction('   ')).toBeNull()
  })
})

describe('Ether: identidad del mensaje', () => {
  test('el mismo estado da el mismo id: el lector no lo repite', () => {
    expect(cue({ step: 'areas', areas: 2 }).id).toBe(
      cue({ step: 'areas', areas: 2 }).id,
    )
  })

  test('otro dato del mensaje o otro paso cambia el id', () => {
    const ids = new Set([
      cue({ step: 'areas', areas: 2 }).id,
      cue({ step: 'areas', areas: 3 }).id,
      cue({ step: 'where' }).id,
      cue({ step: 'areas', areas: 2, index: 3, skippedPrevious: true }).id,
    ])
    expect(ids.size).toBe(4)
  })

  test('el puesto se recorta para no desbordar la burbuja', () => {
    const long = etherContext({
      phase: 'steps',
      step: 'perfil',
      index: 2,
      total: 10,
      zdr: false,
      cvMissed: false,
      cvAnswered: 0,
      skippedPrevious: false,
      profile: EMPTY_PROFILE,
      preferences: EMPTY_PREFERENCES,
      resume: { ...EMPTY_RESUME, role: `  ${'a'.repeat(80)}  ` },
      test: { done: 0, total: 5 },
      summaryLines: 0,
    })
    expect(long.role).toHaveLength(40)
  })
})

const PHASES: EtherPhase[] = ['welcome', 'setup', 'steps', 'done']
const STEPS = [
  'studies',
  'skills',
  'perfil',
  'areas',
  'order',
  'where',
  'pay',
  'shape',
  'test',
  'devices',
  'summary',
]

/** Todos los estados posibles que Ether puede comentar. */
function everyContext(): EtherContext[] {
  const contexts: EtherContext[] = []
  for (const phase of PHASES) {
    contexts.push(at({ phase, step: null }))
    contexts.push(at({ phase, step: null, zdr: true, summaryLines: 4 }))
  }
  for (const step of STEPS) {
    for (const index of [0, 3]) {
      for (const skippedPrevious of [false, true]) {
        contexts.push(at({ step, index, skippedPrevious }))
        contexts.push(
          at({
            step,
            index,
            skippedPrevious,
            education: 'university',
            degrees: 1,
            courses: 2,
            experienceYears: 0,
            role: 'Cajero',
            areas: 3,
            zones: 2,
            salary: true,
            shape: 2,
            test: { done: 3, total: 5 },
            summaryLines: 5,
          }),
        )
        contexts.push(at({ step, index, test: { done: 5, total: 5 } }))
        contexts.push(at({ step, index, cvAnswered: 4 }))
        contexts.push(at({ step, index, cvMissed: true }))
      }
    }
  }
  return contexts
}

describe('Ether: cada mensaje existe en los tres idiomas', () => {
  const locales = LOCALES.map((entry) => entry.code)

  test('ninguna clave sale pelada, con huecos sin llenar ni signos de admiración', () => {
    for (const code of locales) {
      const say = (key: MessageKey, params?: Record<string, string | number>) =>
        translate(code, key, params)
      for (const context of everyContext()) {
        const reply = etherCue(context, say)
        expect({ code, text: reply.text }).not.toEqual({ code, text: '' })
        expect(reply.text).not.toContain('onboarding.')
        expect(reply.text).not.toMatch(/\{\w+\}/)
        expect(reply.text).not.toContain('!')
        expect(reply.text).not.toContain('¡')
      }
    }
  })

  test('las frases entran en tres renglones de teléfono', () => {
    const keys = (Object.keys(es) as MessageKey[]).filter(
      (key) =>
        key.startsWith('onboarding.ether.') && key !== 'onboarding.ether.label',
    )
    expect(keys.length).toBeGreaterThan(30)
    for (const code of locales as Locale[]) {
      for (const key of keys) {
        const length = translate(code, key).length
        // La línea de ánimo se antepone al cuerpo: suman lo mismo en pantalla.
        const limit = key === 'onboarding.ether.lead.skipped' ? 40 : 112
        expect({ code, key, fits: length <= limit }).toEqual({
          code,
          key,
          fits: true,
        })
      }
    }
  })

  test('el idioma elegido es el que habla', () => {
    const texts = ['es', 'en', 'pt'].map(
      (code) =>
        etherCue(at({ phase: 'welcome', step: null }), (key, params) =>
          translate(code as Locale, key, params),
        ).text,
    )
    expect(new Set(texts).size).toBe(3)
    expect(texts[0]).toContain('Hola')
    expect(texts[1]).toContain('Hi')
    expect(texts[2]).toContain('Oi')
  })
})
