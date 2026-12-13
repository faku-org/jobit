import type { ChangelogEntry } from '../changelog.ts'

/** v0.87.1 · Los campos de crear cuenta y entrar vuelven a verse en el tema claro */
export const entry: ChangelogEntry = {
  version: '0.87.1',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'Crear cuenta y entrar: los campos vuelven a verse en el tema claro',
    en: 'Create account and sign in: the fields show up again in the light theme',
    pt: 'Criar conta e entrar: os campos voltam a aparecer no tema claro',
  },
  summary: {
    es: 'En el tema claro, la ventana de crear cuenta, entrar y recuperar el acceso mostraba el título y el texto de ayuda pero no los campos: eran blancos sobre el fondo blanco de la ventana, y no se podía escribir lo que no se veía. Ahora el usuario, la contraseña y el correo se ven, con su borde y su texto, en claro y en oscuro.',
    en: 'In the light theme, the create account, sign in and recover access window showed the title and the help text but not the fields: they were white on the window’s white background, and you cannot type into what you cannot see. Now the username, password and email show up, with their border and text, in light and dark.',
    pt: 'No tema claro, a janela de criar conta, entrar e recuperar o acesso mostrava o título e o texto de ajuda, mas não os campos: eram brancos sobre o fundo branco da janela, e não dá para digitar no que não se vê. Agora o usuário, a senha e o e-mail aparecem, com borda e texto, no claro e no escuro.',
  },
  notes: [
    {
      es: 'Interno: los controles de cuenta (`controls.ts`) piden sus colores a los tonos `onpanel`, pensados para la isla oscura. La sección dentro de Configuración los leía bien porque su tarjeta lleva `.on-card`; el diálogo va en un portal, no hereda ese scope y era blanco sobre blanco. Se le puso `.on-card` y `controls.test.ts` falla si un archivo de cuenta mezcla `onpanel` con una superficie clara sin el scope. No venía de #230: el diálogo y los tokens son idénticos antes y después.',
      en: 'Internal: the account controls (`controls.ts`) take their colors from the `onpanel` tones, made for the dark island. The section inside Settings read them fine because its card carries `.on-card`; the dialog lives in a portal, does not inherit that scope and was white on white. It now has `.on-card`, and `controls.test.ts` fails if an account file mixes `onpanel` with a light surface without the scope. It did not come from #230: the dialog and the tokens are identical before and after.',
      pt: 'Interno: os controles de conta (`controls.ts`) pegam as cores dos tons `onpanel`, pensados para a ilha escura. A seção dentro de Configurações os lia bem porque seu cartão leva `.on-card`; o diálogo vai num portal, não herda esse escopo e era branco sobre branco. Agora tem `.on-card`, e `controls.test.ts` falha se um arquivo de conta mistura `onpanel` com uma superfície clara sem o escopo. Não veio do #230: o diálogo e os tokens são idênticos antes e depois.',
    },
  ],
  issues: [186],
  where: {
    view: 'settings',
    section: 'cuenta',
    check: {
      es: 'En el tema claro, en Configuración → Cuenta y privacidad, tocá «Crear cuenta»: se ven el usuario, el nombre visible, la contraseña y el correo; probalo también en oscuro.',
      en: 'In the light theme, in Settings → Account and privacy, tap “Create account”: the username, visible name, password and email show; try it in dark too.',
      pt: 'No tema claro, em Configurações → Conta e privacidade, toque em “Criar conta”: o usuário, o nome visível, a senha e o e-mail aparecem; teste no escuro também.',
    },
  },
}
