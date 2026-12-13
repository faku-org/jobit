import {
  FOOTER_ART_CSS,
  artWords,
  footerArtFor,
  footerArtSeed,
} from '@jobit/worker/footer-art'
import { CATEGORIES } from '@jobit/worker/categories'

/**
 * Lo que las páginas del servidor saben de las ofertas de hoy sin pedirlas:
 * cuántas hay (el conteo de la cabecera) y de qué están hechas (el texto del
 * arte del pie). Lo deja `loadFeed()` cada vez que rearma el tablero y lo leen
 * `layout.ts` y `footer.ts`; antes del primer feed (o sin feed) la cabecera no
 * muestra conteo y el arte usa el vocabulario de los rubros.
 */
interface Snapshot {
  count: number | null
  words: readonly string[]
}

const FALLBACK: Snapshot = {
  count: null,
  words: artWords(CATEGORIES.map((category) => category.label)),
}

let snapshot: Snapshot = FALLBACK
let artKey = ''
let artSvg = ''

export function setFeedSnapshot(
  jobs: readonly { title: string; category_label: string }[],
): void {
  const texts: string[] = []
  for (const job of jobs) {
    texts.push(job.title, job.category_label)
  }
  snapshot = { count: jobs.length, words: artWords(texts) }
}

export const resetFeedSnapshot = (): void => {
  snapshot = FALLBACK
  artKey = ''
}

/** Cuántas ofertas hay hoy, o `null` si todavía no se cargó el tablero. */
export const offerCount = (): number | null => snapshot.count

/** El conteo con puntos de miles, como lo escribe Uruguay: `2.412`. */
export const formatCount = (count: number): string =>
  new Intl.NumberFormat('es-UY').format(count)

/** El SVG del arte del pie de hoy, armado una vez por día y por tablero. */
export function footerArtMarkup(now: Date = new Date()): string {
  const seed = footerArtSeed(snapshot.words, snapshot.count ?? 0, now)
  if (seed !== artKey) {
    artSvg = footerArtFor(snapshot.words, snapshot.count ?? 0, now)
    artKey = seed
  }
  return artSvg
}

/** Los estilos del arte, para sumar a la hoja de las páginas. */
export const FOOTER_ART_STYLES = FOOTER_ART_CSS
