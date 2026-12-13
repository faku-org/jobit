import type { ChangelogEntry } from '../changelog.ts'

/** v0.24.0 · Descripción legible y encaje a la vista */
export const entry: ChangelogEntry = {
  version: '0.24.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Descripción legible y encaje a la vista',
    en: 'Readable description and the fit at a glance',
    pt: 'Descrição legível e o encaixe à vista',
  },
  summary: {
    es: 'La ficha y el modal muestran la descripción con formato y suman «En qué encajás», que compara la oferta con tu perfil sin salir de la página.',
    en: 'The offer page and modal format the description and add “Where you fit”, comparing the offer with your profile without leaving the page.',
    pt: 'A página da oferta e o modal mostram a descrição com formatação e somam «Onde você encaixa», comparando a oferta com o seu perfil sem sair da página.',
  },
  notes: [
    {
      es: 'La isla del encaje se arma con el manifest de Vite; sin él la ficha sale igual, sin la isla.',
      en: "The fit island is built from Vite's manifest; without it the page still renders, just without the island.",
      pt: 'A ilha do encaixe é montada com o manifest do Vite; sem ele a página sai igual, sem a ilha.',
    },
  ],
  issues: [116],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta con el perfil cargado y mirá el bloque del encaje.',
      en: 'Open an offer with your profile filled in and look at the fit block.',
      pt: 'Abra uma oferta com o perfil preenchido e veja o bloco do encaixe.',
    },
  },
}
