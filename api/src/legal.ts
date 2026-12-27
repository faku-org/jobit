/**
 * La versión de los Términos y de la Política que se acepta al crear una
 * cuenta: el día de "Última actualización" de `web/terminos.html` y
 * `web/privacidad.html`. Si cambian los textos cambia esta fecha, y
 * `legal.test.ts` falla si alguno de los tres queda atrás.
 *
 * De la aceptación se guarda qué versión y qué día, nunca la hora.
 */
export const TERMS_VERSION = '2026-12-26'

export const TERMS_REQUIRED =
  'hace falta aceptar los Términos y la Política de Privacidad'
