import type { ChangelogEntry } from '../changelog.ts'

/** v0.70.0 · Configuración en cuatro grupos, con tarjetas claras */
export const entry: ChangelogEntry = {
  version: '0.70.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Configuración ordenada en cuatro grupos, con tarjetas claras',
    en: 'Settings organised into four groups, with light cards',
    pt: 'Configurações organizadas em quatro grupos, com cartões claros',
  },
  summary: {
    es: 'Las dos filas de pestañas (cuatro arriba y trece del perfil abajo) se reemplazaron por cuatro grupos: Sobre vos, Qué buscás, Autoconocimiento y Cuenta y privacidad. Cada sección es ahora una tarjeta clara, en una sola columna y con scroll normal, y Apariencia, Idioma y Accesibilidad quedaron al final de Cuenta y privacidad, bajo «Esta app». En escritorio hay un índice fijo a la izquierda con los grupos y las tarjetas de cada uno; en el teléfono, una fila de cuatro pestañas.',
    en: 'The two rows of tabs (four on top and thirteen for the profile below) were replaced by four groups: About you, What you look for, Self-knowledge and Account and privacy. Each section is now a light card in a single column with normal scrolling, and Appearance, Language and Accessibility moved to the end of Account and privacy, under "This app". On desktop there is a sticky index on the left with the groups and each group’s cards; on phones, a row of four tabs.',
    pt: 'As duas fileiras de abas (quatro em cima e treze do perfil embaixo) foram trocadas por quatro grupos: Sobre você, O que você busca, Autoconhecimento e Conta e privacidade. Cada seção agora é um cartão claro, numa só coluna e com rolagem normal, e Aparência, Idioma e Acessibilidade ficaram no fim de Conta e privacidade, sob «Este app». No computador há um índice fixo à esquerda com os grupos e os cartões de cada um; no celular, uma fileira de quatro abas.',
  },
  notes: [
    {
      es: 'Los enlaces de antes siguen funcionando: `#cv`, `#fuentes`, `#tema`, `#escala`, `#preferencias`, `#apariencia`, `#idioma` y `#accesibilidad` abren el grupo que contiene esa tarjeta y la traen a la vista; también se puede nombrar un grupo (`#que-buscas`). El QR para vincular otro dispositivo sigue cayendo en Dispositivos.',
      en: 'Old links keep working: `#cv`, `#fuentes`, `#tema`, `#escala`, `#preferencias`, `#apariencia`, `#idioma` and `#accesibilidad` open the group that holds that card and scroll it into view; a group can also be named (`#que-buscas`). The QR to link another device still lands on Devices.',
      pt: 'Os links antigos continuam funcionando: `#cv`, `#fuentes`, `#tema`, `#escala`, `#preferencias`, `#apariencia`, `#idioma` e `#accesibilidad` abrem o grupo que contém esse cartão e o trazem à vista; também é possível nomear um grupo (`#que-buscas`). O QR para vincular outro dispositivo continua caindo em Dispositivos.',
    },
    {
      es: 'Interno: se quitó el reparto en columnas sin scroll (`configBlocks.ts`, `--config-blocks`). Los controles del perfil, pensados para la isla oscura, toman sus colores de tarjeta clara con el scope `.on-card` (`index.css`), sin duplicar componentes; el texto se mantiene en AA.',
      en: 'Internal: the no-scroll column layout (`configBlocks.ts`, `--config-blocks`) is gone. The profile controls, built for the dark island, take their light-card colours from the `.on-card` scope (`index.css`) without duplicating components; text stays AA.',
      pt: 'Interno: saiu a divisão em colunas sem rolagem (`configBlocks.ts`, `--config-blocks`). Os controles do perfil, pensados para a ilha escura, pegam as cores de cartão claro pelo escopo `.on-card` (`index.css`), sem duplicar componentes; o texto continua AA.',
    },
  ],
  issues: [186],
  where: {
    view: 'settings',
    section: 'perfil',
    check: {
      es: 'En ?view=settings hay cuatro grupos (índice a la izquierda en escritorio, pestañas en el teléfono), cada sección es una tarjeta clara en una columna y Apariencia, Idioma y Accesibilidad están al final de Cuenta y privacidad.',
      en: 'On ?view=settings there are four groups (index on the left on desktop, tabs on phones), each section is a light card in one column, and Appearance, Language and Accessibility sit at the end of Account and privacy.',
      pt: 'Em ?view=settings há quatro grupos (índice à esquerda no computador, abas no celular), cada seção é um cartão claro numa coluna, e Aparência, Idioma e Acessibilidade ficam no fim de Conta e privacidade.',
    },
  },
}
