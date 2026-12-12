import { describe, expect, test } from 'bun:test'
import {
  buildApplicationMarkdown,
  hasLocalCopy,
  loadLocalCopy,
  LocalCopyError,
  type LocalApplicationCopy,
  saveLocalCopy,
} from './postulaciones.ts'
import type { Question } from './questions.ts'

const fakeStorage = () => {
  const map = new Map<string, string>()
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    map,
  }
}

const question: Question = {
  id: 'carnet',
  type: 'yes_no',
  label: '¿Tenés carnet?',
  required: true,
  options: [],
  discard_on: [],
}

const entry: LocalApplicationCopy = {
  offer_id: 'offer-1',
  application_id: 'app-1',
  offer_title: 'Cajero',
  questions: [question],
  answers: { carnet: 'yes' },
  message: 'hola',
  saved_on: '2026-12-09',
}

describe('copia local cifrada', () => {
  test('guardar y abrir con la misma frase devuelve lo guardado', async () => {
    const storage = fakeStorage()
    expect(hasLocalCopy(storage)).toBe(false)

    await saveLocalCopy('una frase mia', entry, storage)
    expect(hasLocalCopy(storage)).toBe(true)

    const opened = await loadLocalCopy('una frase mia', storage)
    expect(opened).toEqual([entry])
    // En el disco del navegador no viaja el texto en claro.
    const raw = [...storage.map.values()].join('')
    expect(raw).not.toContain('hola')
    expect(raw).not.toContain('Cajero')
  })

  test('una frase equivocada no abre y no toca la copia anterior', async () => {
    const storage = fakeStorage()
    await saveLocalCopy('la buena', entry, storage)
    const before = [...storage.map.values()][0]

    await expect(
      saveLocalCopy('la mala', entry, storage),
    ).rejects.toMatchObject({ kind: 'wrong-passphrase' })
    expect([...storage.map.values()][0]).toBe(before)

    await expect(loadLocalCopy('la mala', storage)).rejects.toBeInstanceOf(
      LocalCopyError,
    )
    expect(await loadLocalCopy('la buena', storage)).toEqual([entry])
  })

  test('guardar dos veces con la misma frase suma sin duplicar la misma postulación', async () => {
    const storage = fakeStorage()
    await saveLocalCopy('frase', entry, storage)
    await saveLocalCopy('frase', { ...entry, message: 'otro mensaje' }, storage)

    const opened = await loadLocalCopy('frase', storage)
    expect(opened).toHaveLength(1)
    expect(opened[0]?.message).toBe('otro mensaje')
  })

  test('sin frase no guarda nada', async () => {
    const storage = fakeStorage()
    await expect(saveLocalCopy('', entry, storage)).rejects.toMatchObject({
      kind: 'empty-passphrase',
    })
    expect(hasLocalCopy(storage)).toBe(false)
  })
})

describe('exportación en Markdown', () => {
  test('trae la oferta, las preguntas, las respuestas y el estado', () => {
    const markdown = buildApplicationMarkdown(
      {
        id: 'app-1',
        offer_id: 'offer-1',
        offer_title: 'Cajero',
        company_name: 'Almacén',
        created_on: '2026-12-01',
        retained_until: '2027-01-15',
        kept: false,
        questions: [question],
        answers: { carnet: 'yes' },
        message: 'hola',
      },
      {
        sentText: 'Enviada el 2026-12-01',
        stateText: 'Se borra después del 2027-01-15.',
        messageText: 'Mensaje',
        questionsText: 'Preguntas de la empresa',
      },
    )
    expect(markdown).toContain('# Cajero')
    expect(markdown).toContain('Almacén')
    expect(markdown).toContain('¿Tenés carnet?')
    expect(markdown).toContain('hola')
    expect(markdown).toContain('Se borra después del 2027-01-15.')
  })
})
