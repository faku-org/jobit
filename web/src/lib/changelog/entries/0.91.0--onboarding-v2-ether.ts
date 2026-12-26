import type { ChangelogEntry } from '../changelog.ts'

/** Onboarding v2: Ether acompaña el recorrido y comenta cada paso */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Onboarding v2: Ether te acompaña y te va comentando cada paso',
    en: 'Onboarding v2: Ether walks with you and comments on every step',
    pt: 'Onboarding v2: a Ether te acompanha e comenta cada passo',
  },
  summary: {
    es: 'El recorrido de bienvenida ahora tiene a Ether, una guía que se mueve alrededor de la tarjeta y te dice para qué sirve cada pregunta. Reacciona a lo que elegís (estudios, rubros, zonas, el test), te anima si salteás una pregunta y al final te cuenta qué quedó armado. En escritorio hay además un mapa de los pasos a la izquierda, desde donde podés saltar a cualquiera. Ether habla con frases escritas de antemano: no lee tus respuestas en ningún servidor.',
    en: 'The welcome walkthrough now has Ether, a guide that moves around the card and tells you why each question matters. It reacts to what you pick (studies, fields, areas, the test), cheers you on if you skip a question and, at the end, tells you what was set up. On desktop there is also a map of the steps on the left, where you can jump to any of them. Ether speaks in sentences written in advance: it does not read your answers on any server.',
    pt: 'O passo a passo de boas-vindas agora tem a Ether, uma guia que se move ao redor do cartão e explica para que serve cada pergunta. Ela reage ao que você escolhe (estudos, áreas, regiões, o teste), te anima se você pular uma pergunta e no final conta o que ficou montado. No desktop há também um mapa dos passos à esquerda, de onde você pode pular para qualquer um. A Ether fala com frases escritas de antemão: não lê suas respostas em nenhum servidor.',
  },
  notes: [
    {
      es: 'Ether es el orbe de la casa (`components/ether/EtherCompanion.tsx` sobre `@wefaber/orb`, `EtherStage` variante `mesh` con paleta `ether`) con cinco estados: saluda, piensa, señala, celebra y acompaña. Cada ánimo le cambia el estado, la expresión y el gesto, así que se distinguen también con «Reducir movimiento» (el del sistema o el de Preferencias), donde queda quieto. Lo que dice sale de `lib/etherOnboarding.ts`, una función pura (`etherCue`) que elige la frase del diccionario según la pantalla, el paso y lo contestado: es la costura para cambiarla por el asistente real más adelante, sin tocar la pantalla. No hay ninguna llamada de red ni se guarda nada nuevo. La burbuja es muda para el lector de pantalla y el mensaje va en una región `aria-live="polite"` aparte, una vez por cambio; los comentarios sobre respuestas esperan 0,7 s sin cambios para no hablar por cada toque. En escritorio ancho (`xl`) Ether tiene su columna (izquierda en la bienvenida y el alta, derecha en las preguntas) y se mueve entre ellas con `layout`; debajo de `xl` va en una fila sobre la tarjeta con el alto reservado, así nada salta ni tapa un control. Al cambiar de paso el foco va al título.',
      en: 'Ether is the house orb (`components/ether/EtherCompanion.tsx` built on `@wefaber/orb`, `EtherStage` `mesh` variant with the `ether` palette) with five states: greets, thinks, points, celebrates and keeps company. Each mood changes its state, expression and gesture, so they also read apart with “Reduce motion” (the system one or the Preferences one), where it stays still. What it says comes from `lib/etherOnboarding.ts`, a pure function (`etherCue`) that picks the dictionary sentence from the screen, the step and what was answered: it is the seam to swap in the real assistant later without touching the screen. There is no network call and nothing new is stored. The bubble is silent for screen readers and the message goes in a separate `aria-live="polite"` region, once per change; comments on answers wait 0.7 s without changes so it does not speak on every tap. On wide desktop (`xl`) Ether has its own column (left on the welcome and setup, right on the questions) and moves between them with `layout`; below `xl` it sits in a row above the card with its height reserved, so nothing jumps or covers a control. When the step changes, focus goes to the title.',
      pt: 'A Ether é o orbe da casa (`components/ether/EtherCompanion.tsx` sobre `@wefaber/orb`, `EtherStage` variante `mesh` com paleta `ether`) com cinco estados: cumprimenta, pensa, aponta, comemora e acompanha. Cada ânimo muda o estado, a expressão e o gesto, então também se distinguem com «Reduzir movimento» (o do sistema ou o das Preferências), onde fica parada. O que ela diz vem de `lib/etherOnboarding.ts`, uma função pura (`etherCue`) que escolhe a frase do dicionário conforme a tela, o passo e o que foi respondido: é a costura para trocá-la pelo assistente real mais adiante, sem tocar na tela. Não há nenhuma chamada de rede nem se guarda nada novo. O balão é mudo para o leitor de tela e a mensagem vai numa região `aria-live="polite"` à parte, uma vez por mudança; os comentários sobre respostas esperam 0,7 s sem mudanças para não falar a cada toque. No desktop largo (`xl`) a Ether tem sua coluna (esquerda nas boas-vindas e no início, direita nas perguntas) e se move entre elas com `layout`; abaixo de `xl` fica numa linha acima do cartão com a altura reservada, assim nada pula nem cobre um controle. Ao mudar de passo o foco vai para o título.',
    },
    {
      es: 'Interno: el mapa de pasos (`StepMap`) es una navegación con botones y `aria-current="step"`; saltar a otro paso no toca lo contestado. Se agregan pruebas de selección de frases por paso y estado, paridad es/en/pt y largo máximo, región `aria-live`, mapa y modo quieto.',
      en: 'Internal: the step map (`StepMap`) is a navigation made of buttons with `aria-current="step"`; jumping to another step does not touch what was answered. Tests are added for sentence selection per step and state, es/en/pt parity and maximum length, the `aria-live` region, the map and the still mode.',
      pt: 'Interno: o mapa de passos (`StepMap`) é uma navegação com botões e `aria-current="step"`; pular para outro passo não mexe no que foi respondido. Entram testes de seleção de frases por passo e estado, paridade es/en/pt e tamanho máximo, a região `aria-live`, o mapa e o modo parado.',
    },
  ],
  issues: [272],
  where: {
    view: 'settings',
    section: 'privacidad',
    check: {
      es: 'Abrí Configuración → Privacidad y tocá «Empezar el recorrido» en «Volver a ver el onboarding» (no borra nada). Mirá a Ether en la bienvenida, contestá o salteá una pregunta y fijate cómo te comenta; en escritorio probá el mapa de la izquierda.',
      en: 'Open Settings → Privacy and tap “Start the walkthrough” under “Replay onboarding” (it erases nothing). Watch Ether on the welcome, answer or skip a question and see how it comments; on desktop try the map on the left.',
      pt: 'Abra Configurações → Privacidade e toque em «Começar o percurso» em «Ver o onboarding de novo» (não apaga nada). Veja a Ether nas boas-vindas, responda ou pule uma pergunta e veja como ela comenta; no desktop teste o mapa da esquerda.',
    },
  },
}
