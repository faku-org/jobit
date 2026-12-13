import type { ChangelogEntry } from '../changelog.ts'

/** v0.23.0 · Dónde se trabaja, cuánto dura y qué leyes aplican */
export const entry: ChangelogEntry = {
  version: '0.23.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Dónde se trabaja, cuánto dura y qué leyes aplican',
    en: 'Where you work, how long it lasts and which laws apply',
    pt: 'Onde se trabalha, quanto dura e quais leis valem',
  },
  summary: {
    es: 'La dirección y el horario salen del texto de la oferta, el lugar enlaza en OpenStreetMap, el cargo muestra su duración y las leyes citadas llevan a su texto en IMPO.',
    en: 'Address and hours come out of the offer text, the place links to OpenStreetMap, the role shows its duration and cited laws link to their text at IMPO.',
    pt: 'Endereço e horário saem do texto da oferta, o lugar linka para o OpenStreetMap, o cargo mostra sua duração e as leis citadas levam ao texto no IMPO.',
  },
  notes: [
    {
      es: 'Las leyes sin año quedan sin enlace: la dirección de IMPO necesita el año.',
      en: "Laws without a year stay unlinked: IMPO's address needs the year.",
      pt: 'Leis sem ano ficam sem link: o endereço do IMPO precisa do ano.',
    },
  ],
  issues: [113],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta con dirección y mirá el bloque «Dónde se trabaja».',
      en: 'Open an offer with an address and look at “Where you work”.',
      pt: 'Abra uma oferta com endereço e veja o bloco «Onde se trabalha».',
    },
  },
}
