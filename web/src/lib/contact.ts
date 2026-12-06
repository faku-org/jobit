/**
 * El correo de contacto de JobIt, en un solo lugar. Es el mismo que publican
 * `/contacto`, `/press` e `/investors` (`CONTACT_EMAIL` en `api/src/pages.ts`):
 * si cambia, cambia en los dos lados.
 */
export const CONTACT_EMAIL = 'hola@wefaber.net'

/** El `mailto:` con el asunto ya puesto, para no armarlo en cada pantalla. */
export const contactHref = (subject: string): string =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`
