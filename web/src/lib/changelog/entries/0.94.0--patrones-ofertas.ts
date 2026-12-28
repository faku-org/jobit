import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Qué piden las ofertas de cada puesto',
    en: 'What the offers for each role ask for',
    pt: 'O que as vagas de cada cargo pedem',
  },
  summary: {
    es: 'Un comando cuenta experiencia, estudios, turnos, tareas y sueldo por puesto sobre las ofertas ya bajadas.',
    en: 'A command counts experience, education, shifts, tasks and pay per role over the offers already downloaded.',
    pt: 'Um comando conta experiência, estudos, turnos, tarefas e salário por cargo nas vagas já baixadas.',
  },
  notes: [
    {
      es: 'Interno: `bun run patrones cajero` lee `worker/output/jobs.json` en la PC, sin modelos y sin escribir nada.',
      en: 'Internal: `bun run patrones cajero` reads `worker/output/jobs.json` on the PC, with no models and without writing anything.',
      pt: 'Interno: `bun run patrones cajero` lê `worker/output/jobs.json` no PC, sem modelos e sem gravar nada.',
    },
  ],
  issues: [415],
  where: {
    view: 'changelog',
    check: {
      es: '`bun run patrones` muestra los puestos con sus ofertas y textos distintos.',
      en: '`bun run patrones` lists the roles with their offers and distinct texts.',
      pt: '`bun run patrones` lista os cargos com suas vagas e textos distintos.',
    },
  },
}
