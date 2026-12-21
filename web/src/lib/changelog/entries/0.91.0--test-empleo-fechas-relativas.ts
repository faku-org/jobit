import type { ChangelogEntry } from '../changelog.ts'

/** La prueba de recolección de Empleo.com.uy ya no depende del día en que se corre. */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'internal',
  title: {
    es: 'Prueba de recolección de Empleo.com.uy sin fechas fijas',
    en: 'Empleo.com.uy collection test without fixed dates',
    pt: 'Teste de coleta do Empleo.com.uy sem datas fixas',
  },
  summary: {
    es: 'La prueba de `empleo.collect` arma su ventana de postulación relativa al día actual, así el aviso vigente sigue vigente pase el tiempo que pase.',
    en: 'The `empleo.collect` test builds its application window relative to today, so the open posting stays open no matter how much time passes.',
    pt: 'O teste de `empleo.collect` monta sua janela de inscrição relativa ao dia atual, então a vaga aberta continua aberta independentemente do tempo que passe.',
  },
  notes: [
    {
      es: 'Interno: las fechas fijas de diciembre de 2026 hacían que el aviso del 1 al 20 de diciembre se leyera cerrado al día siguiente y la prueba fallara en CI. Ahora la ventana cerrada y la vigente se calculan con `day(offset)` sobre `new Date()`.',
      en: 'Internal: the fixed December 2026 dates made the 1–20 December posting read as closed the next day and the test failed in CI. Now the closed window and the open one are computed with `day(offset)` over `new Date()`.',
      pt: 'Interno: as datas fixas de dezembro de 2026 faziam a vaga de 1 a 20 de dezembro ser lida como encerrada no dia seguinte e o teste falhava na CI. Agora a janela encerrada e a vigente são calculadas com `day(offset)` sobre `new Date()`.',
    },
  ],
  issues: [327],
  where: {
    view: 'changelog',
    check: {
      es: 'En `worker/`, corré `bun test src/sources/empleo.test.ts` y mirá que «recolección» pasa sin importar la fecha.',
      en: 'In `worker/`, run `bun test src/sources/empleo.test.ts` and check that “recolección” passes regardless of the date.',
      pt: 'Em `worker/`, rode `bun test src/sources/empleo.test.ts` e veja que «recolección» passa independentemente da data.',
    },
  },
}
