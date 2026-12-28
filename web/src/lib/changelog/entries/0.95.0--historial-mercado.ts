import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.95.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'La tendencia de Mercado suma un día con cada actualización',
    en: 'The Market trend adds a day with every update',
    pt: 'A tendência do Mercado soma um dia a cada atualização',
  },
  summary: {
    es: 'La evolución de ofertas y sueldos en la vista del analista ahora se completa cada vez que se actualizan las ofertas.',
    en: 'The offers and pay series in the analyst view is now filled in every time the listings are updated.',
    pt: 'A evolução de vagas e salários na visão do analista agora é completada sempre que as vagas são atualizadas.',
  },
  notes: [
    {
      es: 'Interno: el histórico diario lo escribía solo el worker, en la máquina donde corre, y al subir las ofertas desde otra quedaba allá. Ahora la ingesta anota el día y `bun run push` manda los últimos 180. La unión solo agrega días o reemplaza uno por una corrida posterior del mismo día.',
      en: 'Internal: the daily history was written only by the worker, on the machine it runs on, and stayed there when listings were uploaded from another one. The ingest now records the day and `bun run push` sends the last 180. Merging only adds days or replaces one with a later run of the same day.',
      pt: 'Interno: o histórico diário era escrito só pelo worker, na máquina em que ele roda, e ficava lá quando as vagas eram enviadas de outra. Agora a ingestão registra o dia e `bun run push` manda os últimos 180. A união só acrescenta dias ou troca um por uma execução posterior do mesmo dia.',
    },
    {
      es: 'Interno: `CLAUDE.md` al día con el changelog por fragmentos, lo que levanta `bun run dev` y lo que guarda el servidor.',
      en: 'Internal: `CLAUDE.md` now matches the fragment changelog, what `bun run dev` starts and what the server stores.',
      pt: 'Interno: `CLAUDE.md` em dia com o changelog por fragmentos, o que `bun run dev` inicia e o que o servidor guarda.',
    },
  ],
  issues: [440],
  where: {
    view: 'market',
    check: {
      es: 'En Mercado, abrí la vista del analista: el último día de la serie es el de la última actualización de ofertas.',
      en: 'In Market, open the analyst view: the last day in the series is the day of the latest listings update.',
      pt: 'Em Mercado, abra a visão do analista: o último dia da série é o da última atualização das vagas.',
    },
  },
}
