import type { ChangelogEntry } from '../changelog.ts'

/** v0.85.2 · El changelog separa lo público de lo interno, y lo interno sale de la app */
export const entry: ChangelogEntry = {
  version: '0.85.2',
  audience: 'internal',
  date: '2026-12-13',
  title: {
    es: 'Las entradas internas del changelog dejan de mostrarse en público',
    en: 'Internal changelog entries no longer show up in public',
    pt: 'As entradas internas do changelog não aparecem mais em público',
  },
  summary: {
    es: 'Cada entrada declara su audiencia (`public` o `internal`, obligatorio): las internas —setup, claves, despliegue, documentación y panel de administración— ya no salen en Novedades, en el punto de novedades ni en el bundle de la app, y las notas «Interno:» de las entradas públicas tampoco. En `/admin` quedan todas, con la marca «Interno».',
    en: 'Every entry declares its audience (`public` or `internal`, required): internal ones — setup, keys, deploys, docs and the admin panel — no longer appear in News, in the news dot or in the app bundle, and neither do the “Internal:” notes of public entries. In `/admin` they all remain, tagged “Internal”.',
    pt: 'Cada entrada declara sua audiência (`public` ou `internal`, obrigatório): as internas —configuração, chaves, deploys, documentação e painel de administração— não aparecem mais em Novidades, no ponto de novidades nem no bundle do app, e caem também as notas “Interno:” das entradas públicas. Em `/admin` ficam todas, com a marca “Interno”.',
  },
  notes: [
    {
      es: 'Interno: `ChangelogEntry.audience` es obligatorio y la prueba del changelog falla si una entrada no elige o si una interna entra al índice público. El generador (`bun run changelog`) emite dos índices: `index.ts` con todas (solo `/admin` y pruebas) y `public.ts` con solo las públicas, que es el que importa la app, así el texto interno ni siquiera viaja en el JS público. `entriesSince` descarta las internas (punto y chip «Nuevo») y `publicNotes` oculta las notas con prefijo «Interno:» en las entradas públicas.',
      en: 'Internal: `ChangelogEntry.audience` is required and the changelog test fails if an entry does not choose or if an internal one lands in the public index. The generator (`bun run changelog`) emits two indexes: `index.ts` with everything (only `/admin` and tests) and `public.ts` with only the public entries, which is what the app imports, so internal text does not even travel in the public JS. `entriesSince` drops internal entries (dot and “New” chip) and `publicNotes` hides notes prefixed “Internal:” on public entries.',
      pt: 'Interno: `ChangelogEntry.audience` é obrigatório e o teste do changelog falha se uma entrada não escolhe ou se uma interna entra no índice público. O gerador (`bun run changelog`) emite dois índices: `index.ts` com todas (só `/admin` e testes) e `public.ts` só com as públicas, que é o que o app importa, então o texto interno nem viaja no JS público. `entriesSince` descarta as internas (ponto e chip “Novo”) e `publicNotes` oculta as notas com prefixo “Interno:” nas entradas públicas.',
    },
    {
      es: 'Interno: clasificadas las 67 entradas existentes. Internas: v0.35.0 (roadmap, solo documentación), v0.42.0 (infra del changelog), v0.54.0 y v0.55.0 (nginx y borde de Cloudflare, sin cambio en la app), v0.64.3 (Ctrl+C en desarrollo), v0.64.5 (el despliegue preserva el correo), v0.71.0 (cuentas del panel de administración), v0.72.0 (proveedor de correo y logs), v0.73.0 (Cloudflare Access en `/admin`), v0.84.0 (clave de cifrado, `.env.example` y READMEs), v0.85.0 (métricas de `/admin`) y v0.85.1 (la clave aunque la carpeta exista). El resto queda público; sus notas «Interno:» se ocultan en público y se ven en `/admin`. Sin changelog en el sitemap, feeds, páginas del servidor ni MCP: no había otra superficie que filtrar.',
      en: 'Internal: classified all 67 existing entries. Internal: v0.35.0 (roadmap, docs only), v0.42.0 (changelog infra), v0.54.0 and v0.55.0 (nginx and the Cloudflare edge, no app change), v0.64.3 (Ctrl+C in development), v0.64.5 (deploys preserve mail config), v0.71.0 (admin panel accounts), v0.72.0 (mail provider and logs), v0.73.0 (Cloudflare Access on `/admin`), v0.84.0 (encryption key, `.env.example` files and READMEs), v0.85.0 (`/admin` metrics) and v0.85.1 (the key even when the folder exists). Everything else stays public; its “Internal:” notes are hidden in public and shown in `/admin`. There is no changelog in the sitemap, feeds, server pages or MCP: there was no other surface to filter.',
      pt: 'Interno: classificadas as 67 entradas existentes. Internas: v0.35.0 (roadmap, só documentação), v0.42.0 (infraestrutura do changelog), v0.54.0 e v0.55.0 (nginx e borda do Cloudflare, sem mudança no app), v0.64.3 (Ctrl+C em desenvolvimento), v0.64.5 (o deploy preserva o e-mail), v0.71.0 (contas do painel de administração), v0.72.0 (provedor de e-mail e logs), v0.73.0 (Cloudflare Access em `/admin`), v0.84.0 (chave de criptografia, `.env.example` e READMEs), v0.85.0 (métricas de `/admin`) e v0.85.1 (a chave mesmo com a pasta existente). O resto fica público; suas notas “Interno:” se ocultam em público e se veem em `/admin`. Não há changelog no sitemap, feeds, páginas do servidor nem MCP: não havia outra superfície para filtrar.',
    },
  ],
  issues: [229],
  where: {
    view: 'changelog',
    check: {
      es: 'Interno, sin cambio visible en la app: en `/admin`, la pestaña de changelog lista todas las versiones y las internas llevan la marca «Interno»; en Novedades no aparece ninguna de las internas ni las notas «Interno:».',
      en: 'Internal, no visible change in the app: in `/admin`, the changelog tab lists every version and internal ones carry the “Internal” tag; News shows neither internal entries nor “Internal:” notes.',
      pt: 'Interno, sem mudança visível no app: em `/admin`, a aba de changelog lista todas as versões e as internas têm a marca “Interno”; em Novidades não aparece nenhuma interna nem as notas “Interno:”.',
    },
  },
}
