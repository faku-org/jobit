import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Ofertas con la ubicación correcta en el mapa',
    en: 'Jobs pinned in the right place on the map',
    pt: 'Vagas com a localização correta no mapa',
  },
  summary: {
    es: 'Una corrida del worker sin clave de mapas ya no borra la ubicación de todas las ofertas, y las de agencias que Google ubicaba en otro departamento dejan de aparecer pineadas en el lugar equivocado.',
    en: 'A worker run without a maps key no longer wipes every job’s location, and agency jobs that Google placed in another department no longer appear pinned in the wrong place.',
    pt: 'Uma execução do worker sem chave de mapas não apaga mais a localização de todas as vagas, e as vagas de agências que o Google colocava em outro departamento deixam de aparecer fixadas no lugar errado.',
  },
  notes: [
    {
      es: 'Si la corrida no puede consultar Google Places o no tiene clave, conserva la ubicación que traía la oferta en la corrida anterior. Si el lugar devuelto cae fuera del departamento que publica la oferta, la oferta queda sin pin.',
      en: 'If the run cannot query Google Places or has no key, it keeps the location the job had in the previous run. If the returned place falls outside the department the job publishes, the job stays unpinned.',
      pt: 'Se a execução não consegue consultar o Google Places ou não tem chave, mantém a localização que a vaga tinha na execução anterior. Se o lugar devolvido cair fora do departamento publicado pela vaga, a vaga fica sem pin.',
    },
  ],
  issues: [382, 387],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el mapa y mirá una oferta de agencia del interior: no aparece pineada en Montevideo.',
      en: 'Open the map and look at an agency job from the interior: it is not pinned in Montevideo.',
      pt: 'Abra o mapa e olhe uma vaga de agência do interior: não aparece fixada em Montevidéu.',
    },
  },
}
