import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · JSearch como segunda fuente por API, directa desde el navegador */
export const entry: ChangelogEntry = {
  version: '0.93.0',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'JSearch suma sus ofertas a tus fuentes',
    en: 'JSearch adds its offers to your sources',
    pt: 'O JSearch soma as suas ofertas às suas fontes',
  },
  summary: {
    es: 'Configuración → Fuentes ahora también acepta la clave de RapidAPI para JSearch. Sus ofertas de Uruguay entran al tablero en «De tus fuentes» y, como la API permite CORS, la consulta sale directo de tu navegador: la clave no pasa por JobIt.',
    en: 'Settings → Sources now also takes your RapidAPI key for JSearch. Its Uruguay offers join the board under "From your sources" and, since the API allows CORS, the query goes straight from your browser: the key never goes through JobIt.',
    pt: 'Configurações → Fontes agora também aceita a chave do RapidAPI para o JSearch. As ofertas do Uruguai entram no quadro em "Das suas fontes" e, como a API permite CORS, a consulta sai direto do seu navegador: a chave não passa pelo JobIt.',
  },
  notes: [
    {
      es: 'JSearch se pide con una página de 10 ofertas (`country=uy`, `num_pages=1`) y las filas de otro país o sin URL de postulación se descartan. Treg sigue pasando por el reenvío de JobIt, que no guarda ni registra nada, y ambas respetan el interruptor de fuentes de Privacidad.',
      en: 'JSearch is asked for one page of 10 offers (`country=uy`, `num_pages=1`) and rows from another country or without an apply URL are dropped. Treg still goes through the JobIt relay, which stores and records nothing, and both respect the sources switch in Privacy.',
      pt: 'O JSearch é pedido com uma página de 10 ofertas (`country=uy`, `num_pages=1`) e as linhas de outro país ou sem URL de candidatura são descartadas. O Treg continua passando pelo repasse do JobIt, que não guarda nem registra nada, e ambos respeitam o interruptor de fontes de Privacidade.',
    },
  ],
  issues: [128],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración → Fuentes, pegá tu clave de RapidAPI para JSearch y prendé la fuente: sus ofertas aparecen en «De tus fuentes».',
      en: 'Open Settings → Sources, paste your RapidAPI key for JSearch and turn the source on: its offers show under "From your sources".',
      pt: 'Abra Configurações → Fontes, cole a sua chave do RapidAPI para o JSearch e ligue a fonte: as ofertas aparecem em "Das suas fontes".',
    },
  },
}
