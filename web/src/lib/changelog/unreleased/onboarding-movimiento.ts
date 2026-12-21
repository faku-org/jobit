import type { ChangelogFragment } from '../changelog.ts'

/** Onboarding: Ether sigue al mouse y viaja en arco, alto animado, mapa corto, aviso con blur y QR centrado (#304, #306, #310, #312, #314). */
export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'Onboarding más vivo: Ether te sigue, el alto se anima y el QR va centrado',
    en: 'A livelier onboarding: Ether follows you, the height animates and the QR is centered',
    pt: 'Onboarding mais vivo: a Ether te segue, a altura anima e o QR fica centralizado',
  },
  summary: {
    es: 'En el recorrido de bienvenida Ether mira y se inclina hacia el mouse, reacciona a los clics y a algunas palabras que escribís, y viaja entre columnas en arco. La tarjeta cambia de alto con animación, el mapa muestra los próximos pasos y cuántos faltan, el aviso «Seguí bajando» es un velo difuminado y el QR de dispositivos queda centrado.',
    en: 'In the welcome walkthrough Ether looks and leans toward the mouse, reacts to clicks and to some words you type, and travels between columns along an arc. The card changes height with an animation, the map shows the next steps and how many are left, the “Keep scrolling” hint is a blurred veil and the device QR is centered.',
    pt: 'No passo a passo de boas-vindas a Ether olha e se inclina para o mouse, reage aos cliques e a algumas palavras que você digita, e viaja entre colunas em arco. O cartão muda de altura com animação, o mapa mostra os próximos passos e quantos faltam, o aviso «Continue descendo» é um véu desfocado e o QR de dispositivos fica centralizado.',
  },
  notes: [
    {
      es: 'Ether: sigue al mouse con la mirada y una inclinación suave, hace un gesto al tocar el orbe, un `nod` al tocar un control y reacciona a saludos, gracias, risas, «primer empleo», sueldo, dudas y nervios (es, en, pt). Lo escrito se lee en el momento y no se guarda. Con «Reducir movimiento» queda quieta.',
      en: 'Ether follows the mouse with its gaze and a soft lean, makes a gesture when you tap the orb, a `nod` when you tap a control, and reacts to greetings, thanks, laughs, “first job”, salary, doubts and nerves (es, en, pt). What you type is read on the spot and never stored. With “Reduce motion” it stays still.',
      pt: 'A Ether segue o mouse com o olhar e uma inclinação suave, faz um gesto ao tocar o orbe, um `nod` ao tocar um controle e reage a saudações, obrigado, risadas, «primeiro emprego», salário, dúvidas e nervos (es, en, pt). O que você digita é lido na hora e não é guardado. Com «Reduzir movimento» fica parada.',
    },
    {
      es: 'El canvas del orbe pasa de 1,5 a 2 veces el cuerpo para que el encendido no se corte en el borde.',
      en: 'The orb canvas goes from 1.5 to 2 times the body so the ignition is not cut at the edge.',
      pt: 'O canvas do orbe passa de 1,5 para 2 vezes o corpo para que a ignição não seja cortada na borda.',
    },
    {
      es: 'Interno: `EtherCompanion` gana `interactive`; `EtherGuide` reemplaza `layout="position"` por un arco (`arcOffset`, `orbPathTransition`); `StepBody` anima `height` con `stepHeightTransition`; `StepMap` usa `mapWindow`; `.scroll-more` en `index.css`; `DeviceSyncSection` recibe `centered`; hook `useQuietMotion`; `lib/etherWords.ts`.',
      en: 'Internal: `EtherCompanion` gains `interactive`; `EtherGuide` swaps `layout="position"` for an arc (`arcOffset`, `orbPathTransition`); `StepBody` animates `height` with `stepHeightTransition`; `StepMap` uses `mapWindow`; `.scroll-more` in `index.css`; `DeviceSyncSection` takes `centered`; `useQuietMotion` hook; `lib/etherWords.ts`.',
      pt: 'Interno: `EtherCompanion` ganha `interactive`; `EtherGuide` troca `layout="position"` por um arco (`arcOffset`, `orbPathTransition`); `StepBody` anima `height` com `stepHeightTransition`; `StepMap` usa `mapWindow`; `.scroll-more` em `index.css`; `DeviceSyncSection` recebe `centered`; hook `useQuietMotion`; `lib/etherWords.ts`.',
    },
  ],
  issues: [304, 306, 310, 312, 314],
  where: {
    view: 'all',
    check: {
      es: 'Abrí `?dev=onboarding`: mové el mouse (Ether mira y se inclina), tocá el orbe, escribí «hola» o «jaja» en un campo, avanzá de paso (el alto se anima y el mapa muestra 3 pasos y «Faltan N y estás listo»), mirá el aviso «Seguí bajando» y, en «Traé tus datos de otro dispositivo», mostrá el QR: va centrado.',
      en: 'Open `?dev=onboarding`: move the mouse (Ether looks and leans), tap the orb, type “hello” or “haha” in a field, go to the next step (the height animates and the map shows 3 steps and “N left and you are done”), look at the “Keep scrolling” hint and, on “Bring your data from another device”, show the QR: it is centered.',
      pt: 'Abra `?dev=onboarding`: mova o mouse (a Ether olha e se inclina), toque o orbe, digite «oi» ou «kkk» num campo, avance de passo (a altura anima e o mapa mostra 3 passos e «Faltam N e você está pronto»), veja o aviso «Continue descendo» e, em «Traga seus dados de outro dispositivo», mostre o QR: fica centralizado.',
    },
  },
}
