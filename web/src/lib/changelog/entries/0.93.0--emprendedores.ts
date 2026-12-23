import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Emprendedores: los números de un negocio, con su fuente',
    en: 'Entrepreneurs: business numbers, with their source',
    pt: 'Empreendedores: os números de um negócio, com a fonte',
  },
  summary: {
    es: 'Una sección nueva con inflación, dólar, salario mínimo, IVA, IRAE, IRPF y monotributo, cada valor con su fuente oficial y su fecha. También muestra cuánto se paga por puesto en tu rubro y departamento.',
    en: 'A new section with inflation, the dollar, minimum wage, IVA, IRAE, IRPF and monotributo, each value with its official source and date. It also shows what each role pays in your field and department.',
    pt: 'Uma seção nova com inflação, dólar, salário mínimo, IVA, IRAE, IRPF e monotributo, cada valor com a fonte oficial e a data. Também mostra quanto se paga por cargo na sua área e departamento.',
  },
  notes: [
    {
      es: 'No pide cuenta ni guarda nada. Cuando un valor puede haber cambiado, la sección lo avisa.',
      en: 'It asks for no account and stores nothing. When a value may have changed, the section says so.',
      pt: 'Não pede conta nem guarda nada. Quando um valor pode ter mudado, a seção avisa.',
    },
    {
      es: 'La asesoría con IA figura como en preparación: todavía no funciona ni se cobra.',
      en: 'AI advice is listed as in the works: it does not work yet and nothing is charged.',
      pt: 'A assessoria com IA aparece como em preparação: ainda não funciona nem é cobrada.',
    },
    {
      es: 'Los sueldos de relleno, como $ 111.111, ya no cuentan en las medianas de Mercado ni en las de esta sección.',
      en: 'Placeholder salaries, such as $ 111,111, no longer count in the medians in Market or in this section.',
      pt: 'Salários de preenchimento, como $ 111.111, não contam mais nas medianas de Mercado nem nas desta seção.',
    },
    {
      es: 'Interno: los valores viven en `worker/src/business-indicators.ts`, las cotizaciones en `GET /api/indicators/rates` y `/api/market` acepta `department`. Página indexable en `/emprendedores`. Detalle en `docs/emprendedores.md`.',
      en: 'Internal: values live in `worker/src/business-indicators.ts`, exchange rates in `GET /api/indicators/rates`, and `/api/market` accepts `department`. Indexable page at `/emprendedores`. Details in `docs/emprendedores.md`.',
      pt: 'Interno: os valores ficam em `worker/src/business-indicators.ts`, as cotações em `GET /api/indicators/rates` e `/api/market` aceita `department`. Página indexável em `/emprendedores`. Detalhes em `docs/emprendedores.md`.',
    },
  ],
  issues: [162],
  where: {
    view: 'business',
    check: {
      es: 'Abrí Menú → Emprendedores, pasá por cada sección y en «Rubro y zona» elegí un rubro y un departamento.',
      en: 'Open Menu → Entrepreneurs, go through each section and pick a field and a department in “Field and area”.',
      pt: 'Abra Menu → Empreendedores, passe por cada seção e em “Área e região” escolha uma área e um departamento.',
    },
  },
}
