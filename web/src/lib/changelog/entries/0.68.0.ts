import type { ChangelogEntry } from '../changelog.ts'

/** v0.68.0 · Llamados que todavía no abrieron: avisar en vez de postular */
export const entry: ChangelogEntry = {
  version: '0.68.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Los llamados que aún no abrieron ya no invitan a postularse',
    en: 'Calls that have not opened yet no longer invite you to apply',
    pt: 'Os concursos que ainda não abriram já não convidam a se candidatar',
  },
  summary: {
    es: 'Algunos llamados públicos se publican antes de que abran las inscripciones, y JobIt mostraba el botón de postulación como si estuvieran abiertos. Ahora, cuando la fuente dice cuándo abre, la ficha, la tarjeta y la página de la oferta muestran “Abre el 26 de enero” sin enlace, y ya no sugieren postularse hoy. El día en que abre, el botón vuelve solo.',
    en: 'Some public-sector calls are published before applications open, and JobIt showed the apply button as if they were already open. Now, when the source says when applications open, the job sheet, the card and the offer page show “Opens on January 26” with no link, and no longer suggest applying today. On the opening day, the button comes back on its own.',
    pt: 'Alguns concursos públicos são publicados antes de abrirem as inscrições, e a JobIt mostrava o botão de candidatura como se já estivessem abertos. Agora, quando a fonte diz quando abre, a ficha, o cartão e a página da vaga mostram “Abre em 26 de janeiro” sem link, e já não sugerem se candidatar hoje. No dia em que abre, o botão volta sozinho.',
  },
  notes: [
    {
      es: 'Interno: el worker guarda la apertura en el nuevo campo `opens_at` de cada oferta (Uruguay Concursa: `LlaFchApeIns`, con respaldo en el texto del período de inscripciones; Empleo.com.uy: el primer día de la ventana de postulación). Las ofertas propias y las de fuentes sin fecha de apertura no cambian.',
      en: 'Internal: the worker stores the opening in the new `opens_at` field of each offer (Uruguay Concursa: `LlaFchApeIns`, falling back to the inscription-period text; Empleo.com.uy: the first day of the application window). Own offers and sources with no opening date are unchanged.',
      pt: 'Interno: o worker guarda a abertura no novo campo `opens_at` de cada vaga (Uruguay Concursa: `LlaFchApeIns`, com recurso ao texto do período de inscrições; Empleo.com.uy: o primeiro dia da janela de candidatura). As vagas próprias e as de fontes sem data de abertura não mudam.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Buscá un llamado del Estado cuya inscripción abre más adelante (en Uruguay Concursa figura como “Próximo”): la tarjeta y la ficha muestran “Abre el …” sin botón de postulación, y no aparece el consejo de postularte hoy.',
      en: 'Find a state call whose applications open later (listed as “Próximo” on Uruguay Concursa): the card and the job sheet show “Opens on …” with no apply button, and the tip suggesting you apply today is gone.',
      pt: 'Procure um concurso estatal cuja inscrição abre mais tarde (na Uruguay Concursa aparece como “Próximo”): o cartão e a ficha mostram “Abre em …” sem botão de candidatura, e desaparece a dica de se candidatar hoje.',
    },
  },
}
