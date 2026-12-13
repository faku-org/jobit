import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.4 · El logo de la isla también va en squircle en el teléfono */
export const entry: ChangelogEntry = {
  version: '0.64.4',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'El logo de JobIt toma la misma curva que el resto en el teléfono',
    en: 'The JobIt logo takes the same curve as everything else on the phone',
    pt: 'O logo do JobIt ganha a mesma curva que o resto no celular',
  },
  summary: {
    es: 'En el teléfono las esquinas de la app son squircle, la curva de iOS, pero el logo de la isla seguía siendo un círculo. Ahora es un ícono de app con la misma curva. En la computadora no cambia.',
    en: 'On the phone the app’s corners are squircles, the iOS curve, but the logo in the island was still a circle. Now it is an app icon with the same curve. On a computer nothing changes.',
    pt: 'No celular os cantos do app são squircle, a curva do iOS, mas o logo da ilha continuava sendo um círculo. Agora é um ícone de app com a mesma curva. No computador nada muda.',
  },
  notes: [
    {
      es: 'Círculos y píldoras siguen redondos en el teléfono; el logo es la única excepción, porque es un ícono de app.',
      en: 'Circles and pills stay round on the phone; the logo is the only exception, because it is an app icon.',
      pt: 'Círculos e pílulas continuam redondos no celular; o logo é a única exceção, porque é um ícone de app.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En el teléfono, mirá el logo arriba a la izquierda en la isla: tiene la forma de un ícono de app, no la de un círculo.',
      en: 'On the phone, look at the logo at the top left of the island: it has the shape of an app icon, not a circle.',
      pt: 'No celular, olhe o logo no canto superior esquerdo da ilha: tem a forma de um ícone de app, não de um círculo.',
    },
  },
}
