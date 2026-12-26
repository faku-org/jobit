import type { ChangelogEntry } from '../changelog.ts'

/** Las versiones pasan a numerarse por release, una sola vez y sin saltos. */
export const entry: ChangelogEntry = {
  version: '0.90.0',
  date: '2026-12-20',
  audience: 'internal',
  title: {
    es: 'Las versiones se numeran por release, de a un paso y sin saltos',
    en: 'Versions are numbered per release, one step at a time, with no jumps',
    pt: 'As versões são numeradas por release, um passo por vez e sem saltos',
  },
  summary: {
    es: 'Cambia cómo se numera JobIt: los PR ya no eligen versión ni tocan package.json. Cada PR agrega un fragmento sin número y bun run release asigna la próxima versión secuencial desde la última publicada, agrupando todo lo pendiente. El próximo release parte de 0.89.0 y sale como 0.90.0, sin huecos ni saltos.',
    en: 'How JobIt is numbered changes: PRs no longer pick a version or touch package.json. Each PR adds an unnumbered fragment and bun run release assigns the next sequential version after the last published one, grouping everything pending. The next release starts from 0.89.0 and ships as 0.90.0, with no gaps or jumps.',
    pt: 'Muda como o JobIt é numerado: os PR não escolhem mais a versão nem tocam o package.json. Cada PR adiciona um fragmento sem número e bun run release atribui a próxima versão sequencial após a última publicada, agrupando tudo o que está pendente. O próximo release parte de 0.89.0 e sai como 0.90.0, sem lacunas nem saltos.',
  },
  notes: [
    {
      es: 'Las entradas nuevas van en web/src/lib/changelog/unreleased/<slug>.ts como ChangelogEntry, sin version ni date; bun run changelog:new <slug> arma el archivo. bun run release (o --patch para un hotfix) calcula el próximo número desde package.json en un solo paso, estampa los fragmentos con versión y fecha, los mueve a entries/<versión>--<slug>.ts y actualiza released.json y package.json; no acepta versiones escritas a mano. El check rechaza saltos o desfases: package.json tiene que coincidir con la última versión publicada y las versiones publicadas desde 0.89.0 avanzan de a una. Se migraron las entradas sin publicar 0.90.1–0.98.0 a fragmentos y package.json volvió a la última versión segura publicada, 0.89.0.',
      en: 'New entries live in web/src/lib/changelog/unreleased/<slug>.ts as a ChangelogEntry, with no version or date; bun run changelog:new <slug> scaffolds the file. bun run release (or --patch for a hotfix) computes the next number from package.json in a single step, stamps fragments with version and date, moves them to entries/<version>--<slug>.ts and updates released.json and package.json; it does not accept hand-written versions. The check rejects jumps or drift: package.json must match the last published version and published versions since 0.89.0 advance one step at a time. Unpublished entries 0.90.1–0.98.0 were migrated to fragments and package.json returned to the last safe published version, 0.89.0.',
      pt: 'As entradas novas ficam em web/src/lib/changelog/unreleased/<slug>.ts como ChangelogEntry, sem version nem date; bun run changelog:new <slug> cria o arquivo. bun run release (ou --patch para um hotfix) calcula o próximo número a partir do package.json em um único passo, estampa os fragmentos com versão e data, move-os para entries/<versão>--<slug>.ts e atualiza released.json e package.json; não aceita versões escritas à mão. O check rejeita saltos ou desfasagens: package.json precisa coincidir com a última versão publicada e as versões publicadas desde 0.89.0 avançam de um em um. As entradas não publicadas 0.90.1–0.98.0 foram migradas para fragmentos e o package.json voltou à última versão segura publicada, 0.89.0.',
    },
  ],
  issues: [275],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré bun run check: las entradas sin publicar se muestran como 0.90.0 y package.json coincide con la última versión publicada, 0.89.0.',
      en: 'Run bun run check: unpublished entries show as 0.90.0 and package.json matches the last published version, 0.89.0.',
      pt: 'Rode bun run check: as entradas não publicadas aparecem como 0.90.0 e o package.json coincide com a última versão publicada, 0.89.0.',
    },
  },
}
