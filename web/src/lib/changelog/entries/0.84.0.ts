import type { ChangelogEntry } from '../changelog.ts'

/** v0.84.0 · Clave generada sola y segura, .env.example ordenado, READMEs al día */
export const entry: ChangelogEntry = {
  version: '0.84.0',
  audience: 'internal',
  date: '2026-12-13',
  title: {
    es: 'La clave de cifrado se genera sola y segura al arrancar',
    en: 'The encryption key is generated automatically and safely at startup',
    pt: 'A chave de criptografia é gerada automaticamente com segurança na inicialização',
  },
  summary: {
    es: 'Arranque local y de producción sin paso manual para la clave: la API la genera solo con la base vacía de datos cifrados y se niega a arrancar si faltaba la clave de datos existentes. .env.example ordenado por workspace y READMEs al día, con `/ready` real para el deploy.',
    en: 'Local and production startup with no manual step for the key: the API generates it only when the database has no encrypted data yet and refuses to start if the key for existing data is missing. Tidied per-workspace .env.example files and up-to-date READMEs, with a real `/ready` for deploys.',
    pt: 'Inicialização local e de produção sem etapa manual para a chave: a API a gera apenas quando o banco não tem dados criptografados e se recusa a iniciar se faltava a chave de dados existentes. Arquivos .env.example organizados por workspace e READMEs atualizados, com um `/ready` real para o deploy.',
  },
  notes: [
    {
      es: 'Interno: el formato es el de siempre (32 bytes en base64, base64url o hex de 64; `api/src/crypto.ts`). Nuevo `api/src/secret-key.ts`: al arrancar de verdad, si el archivo configurado o el default junto a la base falta y ninguna columna cifrada (admins, users, user_sync, company_accounts, company_ai, applications, application_messages) tiene datos, se genera con escritura atómica (temporal + link, 0600) y una línea de log sin la clave; nunca sobrescribe una existente. Si hay ciphertext y la clave falta, es inválida o no descifra una muestra, no arranca y apunta al respaldo en `docs/database.md`. `bun run --cwd api key:check` verifica sin generar nada. En producción la unidad ya apunta a `/srv/jobit/data/secret.key` y el rsync excluye `data/`, así que el deploy no la toca. Se agregó `GET /ready` (base + clave, 503 con `checks` si no) y el workflow de deploy y nginx lo usan; `/health` queda como "proceso vivo". Los `.env.example` de raíz, api, web, worker y mcp se reescribieron agrupados (faltaban pagos dLocal, LOG_LEVEL, CONTENT_FILE, WEB_ROOT, SUPPORT_URL, GSC_SERVICE_ACCOUNT_JSON, las JOBIT_TREG_* y más) y `api/src/env-example.test.ts` falla si el código lee una variable sin ejemplo o viceversa. READMEs de raíz, api, web, worker, mcp, deploy y docs actualizados (#186).',
      en: 'Internal: the format is unchanged (32 bytes in base64, base64url or 64-char hex; `api/src/crypto.ts`). New `api/src/secret-key.ts`: on a real start, if the configured file or the default next to the database is missing and no encrypted column (admins, users, user_sync, company_accounts, company_ai, applications, application_messages) holds data, it is generated atomically (temp + link, 0600) with one log line and no key in it; an existing key is never overwritten. If ciphertext exists and the key is missing, invalid or does not decrypt a sample, startup is refused pointing to the backup in `docs/database.md`. `bun run --cwd api key:check` verifies without generating anything. In production the unit already points at `/srv/jobit/data/secret.key` and rsync excludes `data/`, so deploys never touch it. Added `GET /ready` (database + key, 503 with `checks` otherwise); the deploy workflow and nginx now use it, and `/health` remains "process alive". The root, api, web, worker and mcp `.env.example` files were rewritten grouped by area (dLocal payments, LOG_LEVEL, CONTENT_FILE, WEB_ROOT, SUPPORT_URL, GSC_SERVICE_ACCOUNT_JSON, JOBIT_TREG_* and more were missing) and `api/src/env-example.test.ts` fails if code reads a variable with no example or vice versa. Root, api, web, worker, mcp, deploy and docs READMEs updated (#186).',
      pt: 'Interno: o formato é o mesmo (32 bytes em base64, base64url ou hex de 64 caracteres; `api/src/crypto.ts`). Novo `api/src/secret-key.ts`: numa inicialização real, se o arquivo configurado ou o padrão ao lado do banco faltar e nenhuma coluna criptografada (admins, users, user_sync, company_accounts, company_ai, applications, application_messages) tiver dados, a chave é gerada atomicamente (temporário + link, 0600) com uma linha de log sem a chave; uma chave existente nunca é sobrescrita. Se houver ciphertext e a chave faltar, for inválida ou não descifrar uma amostra, a inicialização é recusada apontando para o backup em `docs/database.md`. `bun run --cwd api key:check` verifica sem gerar nada. Em produção a unidade já aponta para `/srv/jobit/data/secret.key` e o rsync exclui `data/`, então o deploy nunca a toca. Adicionado `GET /ready` (banco + chave, 503 com `checks` caso contrário); o workflow de deploy e o nginx agora o usam, e `/health` continua sendo "processo vivo". Os arquivos `.env.example` de raiz, api, web, worker e mcp foram reescritos agrupados (faltavam pagamentos dLocal, LOG_LEVEL, CONTENT_FILE, WEB_ROOT, SUPPORT_URL, GSC_SERVICE_ACCOUNT_JSON, JOBIT_TREG_* e mais) e `api/src/env-example.test.ts` falha se o código lê uma variável sem exemplo ou vice-versa. READMEs de raiz, api, web, worker, mcp, deploy e docs atualizados (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Interno, sin cambio visible: con `bun run dev` la API genera `data/secret.key` sola en el primer arranque, y `curl /ready` responde listo con base y clave.',
      en: 'Internal, no visible change: with `bun run dev` the API generates `data/secret.key` by itself on first start, and `curl /ready` answers ready with database and key.',
      pt: 'Interno, sem mudança visível: com `bun run dev` a API gera `data/secret.key` sozinha na primeira inicialização, e `curl /ready` responde pronto com banco e chave.',
    },
  },
}
