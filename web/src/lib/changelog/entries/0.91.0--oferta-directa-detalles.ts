import type { ChangelogEntry } from '../changelog.ts'

/** Ficha directa: tilde de requisitos más legible y aviso de apertura sin caja (#316, #317). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'La ficha directa se lee mejor: tilde de requisitos y aviso de apertura',
    en: 'The direct job page reads better: requirement ticks and opening notice',
    pt: 'A página direta da vaga fica mais legível: tiques dos requisitos e aviso de abertura',
  },
  summary: {
    es: 'En la ficha pública de cada oferta (`/empleo/:id`), la tilde de Requisitos es más grande y con trazo más grueso, y el aviso de inscripciones que todavía no abrieron va plano dentro de la barra fija, sin un rectángulo adentro de otro.',
    en: 'On the public page for each offer (`/empleo/:id`), the Requirements tick is larger and bolder, and the notice for applications that have not opened yet sits flat in the sticky bar, without a box inside another box.',
    pt: 'Na página pública de cada vaga (`/empleo/:id`), o tique dos Requisitos é maior e com traço mais grosso, e o aviso de inscrições que ainda não abriram fica plano dentro da barra fixa, sem uma caixa dentro de outra.',
  },
  notes: [
    {
      es: 'El ícono del tilde pasa a 16 px con trazo grueso dentro de la insignia circular, en claro y oscuro.',
      en: 'The tick icon is now 16 px with a bold stroke inside the circular badge, in light and dark modes.',
      pt: 'O ícone do tique passa a 16 px com traço grosso dentro da insígnia circular, no claro e no escuro.',
    },
    {
      es: 'Cuando las inscripciones todavía no abrieron, la barra fija muestra un aviso con reloj en lugar de un botón deshabilitado; el CTA «Postularme» cuando sí se puede postular queda igual.',
      en: 'When applications have not opened yet, the sticky bar shows a clock notice instead of a disabled button; the “Apply” CTA when applications are open stays the same.',
      pt: 'Quando as inscrições ainda não abriram, a barra fixa mostra um aviso com relógio em vez de um botão desativado; o CTA «Candidate-se» quando já pode se candidatar permanece igual.',
    },
  ],
  issues: [316, 317],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta directa `/empleo/:id` con requisitos y, si es de un llamado que aún no abrió, mirá la barra fija abajo: la tilde se ve clara y el aviso de apertura no tiene un borde adentro de otro.',
      en: 'Open a direct offer `/empleo/:id` with requirements and, if it is a call that has not opened yet, check the sticky bar at the bottom: the tick is clearly visible and the opening notice has no border inside another border.',
      pt: 'Abra uma vaga direta `/empleo/:id` com requisitos e, se for um chamado que ainda não abriu, veja a barra fixa embaixo: o tique fica bem visível e o aviso de abertura não tem uma borda dentro de outra.',
    },
  },
}
