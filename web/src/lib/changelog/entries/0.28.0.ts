import type { ChangelogEntry } from '../changelog.ts'

/** v0.28.0 · Cada oferta sabe dónde queda */
export const entry: ChangelogEntry = {
  version: '0.28.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Cada oferta sabe dónde queda',
    en: 'Every offer knows where it is',
    pt: 'Cada oferta sabe onde fica',
  },
  summary: {
    es: 'La ubicación de las ofertas se resuelve con Google Places o Serper, por empresa o por dirección: la zona sale del aviso y no del texto libre.',
    en: 'Offer locations are resolved with Google Places or Serper, by company or by address: the area comes from the notice and not from free text.',
    pt: 'A localização das ofertas é resolvida com Google Places ou Serper, por empresa ou por endereço: a zona vem do anúncio e não do texto livre.',
  },
  notes: [
    {
      es: 'La clave vive en el servidor y el worker guarda lo que resolvió para no repetir consultas.',
      en: "The key lives on the server and the worker keeps what it resolved so it doesn't ask twice.",
      pt: 'A chave fica no servidor e o worker guarda o que resolveu para não repetir consultas.',
    },
  ],
  issues: [117],
  where: {
    view: 'all',
    check: {
      es: 'Filtrá Ofertas por zona y mirá cómo se ordenan.',
      en: 'Filter Offers by area and watch how the offers sort.',
      pt: 'Filtre Ofertas por zona e veja como elas se ordenam.',
    },
  },
}
