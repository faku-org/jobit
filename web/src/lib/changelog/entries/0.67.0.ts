import type { ChangelogEntry } from '../changelog.ts'

/** v0.67.0 · La lista de ofertas: primer empleo primero y menos pantalla ocupada */
export const entry: ChangelogEntry = {
  version: '0.67.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'La lista empieza por las ofertas de primer empleo',
    en: 'The list now starts with first-job offers',
    pt: 'A lista começa pelas vagas de primeiro emprego',
  },
  summary: {
    es: 'Sin perfil cargado, las ofertas que no piden experiencia y las junior aparecen primero, y los llamados muy especializados bajan en la lista. En escritorio quedan a la vista solo Rubro, Departamento y Sin experiencia, con el resto tras «Más filtros». En el teléfono las tarjetas son más cortas y al llegar al final la lista sigue sola, sin tener que tocar «Ver más».',
    en: 'With no profile loaded, offers that ask for no experience and junior ones come first, and highly specialised calls move down the list. On desktop only Industry, Department and No experience stay visible, with the rest behind “More filters”. On phones the cards are shorter and reaching the end of the list loads the next page on its own, with no need to tap “See more”.',
    pt: 'Sem perfil carregado, as vagas que não pedem experiência e as juniores aparecem primeiro, e as chamadas muito especializadas descem na lista. No computador ficam visíveis só Área, Departamento e Sem experiência, com o resto atrás de “Mais filtros”. No telefone os cartões são mais curtos e, ao chegar ao fim da lista, a página seguinte carrega sozinha, sem precisar tocar em “Ver mais”.',
  },
  notes: [
    {
      es: 'El orden sin perfil es un orden nuevo de la API («primer empleo»): sin experiencia y pasantías suman, los años pedidos, el nivel senior y los estudios universitarios restan, y los cargos académicos o médicos especializados de los llamados públicos restan más. Con perfil, el orden por encaje y el de Guardadas no cambian; el filtro Estado sigue ordenando por fecha de cierre.',
      en: 'The no-profile order is a new API order (“first job”): no-experience and internships add points, years asked for, senior level and university studies subtract, and specialised academic or medical public-sector posts subtract more. With a profile, fit ordering and Saved order are unchanged; the Public sector filter still sorts by closing date.',
      pt: 'A ordem sem perfil é uma ordem nova da API (“primeiro emprego”): sem experiência e estágios somam, os anos pedidos, o nível sênior e os estudos universitários subtraem, e os cargos acadêmicos ou médicos especializados das chamadas públicas subtraem mais. Com perfil, a ordem por encaixe e a de Salvas não mudam; o filtro Setor público continua ordenando pela data de encerramento.',
    },
    {
      es: 'Interno: el centinela de scroll vive en la lista y el botón «Ver más ofertas» queda visible como respaldo; la paginación de la API y el tope de tarjetas animadas no cambian.',
      en: 'Internal: the scroll sentinel lives in the list and the “See more offers” button stays visible as a fallback; API pagination and the cap on animated cards are unchanged.',
      pt: 'Interno: o sentinela de rolagem vive na lista e o botão “Ver mais vagas” continua visível como reserva; a paginação da API e o limite de cartões animados não mudam.',
    },
  ],
  issues: [93, 166, 186],
  where: {
    view: 'all',
    check: {
      es: 'Sin perfil, la lista abre con ofertas sin experiencia o junior y no con llamados públicos especializados; en escritorio se ve una sola fila de filtros con «Más filtros», y al bajar hasta el final la página siguiente llega sola.',
      en: 'With no profile, the list opens with no-experience or junior offers rather than specialised public calls; on desktop there is a single row of filters plus “More filters”, and scrolling to the end brings the next page on its own.',
      pt: 'Sem perfil, a lista abre com vagas sem experiência ou juniores e não com chamadas públicas especializadas; no computador vê-se uma única fileira de filtros com “Mais filtros”, e ao descer até o fim a página seguinte chega sozinha.',
    },
  },
}
