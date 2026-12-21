import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Randstad Uruguay suma sus ofertas',
    en: 'Randstad Uruguay adds its offers',
    pt: 'Randstad Uruguai soma as suas ofertas',
  },
  summary: {
    es: 'El tablero ahora trae también los avisos de Randstad Uruguay (randstad.com.uy), con su origen «Randstad» en la ficha y en el filtro de fuentes.',
    en: 'The board now also brings postings from Randstad Uruguay (randstad.com.uy), with its "Randstad" source on the job page and in the source filter.',
    pt: 'O quadro agora também traz os avisos da Randstad Uruguai (randstad.com.uy), com a sua origem "Randstad" na ficha e no filtro de fontes.',
  },
  notes: [
    {
      es: 'Randstad entra como fuente del worker: lee el sitemap público de avisos vigentes y cada detalle `/trabajos/<slug>_<ciudad>_<id>` (JSON-LD `JobPosting`), cachea lo parseado en `worker/cache/randstad.json` y descarta los vencidos. Configuración → Fuentes muestra «Randstad» junto al resto de las fuentes.',
      en: 'Randstad joins as a worker source: it reads the public sitemap of open postings and each `/trabajos/<slug>_<city>_<id>` detail page (JobPosting JSON-LD), caches what it parsed in `worker/cache/randstad.json` and drops expired ones. Settings → Sources shows "Randstad" next to the rest of the sources.',
      pt: 'A Randstad entra como fonte do worker: lê o sitemap público de avisos vigentes e cada detalhe `/trabajos/<slug>_<cidade>_<id>` (JSON-LD JobPosting), guarda o que foi analisado em `worker/cache/randstad.json` e descarta os vencidos. Configurações → Fontes mostra "Randstad" junto às demais fontes.',
    },
  ],
  issues: [331],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración → Fuentes y mirá «De dónde salen las ofertas»: aparece «Randstad» con las demás fuentes. Las ofertas de Randstad muestran su origen en la ficha.',
      en: 'Open Settings → Sources and look at "De dónde salen las ofertas": "Randstad" shows up with the other sources. Randstad offers show their source on the job page.',
      pt: 'Abra Configurações → Fontes e veja "De dónde salen as ofertas": "Randstad" aparece com as demais fontes. As ofertas da Randstad mostram a sua origem na ficha.',
    },
  },
}
