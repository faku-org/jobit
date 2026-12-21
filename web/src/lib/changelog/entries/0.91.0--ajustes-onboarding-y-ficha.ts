import type { ChangelogEntry } from '../changelog.ts'

/** Onboarding con el orbe de Ether y la ficha directa más prolija (#290, #291). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Onboarding con el orbe nuevo de Ether y la ficha directa más prolija',
    en: 'Onboarding with Ether’s new orb and a tidier direct job page',
    pt: 'Onboarding com o novo orbe da Ether e a página direta mais cuidada',
  },
  summary: {
    es: 'El onboarding usa el orbe nuevo de Ether y ordena sus espacios y controles; en la ficha pública de cada oferta, la tarjeta «Cierre» ya no se estira.',
    en: 'The onboarding uses Ether’s new orb and tidies up its spacing and controls; on the public page for each offer, the “Closing” card no longer stretches.',
    pt: 'O onboarding usa o novo orbe da Ether e organiza seus espaços e controles; na página pública de cada vaga, o cartão «Encerramento» não se estica mais.',
  },
  notes: [
    {
      es: 'El orbe de Ether en el onboarding ahora es el de la casa (`@wefaber/orb`, variante `mesh`), con los gestos de saluda, piensa, señala, celebra y acompaña, y se queda quieto con «Reducir movimiento». La burbuja se ancla abajo del espacio reservado, «Saltar» y «Atrás» se alinean con el texto, el aviso «Seguí bajando, hay más» ya no tapa controles y las tarjetas comparten padding y toques de 44 px; en el teléfono el recorrido respeta las áreas seguras.',
      en: 'Ether’s orb in the onboarding is now the house one (`@wefaber/orb`, `mesh` variant), with the greets, thinks, points, celebrates and keeps-company gestures, and stays still under “Reduce motion”. The bubble sits at the bottom of the reserved space, “Skip” and “Back” line up with the text, the “Keep scrolling, there’s more” hint no longer covers controls, and cards share padding and 44 px touch targets; on phones the walkthrough respects the safe areas.',
      pt: 'O orbe da Ether no onboarding agora é o da casa (`@wefaber/orb`, variante `mesh`), com os gestos de cumprimenta, pensa, aponta, comemora e acompanha, e fica parado com «Reduzir movimento». O balão fica embaixo do espaço reservado, «Pular» e «Voltar» se alinham com o texto, o aviso «Continue rolando, tem mais» não cobre mais controles e os cartões compartilham padding e toques de 44 px; no celular o percurso respeita as áreas seguras.',
    },
    {
      es: 'En la ficha pública de cada oferta (`/empleo/:id`), la tarjeta «Cierre» mide lo suyo en vez de estirarse al alto de «Dónde se trabaja».',
      en: 'On the public page for each offer (`/empleo/:id`), the “Closing” card now keeps its own height instead of stretching to match “Where you work”.',
      pt: 'Na página pública de cada vaga (`/empleo/:id`), o cartão «Encerramento» mantém a própria altura em vez de se esticar como «Onde você trabalha».',
    },
    {
      es: 'Interno: el onboarding usa el orbe de Ether de `@wefaber/orb` (dependencias `@wefaber/orb`, `animejs` y `@webgpu/types` en `web`); `audit` queda en verde (slop 48, 8 hallazgos bajo el gate) con `wefaber-quality.config.ts` para la deuda previa y se corrigen los avisos de slop de ruido (100dvh, un comentario con métrica inventada, frases de negación, un anillo y los esqueletos de carga). La píldora dev «Páginas» se oculta sobre el onboarding.',
      en: 'Internal: the onboarding loads Ether’s stage from `@wefaber/orb` (`@wefaber/orb`, `animejs` and `@webgpu/types` dependencies in `web`); `audit` is green (slop 48, 8 findings under the gate) with `wefaber-quality.config.ts` for prior debt, and the noisy slop findings are fixed (100dvh, a comment with an invented metric, negation sentences, a ring and the loading skeletons). The dev “Páginas” pill hides over the onboarding.',
      pt: 'Interno: o onboarding carrega a isla da Ether de `@wefaber/orb` (dependências `@wefaber/orb`, `animejs` e `@webgpu/types` em `web`); `audit` fica verde (slop 48, 8 achados abaixo do gate) com `wefaber-quality.config.ts` para a dívida prévia e são corrigidos os avisos de slop de ruído (100dvh, um comentário com métrica inventada, frases de negação, um anel e os esqueletos de carregamento). A pílula dev «Páginas» fica oculta sobre o onboarding.',
    },
  ],
  issues: [290, 291],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el onboarding (Configuración → Privacidad → «Volver a ver el onboarding»), mirá el orbe de Ether y los espacios en escritorio y teléfono; abrí una oferta directa `/empleo/:id` y mirá la tarjeta «Cierre».',
      en: 'Open the onboarding (Settings → Privacy → “Replay onboarding”), check Ether’s orb and spacing on desktop and phone; open a direct offer `/empleo/:id` and check the “Closing” card.',
      pt: 'Abra o onboarding (Configurações → Privacidade → «Ver o onboarding de novo»), veja o orbe da Ether e os espaços no desktop e no celular; abra uma vaga direta `/empleo/:id` e veja o cartão «Encerramento».',
    },
  },
}
