import type { ChangelogEntry } from '../changelog.ts'

/** Ficha directa con las tarjetas en flujo vertical, compactas (#290). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'La ficha directa ordena sus tarjetas en vertical',
    en: 'The direct job page stacks its cards vertically',
    pt: 'A página direta da vaga empilha os cartões na vertical',
  },
  summary: {
    es: 'En la ficha pública de cada oferta (`/empleo/:id`), las tarjetas de cierre y «Dónde se trabaja» van una arriba de la otra, compactas y a lo ancho de la página, en escritorio y en el teléfono.',
    en: 'On the public page for each offer (`/empleo/:id`), the closing and “Where you work” cards are stacked one above the other, compact and full width, on desktop and phone.',
    pt: 'Na página pública de cada vaga (`/empleo/:id`), os cartões de encerramento e «Onde você trabalha» ficam um acima do outro, compactos e na largura da página, no desktop e no celular.',
  },
  notes: [
    {
      es: '«Dónde se trabaja» ocupa el ancho de la columna única con su dirección, horario de atención, botones de mapa y traslado.',
      en: '“Where you work” takes the full width of the single column with its address, opening hours, and map and commute buttons.',
      pt: '«Onde você trabalha» ocupa a largura da coluna única com o endereço, o horário de atendimento e os botões de mapa e deslocamento.',
    },
  ],
  issues: [290],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta directa `/empleo/:id` en escritorio y en el teléfono y mirá las tarjetas de cierre y «Dónde se trabaja» apiladas en una columna.',
      en: 'Open a direct offer `/empleo/:id` on desktop and phone and check the closing and “Where you work” cards stacked in one column.',
      pt: 'Abra uma vaga direta `/empleo/:id` no desktop e no celular e veja os cartões de encerramento e «Onde você trabalha» empilhados em uma coluna.',
    },
  },
}
