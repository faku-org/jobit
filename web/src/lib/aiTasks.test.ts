import { afterEach, describe, expect, test } from 'bun:test'
import { resetAiTasks, runAiTask } from './aiTasks.ts'

afterEach(() => resetAiTasks())

describe('pedidos de IA agrupados por tipo de trabajo', () => {
  test('dos pedidos idénticos en vuelo comparten una sola request', async () => {
    let calls = 0
    let release: (value: string) => void = () => {}
    const gate = new Promise<string>((resolve) => {
      release = resolve
    })
    const work = () => {
      calls += 1
      return gate
    }

    const first = runAiTask('faq-info', 'oferta-1', work)
    const second = runAiTask('faq-info', 'oferta-1', work)
    release('ok')
    expect(await Promise.all([first, second])).toEqual(['ok', 'ok'])
    expect(calls).toBe(1)
  })

  test('el resultado público se reutiliza dentro del TTL', async () => {
    let calls = 0
    const work = async () => {
      calls += 1
      return { title: 'Cajero' }
    }

    expect(await runAiTask('faq-info', 'a', work, { cacheMs: 1000 })).toEqual({
      title: 'Cajero',
    })
    expect(await runAiTask('faq-info', 'a', work, { cacheMs: 1000 })).toEqual({
      title: 'Cajero',
    })
    expect(calls).toBe(1)
  })

  test('cacheIf false no guarda el resultado', async () => {
    let calls = 0
    const work = async () => {
      calls += 1
      return null
    }

    await runAiTask('faq-info', 'b', work, {
      cacheMs: 1000,
      cacheIf: (value) => value !== null,
    })
    await runAiTask('faq-info', 'b', work, {
      cacheMs: 1000,
      cacheIf: (value) => value !== null,
    })
    expect(calls).toBe(2)
  })

  test('claves distintas no se mezclan', async () => {
    const work = (name: string) => async () => name
    expect(
      await runAiTask('faq-info', 'uno', work('A'), { cacheMs: 1000 }),
    ).toBe('A')
    expect(
      await runAiTask('faq-info', 'dos', work('B'), { cacheMs: 1000 }),
    ).toBe('B')
  })
})
