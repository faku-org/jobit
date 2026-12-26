import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Títulos más claros para medio tiempo, publicar y departamentos',
    en: 'Clearer titles for part-time work, posting jobs and departments',
    pt: 'Títulos mais claros para meio horário, publicar vagas e departamentos',
  },
  summary: {
    es: 'La guía de medio horario ahora dice «Trabajo de medio tiempo en Uruguay (part time)»; /publicar apunta a publicar una oferta de empleo gratis en Uruguay y responde dónde publicar; y los departamentos con ofertas sin experiencia muestran primero esas ofertas.',
    en: 'The part-time guide now reads "Trabajo de medio tiempo en Uruguay (part time)"; /publicar targets posting a free job offer in Uruguay and answers where to post; and departments with no-experience offers list them first.',
    pt: 'O guia de meio horário agora diz "Trabajo de medio tiempo en Uruguay (part time)"; /publicar foca em publicar uma vaga grátis no Uruguai e responde onde publicar; e os departamentos com vagas sem experiência as mostram primeiro.',
  },
  notes: [
    {
      es: 'Interno: `/trabajo-part-time` conserva el slug y cambia title, H1, intro y FAQ a «medio tiempo (part time)». `/publicar` pasa a title «Publicar oferta de empleo gratis en Uruguay · JobIt», H1 «Publicá tu oferta de empleo gratis en Uruguay» y suma la sección «Dónde publicar una oferta de empleo en Uruguay» con lo verificado en `PUBLISH_FAQ`. `/departamento/<d>` con `no_experience` usa title/H1 «Trabajo sin experiencia en <d>», sección previa de ofertas sin experiencia y CTA al filtro `no_experience=true`; sin ofertas sin experiencia queda el listado simple. Actualizado `docs/paginas-indexables.md`.',
      en: 'Internal: `/trabajo-part-time` keeps its slug and changes title, H1, intro and FAQ to "medio tiempo (part time)". `/publicar` gets the title "Publicar oferta de empleo gratis en Uruguay · JobIt", H1 "Publicá tu oferta de empleo gratis en Uruguay" and a "Dónde publicar una oferta de empleo en Uruguay" section with the facts verified in `PUBLISH_FAQ`. `/departamento/<d>` with `no_experience` offers uses title/H1 "Trabajo sin experiencia en <d>", a leading no-experience offers section and a CTA to the `no_experience=true` filter; without such offers it keeps the simple list. Updated `docs/paginas-indexables.md`.',
      pt: 'Interno: `/trabajo-part-time` mantém o slug e muda title, H1, introdução e FAQ para "medio tiempo (part time)". `/publicar` passa a ter o title "Publicar oferta de empleo gratis en Uruguay · JobIt", H1 "Publicá tu oferta de empleo gratis en Uruguay" e a seção "Dónde publicar una oferta de empleo en Uruguay" com os dados verificados em `PUBLISH_FAQ`. `/departamento/<d>` com vagas `no_experience` usa title/H1 "Trabajo sin experiencia en <d>", seção inicial de vagas sem experiência e CTA para o filtro `no_experience=true`; sem essas vagas mantém a lista simples. Atualizado `docs/paginas-indexables.md`.',
    },
  ],
  issues: [368],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /trabajo-part-time, /publicar y /departamento/Canelones: mirá el title y el H1 nuevos; Canelones muestra primero 13 ofertas sin experiencia y el botón lleva al tablero filtrado.',
      en: 'Open /trabajo-part-time, /publicar and /departamento/Canelones: check the new title and H1; Canelones lists 13 no-experience offers first and the button opens the filtered board.',
      pt: 'Abra /trabajo-part-time, /publicar e /departamento/Canelones: veja o title e o H1 novos; Canelones lista primeiro 13 vagas sem experiência e o botão abre o painel filtrado.',
    },
  },
}
