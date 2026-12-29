import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'La clave de cifrado puede salir de la API',
    en: 'The encryption key can move out of the API',
    pt: 'A chave de criptografia pode sair da API',
  },
  summary: {
    es: 'Un servicio aparte guarda la clave y descifra de a un dato, con tope. Se aplica a mano en el servidor.',
    en: 'A separate service holds the key and decrypts one item at a time, with limits. Applied by hand on the server.',
    pt: 'Um serviço separado guarda a chave e descriptografa um dado por vez, com limite. Aplicado à mão no servidor.',
  },
  notes: [
    {
      es: 'cambiar.sh --revisar-claves, --claves y --volver-claves. No cambia ningún dato.',
      en: 'cambiar.sh --revisar-claves, --claves and --volver-claves. No data changes.',
      pt: 'cambiar.sh --revisar-claves, --claves e --volver-claves. Nenhum dado muda.',
    },
    {
      es: 'Lo que no se puede descifrar ahora da error; antes se omitía sin avisar.',
      en: 'Anything that cannot be decrypted is now an error; before it was silently skipped.',
      pt: 'O que não pode ser descriptografado agora dá erro; antes era omitido sem aviso.',
    },
  ],
  issues: [444],
  where: {
    view: 'changelog',
    check: {
      es: 'La entrada aparece en el panel de administración.',
      en: 'The entry shows up in the admin panel.',
      pt: 'A entrada aparece no painel de administração.',
    },
  },
}
