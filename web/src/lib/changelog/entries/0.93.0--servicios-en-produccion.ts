import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'internal',
  title: {
    es: 'Servicios se puede encender desde una variable del repositorio',
    en: 'Services can be enabled from a repository variable',
    pt: 'Serviços podem ser ligados a partir de uma variável do repositório',
  },
  summary: {
    es: 'El deploy pasa la variable de repositorio `VITE_SERVICES_ENABLED` al build de la web; ausente o distinta de `true` deja Servicios apagado. Se documenta el estado de la épica, cómo encenderla y las decisiones pendientes en `docs/servicios.md`.',
    en: 'The deploy passes the repository variable `VITE_SERVICES_ENABLED` to the web build; missing or other than `true` keeps Services off. The epic state, how to enable it and pending decisions are documented in `docs/servicios.md`.',
    pt: 'O deploy passa a variável de repositório `VITE_SERVICES_ENABLED` para o build da web; ausente ou diferente de `true` mantém Serviços desligado. O estado da épica, como ligar e as decisões pendentes ficam documentados em `docs/servicios.md`.',
  },
  notes: [
    {
      es: 'Interno: para encender en producción, crear la variable `VITE_SERVICES_ENABLED=true` en Actions y volver a correr Deploy. Antes no había forma soportada de pasarla al build.',
      en: 'Internal: to enable in production, create the variable `VITE_SERVICES_ENABLED=true` in Actions and re-run Deploy. There was no supported way to pass it to the build before.',
      pt: 'Interno: para ligar em produção, criar a variável `VITE_SERVICES_ENABLED=true` em Actions e rodar Deploy de novo. Antes não havia forma suportada de passá-la ao build.',
    },
  ],
  issues: [26],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `VITE_SERVICES_ENABLED=true bun run build` y comprobá que la pestaña Servicios aparece; sin la variable no aparece.',
      en: 'Run `VITE_SERVICES_ENABLED=true bun run build` and check that the Services tab appears; without the variable it does not.',
      pt: 'Rode `VITE_SERVICES_ENABLED=true bun run build` e confira que a aba Serviços aparece; sem a variável não aparece.',
    },
  },
}
