import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Guía interna ante una brecha de datos',
    en: 'Internal guide for a data breach',
    pt: 'Guia interno diante de um vazamento de dados',
  },
  summary: {
    es: '`docs/brechas.md` tiene los pasos, los plazos y las plantillas para la URCDP y las personas.',
    en: '`docs/brechas.md` has the steps, deadlines and templates for the URCDP and the people affected.',
    pt: '`docs/brechas.md` tem os passos, os prazos e os modelos para a URCDP e as pessoas.',
  },
  notes: [
    {
      es: 'Interno: el repositorio es público; el registro del caso, las plantillas completadas y las evidencias no se suben acá.',
      en: 'Internal: the repository is public; the case log, completed templates and evidence are not uploaded here.',
      pt: 'Interno: o repositório é público; o registro do caso, os modelos preenchidos e as evidências não são enviados aqui.',
    },
  ],
  issues: [405],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí `docs/brechas.md`: arranca con los plazos de 24 y 72 horas.',
      en: 'Open `docs/brechas.md`: it starts with the 24-hour and 72-hour deadlines.',
      pt: 'Abra `docs/brechas.md`: começa com os prazos de 24 e 72 horas.',
    },
  },
}
