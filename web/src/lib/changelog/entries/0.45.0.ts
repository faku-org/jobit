import type { ChangelogEntry } from '../changelog.ts'

/** v0.45.0 · La cuenta, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.45.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'La cuenta, en tres idiomas',
    en: 'The account, in three languages',
    pt: 'A conta, em três idiomas',
  },
  summary: {
    es: 'Crear la cuenta, entrar, recuperar el acceso, cambiar la contraseña, el email, el segundo paso y el borrado se leen en español, inglés o portugués. El alta embebida en Servicios también.',
    en: 'Creating the account, signing in, recovering access, changing the password, the email, the second step and deleting read in Spanish, English or Portuguese. The sign-up embedded in Services too.',
    pt: 'Criar a conta, entrar, recuperar o acesso, trocar a senha, o e-mail, a segunda etapa e o apagamento se leem em espanhol, inglês ou português. O cadastro embutido em Serviços também.',
  },
  notes: [
    {
      es: 'Las reglas de la contraseña llevan su clave del diccionario; el panel de empresas sigue leyendo su texto en español hasta que esa zona se migre.',
      en: 'The password rules carry their dictionary key; the company panel still reads their Spanish text until that area is migrated.',
      pt: 'As regras da senha levam sua chave do dicionário; o painel de empresas continua lendo o texto em espanhol até que essa área seja migrada.',
    },
  ],
  issues: [148],
  where: {
    view: 'settings',
    section: 'cuenta',
    check: {
      es: 'Abrí Cuenta sin sesión y mirá las tres puertas; después creá una y recorré el modal.',
      en: 'Open Account with no session and look at the three doors; then create one and go through the dialog.',
      pt: 'Abra Conta sem sessão e veja as três portas; depois crie uma e percorra o diálogo.',
    },
  },
}
