import type { ChangelogEntry } from '../changelog.ts'

/** Onboarding: Ether más vivo, alturas animadas, mapa corto, aviso con blur y QR centrado. */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Onboarding más vivo y prolijo: Ether te sigue, alturas que acompañan y el QR centrado',
    en: 'A livelier, tidier onboarding: Ether follows you, heights keep up and the QR is centered',
    pt: 'Onboarding mais vivo e caprichado: a Ether te segue, alturas acompanham e o QR fica centralizado',
  },
  summary: {
    es: 'Ether en el recorrido ahora sigue al mouse, reacciona a clics y a ciertas palabras que escribís, y se mueve en curvas; la tarjeta adapta su alto con animación, el mapa muestra solo los próximos pasos con cuántos faltan, el aviso «Seguí bajando, hay más» es un velo desenfocado y el QR del paso de dispositivos queda centrado.',
    en: 'Ether in the walkthrough now follows the mouse, reacts to clicks and to certain words you type, and moves along curves; the card animates its height, the map shows only the next steps plus how many are left, the “Keep scrolling, there’s more” hint is a blurred veil and the QR in the devices step is centered.',
    pt: 'A Ether no percurso agora segue o mouse, reage a cliques e a certas palavras que você digita, e se move em curvas; o cartão anima sua altura, o mapa mostra só os próximos passos com quantos faltam, o aviso «Continue descendo, tem mais» é um véu desfocado e o QR do passo de dispositivos fica centralizado.',
  },
  notes: [
    {
      es: 'El orbe sigue al puntero con la mirada suavizada mientras el recorrido está abierto, sin frenar clics, teclado ni táctil; un clic cerca del orbe lo hace saltar o guiñar y uno en cualquier otro lado lo inclina hacia ese punto. Las palabras «hola», «gracias», «no sé» o «genial» (y sus pares en inglés y portugués) disparan un gesto una sola vez; con «Reducir movimiento» no hay seguimiento ni gestos. El canvas del orbe tiene más margen para que la animación de encendido, el anillo y el glow no se corten.',
      en: 'The orb follows the pointer with a smoothed gaze while the walkthrough is open, without blocking clicks, keyboard or touch; a click near the orb makes it hop or wink and a click anywhere else leans it toward that point. Words like “hola”, “gracias”, “no sé” or “genial” (and their English and Portuguese pairs) fire a gesture once; under “Reduce motion” there is no tracking or gesture. The orb canvas has more margin so the ignition, ring and glow are not clipped.',
      pt: 'O orbe segue o ponteiro com o olhar suavizado enquanto o percurso está aberto, sem travar cliques, teclado ou toque; um clique perto do orbe o faz pular ou piscar e um clique em qualquer outro lugar o inclina para esse ponto. Palavras como «hola», «gracias», «no sé» ou «genial» (e seus pares em inglês e português) disparam um gesto uma vez; com «Reduzir movimento» não há rastreamento nem gestos. O canvas do orbe tem mais margem para que a animação de acendimento, o anel e o glow não sejam cortados.',
    },
    {
      es: 'El cuerpo de cada paso mide su contenido y se limita al alto del viewport (48svh en teléfono, 58svh en escritorio), animando el cambio de alto entre pasos con los tokens de movimiento; el mapa de pasos muestra los próximos tres desde el actual, los ya vistos como botones compactos con tilde y «Faltan N y estás listo»; el aviso de scroll es un degradado con máscara y blur, con respaldo sin transparencia; y el QR del paso de vincular dispositivos va centrado.',
      en: 'Each step body measures its content and caps it to the viewport height (48svh on phone, 58svh on desktop), animating height changes between steps with the motion tokens; the step map shows the next three from the current one, already seen steps as compact check buttons and “N left and you’re set”; the scroll hint is a gradient with mask and blur, with a no-transparency fallback; and the QR in the device linking step is centered.',
      pt: 'O corpo de cada passo mede seu conteúdo e se limita à altura da viewport (48svh no celular, 58svh no desktop), animando a mudança de altura entre passos com os tokens de movimento; o mapa de passos mostra os próximos três a partir do atual, os já vistos como botões compactos com visto e «Faltam N e você está pronto»; o aviso de rolagem é um degradê com máscara e blur, com reserva sem transparência; e o QR do passo de vincular dispositivos fica centralizado.',
    },
  ],
  issues: [304, 306, 310, 312, 314],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el onboarding (Configuración → Privacidad → «Volver a ver el onboarding»), mové el mouse y hacé clic sobre y fuera del orbe de Ether, escribí «hola» o «gracias» en un campo, pasá de paso y mirá el alto animado, el mapa con los próximos tres y el aviso «Seguí bajando, hay más»; en el paso de dispositivos mostrá el QR y mirá que quede centrado.',
      en: 'Open the onboarding (Settings → Privacy → “Replay onboarding”), move the mouse and click on and away from Ether’s orb, type “hola” or “gracias” in a field, move between steps and check the animated height, the map with the next three and the “Keep scrolling, there’s more” hint; in the devices step show the QR and check it is centered.',
      pt: 'Abra o onboarding (Configurações → Privacidade → «Ver o onboarding de novo»), mova o mouse e clique sobre e fora do orbe da Ether, digite «hola» ou «gracias» em um campo, passe de passo e veja a altura animada, o mapa com os próximos três e o aviso «Continue descendo, tem mais»; no passo de dispositivos mostre o QR e veja que fique centralizado.',
    },
  },
}
