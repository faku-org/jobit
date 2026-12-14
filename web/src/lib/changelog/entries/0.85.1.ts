import type { ChangelogEntry } from '../changelog.ts'
/** v0.85.1 · La clave de cifrado se genera aunque la carpeta de datos ya exista */
export const entry: ChangelogEntry = {
  version: '0.85.1',
  audience: 'internal',
  date: '2026-12-13',
  title: {
    es: 'La clave de cifrado se genera aunque la carpeta de datos ya exista',
    en: 'The encryption key is generated even when the data folder already exists',
    pt: 'A chave de criptografia é gerada mesmo quando a pasta de dados já existe',
  },
  summary: {
    es: "Con `JOBIT_SECRET_KEY_FILE=../data/secret.key` y la carpeta `data/` ya creada, la API no arrancaba en Windows: el `mkdir` recursivo sobre la ruta relativa con `..` tiraba EEXIST («file already exists, mkdir '..\\data'») y bloqueaba `bun dev`. Ahora la ruta de la clave (y la de la base y los uploads donde se derivan) se resuelve a absoluta antes de tocar el disco, y las carpetas solo se crean si faltan: un EEXIST con la carpeta ya presente deja de ser un error.",
    en: 'With `JOBIT_SECRET_KEY_FILE=../data/secret.key` and the `data/` folder already created, the API would not start on Windows: the recursive `mkdir` on the relative path with `..` threw EEXIST (“file already exists, mkdir ‘..\\data’”) and blocked `bun dev`. The key path (and the database and uploads paths where they are derived) is now resolved to an absolute path before touching disk, and folders are only created when missing: an EEXIST with the folder already present is no longer an error.',
    pt: 'Com `JOBIT_SECRET_KEY_FILE=../data/secret.key` e a pasta `data/` já criada, a API não iniciava no Windows: o `mkdir` recursivo no caminho relativo com `..` lançava EEXIST (“file already exists, mkdir ‘..\\data’”) e bloqueava o `bun dev`. Agora o caminho da chave (e os da base e dos uploads onde são derivados) é resolvido para um caminho absoluto antes de tocar o disco, e as pastas só são criadas quando faltam: um EEXIST com a pasta já presente deixa de ser erro.',
  },
  notes: [
    {
      es: 'Interno: `resolveSecretKey` devuelve la ruta absoluta (explícita o junto a la base) y `writeKeyAtomically` resuelve de nuevo antes de escribir; el mismo endurecimiento (ruta absoluta + crear solo si falta + tolerar EEXIST si la carpeta existe) se aplicó al `mkdir` de `db.ts` y al de `media.ts`. Test nuevo en `secret-key.test.ts` con layout `api/` + `../data/secret.key` preexistente (#186).',
      en: 'Internal: `resolveSecretKey` returns the absolute path (explicit or next to the database) and `writeKeyAtomically` resolves again before writing; the same hardening (absolute path + create only if missing + tolerate EEXIST when the folder exists) was applied to the `mkdir` in `db.ts` and `media.ts`. New test in `secret-key.test.ts` with an `api/` + pre-existing `../data/secret.key` layout (#186).',
      pt: 'Interno: `resolveSecretKey` retorna o caminho absoluto (explícito ou junto à base) e `writeKeyAtomically` resolve de novo antes de escrever; o mesmo reforço (caminho absoluto + criar só se faltar + tolerar EEXIST quando a pasta existe) foi aplicado ao `mkdir` de `db.ts` e ao de `media.ts`. Novo teste em `secret-key.test.ts` com layout `api/` + `../data/secret.key` preexistente (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Con `data/` ya creada y sin `secret.key`, `bun dev` arranca: la API genera la clave en `data/secret.key` y `/ready` responde 200 con `secretKey: true`.',
      en: 'With `data/` already created and no `secret.key`, `bun dev` starts: the API generates the key at `data/secret.key` and `/ready` responds 200 with `secretKey: true`.',
      pt: 'Com `data/` já criada e sem `secret.key`, o `bun dev` inicia: a API gera a chave em `data/secret.key` e `/ready` responde 200 com `secretKey: true`.',
    },
  },
}
