import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.1 · Panel de empresas: errores con su mensaje real */
export const entry: ChangelogEntry = {
  version: '0.64.1',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'El panel de empresas dice qué salió mal',
    en: 'The company panel says what went wrong',
    pt: 'O painel de empresas diz o que deu errado',
  },
  summary: {
    es: 'Al entrar o dar de alta una empresa, una contraseña o un código del segundo paso equivocados ya no aparecen como "sesión vencida": se muestra el motivo real, y solo una sesión vencida de verdad te devuelve al ingreso.',
    en: 'When signing in or registering a company, a wrong password or second-step code no longer shows up as "session expired": the real reason is shown, and only a genuinely expired session sends you back to sign in.',
    pt: 'Ao entrar ou cadastrar uma empresa, uma senha ou um código da segunda etapa errados já não aparecem como "sessão expirada": aparece o motivo real, e só uma sessão expirada de verdade leva você de volta ao login.',
  },
  notes: [
    {
      es: 'Interno: `api/.env.example` aclara que `ADMIN_INSECURE_COOKIES` también cubre las cookies de empresas, y la API avisa al arrancar si falta `JOBIT_SECRET_KEY` para el alta.',
      en: 'Internal: `api/.env.example` clarifies that `ADMIN_INSECURE_COOKIES` also covers the company cookies, and the API warns on startup when `JOBIT_SECRET_KEY` is missing for registration.',
      pt: 'Interno: `api/.env.example` esclarece que `ADMIN_INSECURE_COOKIES` também cobre os cookies de empresas, e a API avisa ao iniciar se falta `JOBIT_SECRET_KEY` para o cadastro.',
    },
  ],
  issues: [185],
  where: {
    view: 'all',
    check: {
      es: 'En /empresas, entrar con una contraseña equivocada muestra "empresa o contraseña incorrectos" y un código mal muestra "código incorrecto".',
      en: 'On /empresas, signing in with a wrong password shows "empresa o contraseña incorrectos" and a wrong code shows "código incorrecto".',
      pt: 'Em /empresas, entrar com uma senha errada mostra "empresa o contraseña incorrectos" e um código errado mostra "código incorrecto".',
    },
  },
}
