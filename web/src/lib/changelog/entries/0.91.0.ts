import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Mapa de búsqueda: ofertas y empresas por zona */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'Mapa de búsqueda: ofertas y empresas por zona',
    en: 'Search map: offers and companies by area',
    pt: 'Mapa de busca: vagas e empresas por área',
  },
  summary: {
    es: 'Ofertas tiene un selector Lista | Mapa. El mapa muestra un heat map de las ofertas y las empresas agrupadas en clusters: tocá un punto o una tarjeta para sincronizar la lista, movés el mapa y buscás en esa zona, o usás «Cerca de mí» con un radio y un rango de sueldo calculados en tu navegador.',
    en: 'Offers has a List | Map switch. The map shows a heat map of offers and companies grouped in clusters: tap a point or a card to sync the list, move the map to search that area, or use “Near me” with a radius and a pay range calculated in your browser.',
    pt: 'Vagas tem um seletor Lista | Mapa. O mapa mostra um heat map das vagas e as empresas agrupadas em clusters: toque num ponto ou cartão para sincronizar a lista, mova o mapa para buscar nessa área ou use “Perto de mim” com um raio e uma faixa de salário calculados no seu navegador.',
  },
  notes: [
    {
      es: 'El heat map y los clusters de empresas usan GeoJSON en el cliente; la lista compacta y el mapa comparten los mismos filtros. «Cerca de mí» pide la ubicación al navegador y no la envía ni la guarda. El mapa solo se carga al elegir Mapa y el aviso al lado dice de dónde salen los mosaicos.',
      en: 'The heat map and company clusters use client-side GeoJSON; the compact list and the map share the same filters. “Near me” asks the browser for your location and never sends or saves it. The map only loads when you choose Map and the notice beside it says where tiles come from.',
      pt: 'O heat map e os clusters de empresas usam GeoJSON no cliente; a lista compacta e o mapa compartilham os mesmos filtros. “Perto de mim” pede a localização ao navegador e não a envia nem a guarda. O mapa só carrega ao escolher Mapa e o aviso ao lado diz de onde vêm os mosaicos.',
    },
    {
      es: 'Interno: nueva ruta `GET /api/jobs/map` (puntos compactos con `job.geo`, hasta 5000, mismos filtros más `bbox=west,south,east,north`); el modo mapa vive en `web/src/components/map/SearchPanel.tsx` y `SearchMap.tsx`. Los estilos propios de MapLibre se configuran con `VITE_MAP_STYLE_LIGHT` y `VITE_MAP_STYLE_DARK`; sin ellos se usan los mosaicos de CARTO/OSM con aviso visible. El extracto propio con Protomaps/PMTiles queda pendiente de infraestructura.',
      en: 'Internal: new `GET /api/jobs/map` route (compact points with `job.geo`, up to 5000, same filters plus `bbox=west,south,east,north`); map mode lives in `web/src/components/map/SearchPanel.tsx` and `SearchMap.tsx`. Custom MapLibre styles are configured with `VITE_MAP_STYLE_LIGHT` and `VITE_MAP_STYLE_DARK`; without them CARTO/OSM tiles are used with a visible notice. The Protomaps/PMTiles self-hosted extract is pending infrastructure.',
      pt: 'Interno: nova rota `GET /api/jobs/map` (pontos compactos com `job.geo`, até 5000, mesmos filtros mais `bbox=west,south,east,north`); o modo mapa vive em `web/src/components/map/SearchPanel.tsx` e `SearchMap.tsx`. Estilos próprios do MapLibre se configuram com `VITE_MAP_STYLE_LIGHT` e `VITE_MAP_STYLE_DARK`; sem eles são usados os mosaicos da CARTO/OSM com aviso visível. O extrato próprio com Protomaps/PMTiles fica pendente de infraestrutura.',
    },
  ],
  issues: [114],
  where: {
    view: 'all',
    check: {
      es: 'Abrí Ofertas, elegí Mapa y probá la lista sincronizada, «Buscar en esta zona», «Cerca de mí» con un radio y el rango de sueldo. Tocá una empresa para ver sus ofertas.',
      en: 'Open Offers, choose Map and try the synced list, “Search this area”, “Near me” with a radius and the pay range. Tap a company to view its offers.',
      pt: 'Abra Vagas, escolha Mapa e teste a lista sincronizada, “Buscar nesta área”, “Perto de mim” com um raio e a faixa de salário. Toque numa empresa para ver suas vagas.',
    },
  },
}
