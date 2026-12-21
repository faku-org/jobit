import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Gallito suma sus ofertas y las fuentes se preparan para otros países',
    en: 'Gallito adds its offers and sources get ready for other countries',
    pt: 'O Gallito soma as suas ofertas e as fontes se preparam para outros países',
  },
  summary: {
    es: 'El tablero ahora suma las ofertas de Gallito Luis (trabajo.gallito.com.uy), con su origen «Gallito» en la ficha y en el filtro de fuentes. Además, la instalación puede configurar otro país con JOBIT_COUNTRY: por defecto sigue siendo Uruguay y nada cambia.',
    en: 'The board now adds offers from Gallito Luis (trabajo.gallito.com.uy), with its "Gallito" source on the job page and in the source filter. Also, an installation can configure another country with JOBIT_COUNTRY: Uruguay remains the default and nothing changes.',
    pt: 'O quadro agora soma as ofertas do Gallito Luis (trabajo.gallito.com.uy), com a sua origem "Gallito" na ficha e no filtro de fontes. Além disso, a instalação pode configurar outro país com JOBIT_COUNTRY: o Uruguai continua sendo o padrão e nada muda.',
  },
  notes: [
    {
      es: 'Gallito entra como fuente del worker: como su robots.txt prohíbe /buscar/, lee el sitemap.xml y cada aviso en /anuncio/<slug> (JSON-LD JobPosting y secciones Responsabilidades, Funciones y Requisitos), cachea lo parseado en worker/cache/gallito.json y descarta los vencidos. Configuración → Fuentes muestra «Gallito» junto al resto de las fuentes.',
      en: 'Gallito joins as a worker source: since its robots.txt disallows /buscar/, it reads sitemap.xml and each posting at /anuncio/<slug> (JobPosting JSON-LD and the Responsabilidades, Funciones and Requisitos sections), caches what it parsed in worker/cache/gallito.json and drops expired ones. Settings → Sources shows "Gallito" next to the rest of the sources.',
      pt: 'O Gallito entra como fonte do worker: como o seu robots.txt proíbe /buscar/, lê o sitemap.xml e cada aviso em /anuncio/<slug> (JSON-LD JobPosting e as seções Responsabilidades, Funciones e Requisitos), guarda o que foi analisado em worker/cache/gallito.json e descarta os vencidos. Configurações → Fontes mostra "Gallito" junto às demais fontes.',
    },
    {
      es: 'Interno: se agrega worker/src/countries.ts (JOBIT_COUNTRY, JOBIT_COUNTRIES, default UY), metadatos de cobertura por fuente en worker/src/sources/capabilities.ts y el país activo en /api/meta. El worker omite limpiamente las fuentes con scraper uruguayo si el país configurado no es UY; Treg y JSearch usan ese país y el reenvío de Treg acepta solo países de la lista permitida. Quedan pendientes de modo internacional: ubicaciones/departamentos, moneda, rubros, locales y proveedores sin scraper propio (detalle en docs/estado-y-expansion.md).',
      en: 'Internal: adds worker/src/countries.ts (JOBIT_COUNTRY, JOBIT_COUNTRIES, default UY), per-source coverage metadata in worker/src/sources/capabilities.ts and the active country in /api/meta. The worker cleanly skips sources with a Uruguayan scraper when the configured country is not UY; Treg and JSearch use that country and the Treg relay only accepts countries from the allowlist. Still pending for international mode: locations/departments, currency, categories, locales and providers without their own scraper (details in docs/estado-y-expansion.md).',
      pt: 'Interno: adiciona worker/src/countries.ts (JOBIT_COUNTRY, JOBIT_COUNTRIES, padrão UY), metadados de cobertura por fonte em worker/src/sources/capabilities.ts e o país ativo em /api/meta. O worker omite de forma limpa as fontes com scraper uruguaio se o país configurado não for UY; Treg e JSearch usam esse país e o repasse do Treg aceita apenas países da lista permitida. Continuam pendentes do modo internacional: localizações/departamentos, moeda, áreas, idiomas e provedores sem scraper próprio (detalhes em docs/estado-y-expansion.md).',
    },
  ],
  issues: [266],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración → Fuentes y mirá «De dónde salen las ofertas»: aparece «Gallito» con las demás fuentes. Las ofertas de Gallito también muestran su origen en la ficha.',
      en: 'Open Settings → Sources and look at "De dónde salen las ofertas": "Gallito" shows up with the other sources. Gallito offers also show their source on the job page.',
      pt: 'Abra Configurações → Fontes e veja "De dónde salen las ofertas": "Gallito" aparece com as demais fontes. As ofertas do Gallito também mostram a sua origem na ficha.',
    },
  },
}
