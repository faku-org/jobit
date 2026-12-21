import type { ChangelogEntry } from '../changelog.ts'

/** Auditoría de calidad y slop en limpio, paridad con kit y TypeScript 7.1 (#247). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'internal',
  title: {
    es: 'Auditoría en limpio, componentes de kit al día y TypeScript 7.1',
    en: 'Clean audit, up-to-date kit components and TypeScript 7.1',
    pt: 'Auditoria limpa, componentes do kit em dia e TypeScript 7.1',
  },
  summary: {
    es: '`audit` quedó en 0 (calidad 100, slop 0): se corrigieron los 8 hallazgos de accesibilidad y los avisos reales de slop, las excepciones de diseño viven en `wefaber-slop.config.ts`, los componentes compartidos con `wefaber/kit` se alinearon y el repo pasó a TypeScript ~7.1.2.',
    en: '`audit` is now at 0 (quality 100, slop 0): the 8 accessibility findings and the real slop tells were fixed, design exceptions live in `wefaber-slop.config.ts`, the components shared with `wefaber/kit` were aligned and the repo moved to TypeScript ~7.1.2.',
    pt: 'O `audit` ficou em 0 (qualidade 100, slop 0): os 8 achados de acessibilidade e os avisos reais de slop foram corrigidos, as exceções de design ficam em `wefaber-slop.config.ts`, os componentes compartilhados com o `wefaber/kit` foram alinhados e o repositório passou para TypeScript ~7.1.2.',
  },
  notes: [
    {
      es: 'Interno: fondos de modales que cerraban con `onClick` en un `div` pasaron a botones hermanos con nombre accesible (`FeedbackDetail`, `SearchField`, `AnnotateEditor`, `FeedbackTool`); textos de 10 px subieron a 11 px (`.foot-beta`, `.isl-beta`, preheader del correo); `--color-accent` es el rol canónico de texto AA en `theme.css` y `--color-link` lo reexporta.',
      en: 'Internal: modal backdrops that closed via `onClick` on a `div` became sibling buttons with an accessible name (`FeedbackDetail`, `SearchField`, `AnnotateEditor`, `FeedbackTool`); 10 px text moved to 11 px (`.foot-beta`, `.isl-beta`, email preheader); `--color-accent` is the canonical AA text role in `theme.css` and `--color-link` re-exports it.',
      pt: 'Interno: fundos de modais que fechavam com `onClick` em uma `div` viraram botões irmãos com nome acessível (`FeedbackDetail`, `SearchField`, `AnnotateEditor`, `FeedbackTool`); textos de 10 px subiram para 11 px (`.foot-beta`, `.isl-beta`, preheader do e-mail); `--color-accent` é o papel canônico de texto AA em `theme.css` e `--color-link` o reexporta.',
    },
    {
      es: 'Interno: se quitaron los lavados radiales del directorio (`.dir-glow` y `.dir-wash` pasan a tono plano) y la franja izquierda de `.rich h3`; `wefaber-slop.config.ts` silencia con motivo el vidrio, los gradientes que codifican valor y las grillas funcionales, y CI corre `@wefaber/slop@0.6.0` sobre todo el repo con `--max-slop 15`.',
      en: 'Internal: the directory radial washes were removed (`.dir-glow` and `.dir-wash` become flat tone) along with the left stripe on `.rich h3`; `wefaber-slop.config.ts` mutes frosted glass, value-encoding gradients and functional grids with a reason, and CI runs `@wefaber/slop@0.6.0` on the whole repo with `--max-slop 15`.',
      pt: 'Interno: os lavados radiais do diretório foram removidos (`.dir-glow` e `.dir-wash` passam a tom plano) e a faixa esquerda de `.rich h3` também; `wefaber-slop.config.ts` silencia com motivo o vidro, os gradientes que codificam valor e as grades funcionais, e o CI roda `@wefaber/slop@0.6.0` no repositório todo com `--max-slop 15`.',
    },
    {
      es: 'Interno: `SectionTransition` ahora también desvanece la sección saliente (`AnimatePresence` modo `wait`) y `BackToTop` acepta `right` como en kit; `@wefaber/orb` sigue en 0.9.2. TypeScript sube de `~6.0.3`/`~6.0.2` a `~7.1.2` en raíz y web con `bun.lock` actualizado, sin cambios de tsconfig: `typecheck`, `build` y tests pasan.',
      en: 'Internal: `SectionTransition` now also fades the outgoing section (`AnimatePresence` in `wait` mode) and `BackToTop` accepts `right` like kit; `@wefaber/orb` stays at 0.9.2. TypeScript moves from `~6.0.3`/`~6.0.2` to `~7.1.2` at root and web with `bun.lock` updated and no tsconfig changes: `typecheck`, `build` and tests pass.',
      pt: 'Interno: `SectionTransition` agora também esmaece a seção que sai (`AnimatePresence` no modo `wait`) e `BackToTop` aceita `right` como no kit; `@wefaber/orb` continua em 0.9.2. TypeScript sobe de `~6.0.3`/`~6.0.2` para `~7.1.2` na raiz e em web com `bun.lock` atualizado e sem mudanças de tsconfig: `typecheck`, `build` e testes passam.',
    },
  ],
  issues: [247],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `audit .` en la raíz: debe dar `Audit: 0/100, clean` (calidad 100, slop 0); cambiá de sección en el tablero y mirá que la saliente se desvanezca.',
      en: 'Run `audit .` at the root: it should print `Audit: 0/100, clean` (quality 100, slop 0); switch sections in the dashboard and check that the outgoing one fades out.',
      pt: 'Rode `audit .` na raiz: deve dar `Audit: 0/100, clean` (qualidade 100, slop 0); troque de seção no painel e veja a seção que sai esmaecer.',
    },
  },
}
