import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Descargá los datos de tu cuenta',
    en: 'Download your account data',
    pt: 'Baixe os dados da sua conta',
  },
  summary: {
    es: 'Con tu contraseña te bajás un archivo con lo que el servidor guarda de tu cuenta.',
    en: 'With your password you download a file with what the server keeps about your account.',
    pt: 'Com sua senha você baixa um arquivo com o que o servidor guarda da sua conta.',
  },
  notes: [
    {
      es: 'Crear una cuenta, de persona o de empresa, pide aceptar los Términos y la Política de Privacidad.',
      en: 'Creating an account, personal or company, asks you to accept the Terms and the Privacy Policy.',
      pt: 'Criar uma conta, pessoal ou de empresa, pede que você aceite os Termos e a Política de Privacidade.',
    },
  ],
  issues: [407, 410],
  where: {
    view: 'settings',
    section: 'cuenta',
    check: {
      es: 'En tu cuenta aparece «Descargar los datos de mi cuenta».',
      en: 'Your account shows “Download my account data”.',
      pt: 'Na sua conta aparece «Baixar os dados da minha conta».',
    },
  },
}
