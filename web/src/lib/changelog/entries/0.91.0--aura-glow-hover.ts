import type { ChangelogEntry } from '../changelog.ts'

/** El aura al hover: el borde se diluye y asoma el cometa; al salir vuelve con un glow (#296). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'El aura responde al puntero: el borde se diluye y vuelve con un glow',
    en: 'The aura follows your pointer: the border fades out and comes back with a glow',
    pt: 'A aura responde ao ponteiro: a borda se dilui e volta com um brilho',
  },
  summary: {
    es: 'En las ofertas que calzan con vos y en el calce de cada oferta, el borde ya no cambia de golpe al pasar el puntero: se diluye suave y aparece la luz que recorre el contorno con su cola. Al salir, el borde vuelve con un fundido y un resplandor que se apaga de a poco. En el teléfono la luz sigue activa sola, y con «Reducir movimiento» el borde queda entero y quieto.',
    en: 'On the offers that match you and on each offer’s fit card, the border no longer switches abruptly when you hover: it fades out smoothly and the light that runs along the edge appears with its tail. When you leave, the border comes back with a fade and a glow that dies down slowly. On phones the light stays active by itself, and with “Reduce motion” the border stays whole and still.',
    pt: 'Nas vagas que combinam com você e no encaixe de cada vaga, a borda não muda mais de repente ao passar o ponteiro: ela se dilui suavemente e aparece a luz que percorre o contorno com sua cauda. Ao sair, a borda volta com um fade e um brilho que se apaga aos poucos. No celular a luz fica ativa sozinha, e com “Reduzir movimento” a borda fica inteira e parada.',
  },
  notes: [
    {
      es: 'Interno: `theme.css` registra `--aura-rest` (1 = anillo, 0 = cometa) y `--aura-glow` (opacidad del halo); el anillo y el cometa se pintan siempre en dos capas y se reparte la opacidad con `color-mix`, así que `--aura-gradient` desapareció. Entrada 260 ms, salida 640 ms (anillo) y 1,2 s (glow). Sin box-shadow nuevos.',
      en: 'Internal: `theme.css` registers `--aura-rest` (1 = ring, 0 = comet) and `--aura-glow` (halo opacity); the ring and the comet are always painted as two layers and the opacity is shared with `color-mix`, so `--aura-gradient` is gone. 260 ms in, 640 ms (ring) and 1.2 s (glow) out. No new box-shadows.',
      pt: 'Interno: `theme.css` registra `--aura-rest` (1 = anel, 0 = cometa) e `--aura-glow` (opacidade do halo); o anel e o cometa são sempre pintados em duas camadas e a opacidade é repartida com `color-mix`, então `--aura-gradient` sumiu. Entrada de 260 ms, saída de 640 ms (anel) e 1,2 s (glow). Sem box-shadow novos.',
    },
  ],
  issues: [296],
  where: {
    view: 'all',
    check: {
      es: 'En Ofertas, pasá el puntero por una tarjeta «Para vos»: el borde se diluye y gira la luz; sacalo y el borde vuelve con un resplandor que se apaga. Probalo también en el calce de una oferta abierta.',
      en: 'In Offers, hover a “For you” card: the border fades and the light runs around it; move away and the border returns with a glow that dies down. Try it on the fit card of an open offer too.',
      pt: 'Em Vagas, passe o ponteiro por um cartão «Para você»: a borda se dilui e a luz gira; saia e a borda volta com um brilho que se apaga. Teste também no encaixe de uma vaga aberta.',
    },
  },
}
