import type { ChangelogEntry } from '../changelog.ts'

/** v0.50.0 · Comparar guardadas, barra móvil y mapa del mercado */
export const entry: ChangelogEntry = {
  version: '0.50.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Comparar guardadas, barra móvil y mapa del mercado',
    en: 'Compare saved offers, mobile bar and market map',
    pt: 'Comparar guardadas, barra no celular e mapa do mercado',
  },
  summary: {
    es: 'En Guardadas elegís de 2 a 4 ofertas y las ves lado a lado con lo que te queda por mes. En el teléfono hay una barra abajo para cambiar de lista y un botón de filtros siempre a mano. Mercado suma un mapa de calor por departamento y se filtra por rubro.',
    en: 'In Saved you pick 2 to 4 offers and see them side by side with what you take home each month. On phones there is a bottom bar to switch lists and a filter button always within reach. Market adds a heat map by department and can be filtered by category.',
    pt: 'Em Guardadas você escolhe de 2 a 4 ofertas e as vê lado a lado com o que sobra por mês. No celular há uma barra embaixo para trocar de lista e um botão de filtros sempre à mão. Mercado ganha um mapa de calor por departamento e filtra por área.',
  },
  notes: [
    {
      es: 'El aura ahora tiene el trazo parejo en las esquinas y forma de squircle. Servicios queda oculto hasta encenderlo con VITE_SERVICES_ENABLED en el build.',
      en: 'The aura now has an even stroke at the corners and a squircle shape. Services stay hidden until enabled with VITE_SERVICES_ENABLED at build time.',
      pt: 'A aura agora tem o traço uniforme nos cantos e formato squircle. Serviços ficam ocultos até serem ligados com VITE_SERVICES_ENABLED no build.',
    },
    {
      es: 'La torta de rubros muestra el dato de la tajada bajo el puntero, y la tendencia diaria el del punto más cercano. El mapa usa geometría de geoBoundaries (ODbL, OpenStreetMap), embebida: no pide nada afuera.',
      en: 'The category donut shows the slice under the pointer, and the daily trend the nearest point. The map uses geoBoundaries geometry (ODbL, OpenStreetMap), embedded: it requests nothing from outside.',
      pt: 'A rosca de áreas mostra a fatia sob o ponteiro, e a tendência diária o ponto mais próximo. O mapa usa geometria do geoBoundaries (ODbL, OpenStreetMap), embutida: não pede nada de fora.',
    },
  ],
  issues: [163],
  where: {
    view: 'saved',
    check: {
      es: 'Guardá dos ofertas con sueldo, tocá Comparar, elegí las dos y abrí la comparación. Después mirá Mercado → Zonas.',
      en: 'Save two offers with a salary, tap Compare, pick both and open the comparison. Then look at Market → Zones.',
      pt: 'Guarde duas ofertas com salário, toque em Comparar, escolha as duas e abra a comparação. Depois veja Mercado → Zonas.',
    },
  },
}
