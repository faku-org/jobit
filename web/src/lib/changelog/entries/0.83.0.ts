import type { ChangelogEntry } from '../changelog.ts'

/** v0.83.0 · Selector de color propio, destacados como pills y nav sin scrollbar */
export const entry: ChangelogEntry = {
  version: '0.83.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'El color de marca se elige en JobIt, con los colores de tu logo',
    en: 'The brand color is picked inside JobIt, with your logo colors',
    pt: 'A cor da marca se escolhe no JobIt, com as cores do seu logo',
  },
  summary: {
    es: 'El selector de color del panel de empresa ya no abre el del sistema operativo: es propio (área de saturación y brillo, tono, hex y sugerencias tomadas del logo y el banner, con teclado completo), los destacados se escriben como pills que se quitan una a una, y la navegación de áreas del panel ya no dibuja su scrollbar.',
    en: 'The company panel color picker no longer opens the operating system one: it is built-in (saturation/brightness area, hue, hex and suggestions taken from the logo and banner, with full keyboard support), highlights are typed as removable pills, and the panel area navigation no longer draws its scrollbar.',
    pt: 'O seletor de cor do painel da empresa não abre mais o do sistema operacional: é próprio (área de saturação e brilho, tom, hex e sugestões do logo e do banner, com teclado completo), os destaques viram pílulas removíveis e a navegação de áreas do painel não desenha mais sua barra de rolagem.',
  },
  notes: [
    {
      es: 'Interno: en Identidad, el `input[type=color]` (selector del sistema) se reemplazó por `BrandColorPicker` (`web/src/empresas/settings/`): área SV y deslizador de tono con puntero y teclado (flechas de a 1, Shift de a 10, roles `slider` con valores anunciados), campo hex y «Colores de tu marca» extraídos en el navegador del logo y el banner con canvas y `extractDominantColors` (descarta casi transparentes y fondos casi blancos/negros); si una imagen no carga, no aporta sugerencias. La fila del color alinea disparador, hex y «Sin color» a la misma altura de campo (`h-10.5`). Los destacados son `HighlightTags`: Enter, coma o pegar «a, b, c» crea pills con × (Backspace con el campo vacío quita la última), conservando el formato `string[]` y la validación de hasta 3 de 24 caracteres. La nav de áreas (`Settings.tsx`) usa la utilidad `no-scrollbar` existente, con desvanecidos en los bordes cuando hay desborde y el área activa siempre a la vista  (#186). Debajo del campo va además una vista previa en vivo de la tarjeta del directorio, espejada de la tarjeta real (banner o resplandor del color, logo o inicial, nombre y bajada), y la fila del color quedó alineada al mismo alto y borde (el `mt-1.5` del estilo de campo bajaba el input hex unos píxeles).',
      en: 'Internal: in Identity, the `input[type=color]` (system picker) was replaced by `BrandColorPicker` (`web/src/empresas/settings/`): an SV area and hue slider with pointer and keyboard (arrows step by 1, Shift by 10, `slider` roles with announced values), a hex field and “Your brand colors” extracted in the browser from the logo and banner via canvas and `extractDominantColors` (near-transparent and near-white/near-black backgrounds are ignored); an image that fails to load simply contributes no suggestions. The color row aligns trigger, hex and “No color” to the same field height (`h-10.5`). Highlights are now `HighlightTags`: Enter, a comma or pasting “a, b, c” creates pills with an × (Backspace on an empty field removes the last one), keeping the `string[]` format and the up-to-3, 24-character validation. The area nav (`Settings.tsx`) uses the existing `no-scrollbar` utility, with edge fades when it overflows and the active area always kept in view  (#186). Below the field there is also a live preview of the directory card, mirroring the real card (banner or color glow, logo or initial, name and tagline), and the color row is now aligned to the same height and edges (the field style’s `mt-1.5` pushed the hex input down a few pixels).',
      pt: 'Interno: em Identidade, o `input[type=color]` (seletor do sistema) foi substituído por `BrandColorPicker` (`web/src/empresas/settings/`): área SV e deslizador de tom com ponteiro e teclado (setas de 1 em 1, Shift de 10 em 10, papéis `slider` com valores anunciados), campo hex e “As cores da sua marca” extraídas no navegador do logo e do banner com canvas e `extractDominantColors` (quase transparentes e fundos quase brancos/pretos são ignorados); se uma imagem não carregar, ela não contribui com sugestões. A linha da cor alinha gatilho, hex e “Sem cor” à mesma altura de campo (`h-10.5`). Os destaques agora são `HighlightTags`: Enter, vírgula ou colar “a, b, c” cria pílulas com × (Backspace com o campo vazio remove a última), mantendo o formato `string[]` e a validação de até 3 de 24 caracteres. A navegação de áreas (`Settings.tsx`) usa a utilidade `no-scrollbar` existente, com desvanecimentos nas bordas quando transborda e a área ativa sempre visível  (#186). Abaixo do campo há também uma prévia ao vivo do cartão do diretório, espelhando o cartão real (banner ou brilho da cor, logo ou inicial, nome e descrição), e a fileira da cor ficou alinhada à mesma altura e bordas (o `mt-1.5` do estilo de campo empurrava o input hex alguns pixels para baixo).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En el panel de empresa, Identidad: abrir el selector de color (los colores del logo aparecen si hay logo o banner), escribir destacados con Enter o comas y quitarlos con la × o Backspace, y deslizar la fila de áreas en el teléfono sin que se vea la scrollbar.',
      en: 'In the company panel, Identity: open the color picker (logo colors appear when there is a logo or banner), type highlights with Enter or commas and remove them with the × or Backspace, and slide the area row on the phone with no visible scrollbar.',
      pt: 'No painel da empresa, Identidade: abrir o seletor de cor (as cores do logo aparecem quando há logo ou banner), escrever destaques com Enter ou vírgulas e removê-los com o × ou Backspace, e deslizar a fileira de áreas no celular sem barra de rolagem visível.',
    },
  },
}
