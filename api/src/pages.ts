/**
 * Las páginas que un buscador puede leer sin ejecutar JavaScript.
 *
 * La app es una sola URL con query params, así que un scraper de WhatsApp o
 * LinkedIn solo ve la portada. Acá cada cosa que se busca con intención alta
 * tiene su dirección con contenido real. Una página, un archivo: este módulo
 * solo reexporta lo que usan el resto de la API y los tests. Las piezas
 * compartidas (`layout`, `footer`, `nav`, `icons`, `tokens`) y los estilos
 * (`pages/css/`) viven al lado de cada página en `pages/`.
 */
export * from './pages/html.ts'
export * from './pages/tokens.ts'
export * from './pages/contrast.ts'
export * from './pages/layout.ts'
export * from './pages/job.ts'
export * from './pages/job-text.ts'
export * from './pages/service.ts'
export * from './pages/services-directory.ts'
export * from './pages/sitemap.ts'
export * from './pages/listing.ts'
export * from './pages/interview.ts'
export * from './pages/publish.ts'
export * from './pages/design.ts'
export * from './pages/press.ts'
export * from './pages/investors.ts'
export * from './pages/contact.ts'
export * from './pages/aeo.ts'
export * from './pages/agents.ts'
export * from './pages/portals.ts'
export * from './pages/business.ts'
export * from './pages/sectors.ts'
export { CONTACT_EMAIL } from './pages/components.ts'
export { stylesheetResponse, STYLESHEET_PATH } from './pages/stylesheet.ts'
export { buildMarketReport } from './market.ts'
export { loadFeed, lookupJob } from './feed.ts'
