import type { ChangelogEntry } from '../changelog.ts'

/** v0.22.0 · La ficha de la oferta se lee como una página */
export const entry: ChangelogEntry = {
  version: '0.22.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'La ficha de la oferta se lee como una página',
    en: 'The offer page reads like a page',
    pt: 'A página da oferta se lê como página',
  },
  summary: {
    es: 'Cabecera con empresa, lugar y fecha; los chips del tablero; sueldo y cierre destacados; los requisitos en su propia caja y el botón de postularse fijo abajo.',
    en: "Header with company, place and date; the board's chips; salary and closing highlighted; requirements in their own box and the apply button pinned at the bottom.",
    pt: 'Cabeçalho com empresa, lugar e data; os chips do mural; salário e encerramento em destaque; os requisitos na própria caixa e o botão de se candidatar fixo embaixo.',
  },
  notes: [
    {
      es: 'La portada también bajó de peso en la auditoría de PageSpeed.',
      en: 'The landing page also got lighter in the PageSpeed audit.',
      pt: 'A capa também ficou mais leve na auditoria do PageSpeed.',
    },
  ],
  issues: [112],
  where: {
    view: 'all',
    check: {
      es: 'Abrí cualquier oferta desde Ofertas.',
      en: 'Open any offer from Offers.',
      pt: 'Abra qualquer oferta desde Ofertas.',
    },
  },
}
