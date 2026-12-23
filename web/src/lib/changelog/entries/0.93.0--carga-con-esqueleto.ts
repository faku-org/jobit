import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'La carga muestra la forma de la app',
    en: 'Loading now shows the shape of the app',
    pt: 'O carregamento mostra a forma do app',
  },
  summary: {
    es: 'Mientras JobIt carga ya no aparece un bloque de texto suelto.',
    en: 'While JobIt loads you no longer see a loose block of text.',
    pt: 'Enquanto o JobIt carrega, já não aparece um bloco de texto solto.',
  },
  notes: [
    {
      es: 'Interno: el texto para buscadores sigue en el HTML; se ve sin JavaScript o si la app no carga en 10 segundos.',
      en: 'Internal: the crawler text stays in the HTML; it shows without JavaScript or if the app has not loaded after 10 seconds.',
      pt: 'Interno: o texto para buscadores continua no HTML; aparece sem JavaScript ou se o app não carregar em 10 segundos.',
    },
  ],
  issues: [385],
  where: {
    view: 'all',
    check: {
      es: 'Recargá la página: se ven la barra y las tarjetas vacías antes de las ofertas.',
      en: 'Reload the page: the bar and empty cards show before the offers.',
      pt: 'Recarregue a página: a barra e os cartões vazios aparecem antes das vagas.',
    },
  },
}
