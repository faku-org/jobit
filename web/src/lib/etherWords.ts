/**
 * Las palabras que hacen reaccionar a Ether mientras alguien escribe una
 * respuesta del recorrido (es, en, pt). Es una lista corta y escrita a mano,
 * pensada para el guion de `etherOnboarding.ts`: saludos, gracias, risas, el
 * primer empleo, el sueldo, la duda y los nervios. Se lee lo que está en el
 * campo en ese momento y no se guarda, no se manda ni se registra: el
 * resultado es solo un gesto del orbe.
 */

/** Los gestos del rig de `@wefaber/orb` que usa el recorrido. */
export type EtherGesture =
  | 'nod'
  | 'wink'
  | 'laugh'
  | 'hop'
  | 'surprise'
  | 'shy'
  | 'excited'
  | 'think'
  | 'sigh'

/** Palabras o frases ya normalizadas (minúsculas, sin tildes) por gesto. */
export const ETHER_WORDS: readonly {
  gesture: EtherGesture
  words: readonly string[]
}[] = [
  {
    gesture: 'nod',
    words: ['hola', 'buenas', 'buen dia', 'hello', 'hi', 'hey', 'oi', 'ola'],
  },
  {
    gesture: 'shy',
    words: ['gracias', 'thanks', 'thank you', 'obrigado', 'obrigada', 'valeu'],
  },
  {
    gesture: 'excited',
    words: [
      'primer empleo',
      'primer trabajo',
      'first job',
      'primeiro emprego',
      'sin experiencia',
      'no experience',
      'sem experiencia',
    ],
  },
  {
    gesture: 'surprise',
    words: ['ether', 'sueldo', 'salario', 'salary', 'plata', 'dinero'],
  },
  {
    gesture: 'think',
    words: ['no se', 'nose', 'ni idea', 'idk', 'not sure', 'nao sei', 'duda'],
  },
  {
    gesture: 'sigh',
    words: [
      'nervios',
      'nervioso',
      'nerviosa',
      'miedo',
      'cansado',
      'cansada',
      'scared',
      'tired',
      'cansaco',
    ],
  },
  { gesture: 'hop', words: ['listo', 'vamos', "let's go", 'bora', 'dale'] },
]

const LAUGH = /^(?:ja|je|ji|ha|he){2,}$|^k{3,}$|^(?:rs){2,}$|^(?:lol|lmao)$/

/** Minúsculas y sin tildes: "Sueldo", "SUELDO" y "súeldo" son lo mismo. */
export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’]/g, "'")
    .split(/[^\p{L}\p{N}']+/u)
    .filter(Boolean)
}

/**
 * Los gestos que pide un texto, sin repetir y en el orden de la lista. Solo
 * cuenta palabras enteras: "historia" no dispara "hi". La risa ("jaja",
 * "kkkk", "rsrs") se reconoce por su forma.
 */
export function etherWordGestures(text: string): EtherGesture[] {
  const tokens = normalizeWords(text)
  if (tokens.length === 0) return []
  const padded = ` ${tokens.join(' ')} `
  const found: EtherGesture[] = []
  if (tokens.some((token) => LAUGH.test(token))) found.push('laugh')
  for (const entry of ETHER_WORDS) {
    if (entry.words.some((word) => padded.includes(` ${word} `)))
      found.push(entry.gesture)
  }
  return found
}
