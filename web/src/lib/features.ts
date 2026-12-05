/**
 * Funciones que se encienden a mano. Se leen una sola vez, al compilar: el
 * valor sale de las variables `VITE_*` del build (ver `web/.env.example`).
 *
 * Servicios está apagado salvo que `VITE_SERVICES_ENABLED` sea exactamente
 * `true`. Apagado, no hay pestaña, ni ruta, ni enlace a una ficha de servicio.
 * La API sigue sirviendo sus endpoints; esto es solo de la interfaz.
 */
export const SERVICES_ENABLED: boolean =
  import.meta.env?.VITE_SERVICES_ENABLED === 'true'
