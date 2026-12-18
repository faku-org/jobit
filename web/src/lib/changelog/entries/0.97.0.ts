import type { ChangelogEntry } from '../changelog.ts'

/** v0.97.0 · CI sin warnings de lint en `useAutosave` y test de retención aislado */
export const entry: ChangelogEntry = {
  version: '0.97.0',
  audience: 'internal',
  date: '2026-12-18',
  title: {
    es: 'CI más limpio: autosave sin warnings de lint y retención en runner limpio',
    en: 'Cleaner CI: autosave without lint warnings and retention on a clean runner',
    pt: 'CI mais limpo: autosave sem warnings de lint e retenção em runner limpo',
  },
  summary: {
    es: '`useAutosave` deja de acceder a refs durante el render y de tener dependencias incompletas en el efecto; `api/src/retention.test.ts` crea la carpeta `data/` antes de escribir, que faltaba en un checkout limpio de CI; y los workflows pasan a `actions/checkout@v5` para sacar el aviso de Node.js 20 deprecado.',
    en: '`useAutosave` stops accessing refs during render and has complete effect dependencies; `api/src/retention.test.ts` creates the `data/` folder before writing, which was missing on a clean CI checkout; and the workflows move to `actions/checkout@v5` to drop the deprecated Node.js 20 warning.',
    pt: '`useAutosave` deixa de acessar refs durante o render e de ter dependências incompletas no efeito; `api/src/retention.test.ts` cria a pasta `data/` antes de escrever, que faltava em um checkout limpo de CI; e os workflows passam para `actions/checkout@v5` para remover o aviso de Node.js 20 obsoleto.',
  },
  notes: [
    {
      es: 'Interno: los refs de `useAutosave` se actualizan en efectos y el efecto principal usa `valueRef.current`, sin warnings de `react/refs` ni `exhaustive-deps`. Los warnings restantes de oxlint son preexistentes en develop y se limpian aparte.',
      en: 'Internal: `useAutosave` refs are updated in effects and the main effect uses `valueRef.current`, without `react/refs` or `exhaustive-deps` warnings. Remaining oxlint warnings are pre-existing in develop and are cleaned separately.',
      pt: 'Interno: os refs de `useAutosave` são atualizados em efeitos e o efeito principal usa `valueRef.current`, sem warnings de `react/refs` nem `exhaustive-deps`. Os warnings restantes do oxlint são preexistentes no develop e serão limpos à parte.',
    },
  ],
  issues: [241],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `bun run check` y `bun run lint`: no debe haber warnings nuevos por este cambio y el job de CI pasa en un clon sin carpeta `data/`.',
      en: 'Run `bun run check` and `bun run lint`: there must be no new warnings from this change and the CI job passes on a clone without a `data/` folder.',
      pt: 'Rode `bun run check` e `bun run lint`: não deve haver warnings novos desta mudança e o job de CI passa em um clone sem a pasta `data/`.',
    },
  },
}
