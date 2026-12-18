import { describe, expect, test } from 'bun:test'
import {
  AI_KEY_HEADER,
  BYOK_STORAGE_KEY,
  aiKeyFor,
  isValidAiKey,
  loadAiKeys,
  readAiKeys,
  removeAiKey,
  saveAiKey,
} from './byok.ts'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
    raw: data,
  }
}

describe('BYOK del navegador', () => {
  test('valida el formato igual que la API', () => {
    expect(isValidAiKey('sk-test-123456')).toBe(true)
    expect(isValidAiKey('corta')).toBe(false)
    expect(isValidAiKey('con espacio adentro')).toBe(false)
    expect(isValidAiKey('x'.repeat(301))).toBe(false)
  })

  test('guarda una clave por proveedor solo en el almacenamiento local', () => {
    const storage = memoryStorage()
    expect(saveAiKey('anthropic', '  sk-anth-123456  ', storage)).toBe(true)
    expect(saveAiKey('elevenlabs', 'xi-voice-123456', storage)).toBe(true)
    expect(aiKeyFor('anthropic', storage)).toBe('sk-anth-123456')
    expect(loadAiKeys(storage)).toEqual({
      anthropic: 'sk-anth-123456',
      elevenlabs: 'xi-voice-123456',
    })
    const stored = storage.raw.get(BYOK_STORAGE_KEY) ?? ''
    expect(JSON.parse(stored)).toMatchObject({ anthropic: 'sk-anth-123456' })
  })

  test('no guarda una clave inválida', () => {
    const storage = memoryStorage()
    expect(saveAiKey('anthropic', 'corta', storage)).toBe(false)
    expect(loadAiKeys(storage)).toEqual({})
  })

  test('quitar la última clave borra la entrada', () => {
    const storage = memoryStorage()
    saveAiKey('anthropic', 'sk-anth-123456', storage)
    expect(removeAiKey('anthropic', storage)).toBe(true)
    expect(loadAiKeys(storage)).toEqual({})
    expect(storage.raw.has(BYOK_STORAGE_KEY)).toBe(false)
    expect(aiKeyFor('anthropic', storage)).toBe('')
  })

  test('un guardado roto se lee como sin claves', () => {
    expect(readAiKeys(null)).toEqual({})
    expect(readAiKeys('no-es-json')).toEqual({})
    expect(readAiKeys(JSON.stringify({ anthropic: 42 }))).toEqual({})
  })

  test('el header del pedido es el que lee la API', () => {
    expect(AI_KEY_HEADER).toBe('x-ai-key')
  })
})
