/**
 * Escribe en el cuerpo de una sección de Configuración la cantidad de bloques
 * (hijos directos del DOM) que tiene ahora, en `--config-blocks`. El CSS usa
 * ese número como tope de columnas: con dos bloques hay dos columnas anchas,
 * no tres con una vacía. Sin bloques queda `auto` (sin tope, como antes).
 *
 * El tope nunca deja contenido afuera: si con él el cuerpo desborda a lo ancho
 * (un bloque más alto que el panel se parte entre columnas, y con un solo
 * bloque no hay cómo hacerlo en menos columnas), se quita y vuelve `auto`.
 */
export function syncBlockCount(
  body: Pick<HTMLElement, 'children' | 'style' | 'scrollWidth' | 'clientWidth'>,
): void {
  const count = body.children.length
  if (count === 0) {
    body.style.setProperty('--config-blocks', 'auto')
    return
  }
  body.style.setProperty('--config-blocks', String(count))
  if (body.scrollWidth > body.clientWidth + 1) {
    body.style.setProperty('--config-blocks', 'auto')
  }
}
