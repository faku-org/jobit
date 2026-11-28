import { contentId, type ContentItem } from './types.ts'

/**
 * El contexto externo de la vista del analista (issue #7): de dónde sale lo que
 * explica un movimiento del mercado que el tablero solo puede mostrar.
 *
 * Arranca con fuentes oficiales, no con noticias. Una noticia vence y quien la
 * escribe tiene que responder por ella; una fuente oficial se queda y dice
 * dónde mirar. El cuerpo describe qué publica cada una, sin afirmar nada de
 * hoy: lo coyuntural (una entrevista, una decisión reciente) lo agrega quien
 * cura, con `bun run --cwd worker content` o sumando un ítem acá, siempre con
 * su `url` y su fuente.
 *
 * Mismas reglas que `resources.ts`: solo URLs que respondieron (pedidas el
 * 2026-11-28) y `sponsored` explícito. Ninguna es paga.
 */
const FETCHED = '2026-11-28'

interface ContextInput {
  title: string
  body: string
  url: string
  source: string
  source_label: string
  tags: string[]
}

const context = (input: ContextInput): ContentItem => ({
  id: contentId(input.source, input.url, input.title),
  kind: 'context',
  title: input.title,
  body: input.body,
  url: input.url,
  source: input.source,
  source_label: input.source_label,
  license: null,
  sponsored: false,
  categories: [],
  roles: [],
  level: null,
  tags: input.tags,
  fetched_at: FETCHED,
})

export const CONTEXT_ITEMS: ContentItem[] = [
  context({
    title: 'Empleo, actividad y desempleo en Uruguay',
    body:
      'El Instituto Nacional de Estadística publica los indicadores del mercado de trabajo ' +
      'del país (actividad, empleo y desempleo). Es la vara para saber si un cambio en las ' +
      'ofertas del tablero acompaña al mercado o es algo propio de las fuentes que JobIt lee.',
    url: 'https://www.ine.gub.uy/',
    source: 'ine',
    source_label: 'INE Uruguay',
    tags: ['empleo', 'desempleo', 'oficial'],
  }),
  context({
    title: 'Índice Medio de Salarios',
    body:
      'El INE publica la evolución de los salarios nominales y reales. Sirve para contrastar ' +
      'la mediana de sueldo que muestra JobIt, que sale de lo que las ofertas declaran y no ' +
      'de lo que se paga en toda la economía.',
    url: 'https://www.ine.gub.uy/web/guest/indice-medio-de-salarios',
    source: 'ine',
    source_label: 'INE Uruguay',
    tags: ['salarios', 'oficial'],
  }),
  context({
    title: 'Informes de política monetaria y actividad económica',
    body:
      'El Banco Central del Uruguay publica sus informes y estadísticas macroeconómicas ' +
      '(inflación, actividad, tipo de cambio). Es el contexto para leer por qué se contrata ' +
      'más o menos en un período.',
    url: 'https://www.bcu.gub.uy/',
    source: 'bcu',
    source_label: 'Banco Central del Uruguay',
    tags: ['economia', 'inflacion', 'oficial'],
  }),
]
