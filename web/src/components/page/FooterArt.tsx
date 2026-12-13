import { CATEGORIES } from '@jobit/worker/categories'
import {
  FOOTER_ART_CSS,
  artWords,
  footerArtFor,
} from '@jobit/worker/footer-art'
import { useMemo } from 'react'

/** Las palabras de respaldo cuando la página no tiene ofertas a mano (el panel). */
const CATEGORY_WORDS = artWords(CATEGORIES.map((category) => category.label))

/**
 * La franja de arte del pie: medio Sol de Mayo hecho con el texto de las
 * ofertas de hoy. El dibujo lo arma `@jobit/worker/footer-art`, el mismo
 * módulo que usan las páginas del servidor, así que con las mismas ofertas el
 * resultado es el mismo SVG. Es decoración: `aria-hidden`, sin selección y sin
 * foco. Quieto; solo entra una vez, con la línea de tiempo del scroll, donde el
 * navegador la soporta (ver `FOOTER_ART_CSS`).
 *
 * Los colores salen de variables que fija `.foot-art` en `index.css`.
 */
export function FooterArt({
  count,
  texts,
}: {
  /** Cuántas ofertas hay hoy. */
  count?: number
  /** Títulos y rubros de las ofertas cargadas. */
  texts?: readonly string[]
}) {
  const svg = useMemo(() => {
    const words = texts && texts.length > 0 ? artWords(texts) : CATEGORY_WORDS
    return footerArtFor(words, count ?? 0)
  }, [count, texts])

  return (
    <>
      <style href="footer-art" precedence="default">
        {FOOTER_ART_CSS}
      </style>
      <div
        aria-hidden
        className="foot-art"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </>
  )
}
