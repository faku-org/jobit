import type { ChangelogEntry } from '../changelog.ts'

/** v0.31.0 · Sueldo líquido y comparador */
export const entry: ChangelogEntry = {
  version: '0.31.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Sueldo líquido y comparador',
    en: 'Take-home pay and comparison',
    pt: 'Salário líquido e comparador',
  },
  summary: {
    es: 'Mirá cuánto te queda de verdad de una oferta: aportes, FONASA, IRPF y viaje al trabajo descontados, y las guardadas lado a lado.',
    en: 'See what an offer really leaves you: contributions, health cover, income tax and the commute taken off, and your saved offers side by side.',
    pt: 'Veja quanto sobra de verdade de uma oferta: descontos, saúde, imposto de renda e deslocamento já tirados, e as guardadas lado a lado.',
  },
  notes: [
    {
      es: 'La cuenta usa los valores de 2026: la BPC, la escala del IRPF, las tasas de BPS y la tarifa del boleto STM, cada uno con su fuente. Todo se calcula en tu navegador y no se guarda.',
      en: 'The maths uses 2026 values: the BPC, the income tax scale, BPS rates and the STM bus fare, each with its source. Everything runs in your browser and nothing is stored.',
      pt: 'A conta usa os valores de 2026: a BPC, a escala do IRPF, as taxas do BPS e a tarifa do ônibus STM, cada um com sua fonte. Tudo é calculado no seu navegador e nada é guardado.',
    },
  ],
  issues: [127],
  where: {
    view: 'salary',
    check: {
      es: 'Abrí una oferta con sueldo, tocá «Ver cuánto te queda» y compará dos guardadas en la pestaña Comparador.',
      en: 'Open an offer with a salary, tap “See what you keep” and compare two saved offers in the Comparison tab.',
      pt: 'Abra uma oferta com salário, toque em «Ver quanto sobra» e compare duas guardadas na aba Comparador.',
    },
  },
}
