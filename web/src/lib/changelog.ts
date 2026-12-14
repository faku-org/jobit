/**
 * Punto de entrada público del changelog: los tipos, las ayudas y las
 * entradas públicas. El índice completo (`CHANGELOG`, con las internas) no se
 * re-exporta acá a propósito: si el barrel lo trajera, el bundle de la app
 * terminaría incluyendo también las entradas internas. Quien las necesita
 * (`/admin`, las pruebas) importa de `./changelog/index.ts` directo.
 */
export * from './changelog/changelog.ts'
export {
  PUBLIC_CHANGELOG,
  LATEST_PUBLIC,
  latestPublicVersion,
} from './changelog/public.ts'
