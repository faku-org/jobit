import type { ChangelogEntry } from '../changelog.ts'

/** v0.74.0 · Los correos de JobIt salen con plantilla de marca */
export const entry: ChangelogEntry = {
  version: '0.74.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Los correos de JobIt ahora salen con plantilla de marca',
    en: 'JobIt mails now go out with a branded template',
    pt: 'Os e-mails do JobIt agora saem com modelo de marca',
  },
  summary: {
    es: 'Todos los correos de JobIt —códigos de confirmación, verificación de correos de empresa, recuperación de acceso, cambio de contraseña, alertas de ofertas y avisos de administración— salen ahora con una misma plantilla: logo y marca arriba, tarjeta con el contenido, botón de acción (con la dirección escrita debajo, para quien no ve botones) y pie que explica por qué llegó el correo. Los colores son los de siempre, resueltos a valores literales porque los clientes de correo no conocen las variables de la app. El código de confirmación de cuenta ya no viaja en el asunto: va grande en el cuerpo, listo para copiar (#186).',
    en: 'Every JobIt mail —account confirmation codes, company email verification, access recovery, password change, offer alerts and admin notices— now goes out with one shared template: logo and brand up top, a card with the content, an action button (with the address also written below it, for clients that don’t show buttons) and a footer explaining why the mail arrived. The colors are the usual ones, resolved to literal values because mail clients don’t know the app’s variables. The account confirmation code no longer travels in the subject: it goes big in the body, ready to copy (#186).',
    pt: 'Todos os e-mails do JobIt —códigos de confirmação, verificação de e-mails da empresa, recuperação de acesso, troca de senha, alertas de ofertas e avisos de administração— agora saem com um mesmo modelo: logo e marca no topo, um cartão com o conteúdo, um botão de ação (com o endereço também escrito abaixo, para quem não vê botões) e um rodapé que explica por que o e-mail chegou. As cores são as de sempre, resolvidas para valores literais porque os clientes de e-mail não conhecem as variáveis do app. O código de confirmação da conta já não vai no assunto: vai grande no corpo, pronto para copiar (#186).',
  },
  notes: [
    {
      es: 'Interno: las plantillas se arman en `api/src/mail-layout.ts` (`renderMail`, `codeMail`, `linkMail`) desde bloques tipados, en HTML en tablas con estilos en línea y en texto plano en paralelo. Todo valor dinámico —nombre de la empresa, título de la oferta— se escapa antes de entrar al HTML, y los botones solo aceptan URL `http(s)`. Hay una vista previa local de cada plantilla con `bun run --cwd api mail:preview` (#186).',
      en: 'Internal: templates are built in `api/src/mail-layout.ts` (`renderMail`, `codeMail`, `linkMail`) from typed blocks, as table-based HTML with inline styles and a parallel plain-text version. Every dynamic value —company name, offer title— is escaped before it enters the HTML, and buttons only accept `http(s)` URLs. There is a local preview of every template with `bun run --cwd api mail:preview` (#186).',
      pt: 'Interno: os modelos são montados em `api/src/mail-layout.ts` (`renderMail`, `codeMail`, `linkMail`) a partir de blocos tipados, em HTML em tabelas com estilos em linha e em texto simples em paralelo. Todo valor dinâmico —nome da empresa, título da vaga— é escapado antes de entrar no HTML, e os botões só aceitam URLs `http(s)`. Há uma prévia local de cada modelo com `bun run --cwd api mail:preview` (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Sin cambios en la pantalla: se ven en la bandeja de entrada, con logo, tarjeta, botón y pie de cada correo. Con `bun run --cwd api mail:preview` se generan las muestras en `api/.mail-preview/` para abrirlas en el navegador.',
      en: 'No screen changes: they show up in the inbox, with each mail’s logo, card, button and footer. `bun run --cwd api mail:preview` generates the samples in `api/.mail-preview/` to open in the browser.',
      pt: 'Sem mudanças na tela: aparecem na caixa de entrada, com logo, cartão, botão e rodapé de cada e-mail. Com `bun run --cwd api mail:preview` geram-se as amostras em `api/.mail-preview/` para abrir no navegador.',
    },
  },
}
