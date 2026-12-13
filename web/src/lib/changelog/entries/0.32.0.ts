import type { ChangelogEntry } from '../changelog.ts'

/** v0.32.0 · Fuentes por API con tu clave */
export const entry: ChangelogEntry = {
  version: '0.32.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Fuentes por API con tu clave',
    en: 'Sources by API with your key',
    pt: 'Fontes por API com a sua chave',
  },
  summary: {
    es: 'En Configuración → Fuentes podés pegar la clave de Treg y sus ofertas entran al tablero como las demás, con su origen visible. La clave queda en tu navegador y no viaja por la cuenta.',
    en: 'In Settings → Sources you can paste your Treg key and its offers join the board like any other, with their origin visible. The key stays in your browser and does not travel with the account.',
    pt: 'Em Configurações → Fontes você cola a chave do Treg e as ofertas dele entram no quadro como as demais, com a origem visível. A chave fica no seu navegador e não viaja pela conta.',
  },
  notes: [
    {
      es: 'La consulta pasa por un reenvío propio que no guarda ni registra nada, porque el gateway no abre CORS. El mapeo de sus ofertas es el mismo del scraper.',
      en: 'The query goes through our own relay, which stores and records nothing, because the gateway does not open CORS. Its offers are mapped by the same code as the scraper.',
      pt: 'A consulta passa por um repasse próprio que não guarda nem registra nada, porque o gateway não abre CORS. O mapeamento das ofertas é o mesmo do scraper.',
    },
  ],
  issues: [128],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración → Fuentes, pegá tu clave de Treg y volvé al tablero: sus ofertas aparecen en «De tus fuentes».',
      en: 'Open Settings → Sources, paste your Treg key and go back to the board: its offers show under "From your sources".',
      pt: 'Abra Configurações → Fontes, cole a sua chave do Treg e volte ao quadro: as ofertas aparecem em "Das suas fontes".',
    },
  },
}
