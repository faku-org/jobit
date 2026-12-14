import type { ChangelogEntry } from '../changelog.ts'

/** v0.29.0 · El changelog, acá adentro */
export const entry: ChangelogEntry = {
  version: '0.29.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'El changelog, acá adentro',
    en: 'The changelog, right here',
    pt: 'O changelog, aqui dentro',
  },
  summary: {
    es: 'Cada versión de JobIt queda anotada con lo que trae y dónde probarla. Lo que llegó después de tu última visita aparece marcado, y desde acá también conectás un agente.',
    en: 'Every JobIt version is listed with what it brings and where to try it. Whatever landed after your last visit is marked, and you can connect an agent from here too.',
    pt: 'Cada versão do JobIt fica registrada com o que traz e onde testar. O que chegou depois da sua última visita aparece marcado, e daqui você também conecta um agente.',
  },
  notes: [
    {
      es: 'Las entradas son datos tipados: el check del repo exige que la versión de package.json tenga la suya y que cada destino exista.',
      en: 'Entries are typed data: the repo check requires the package.json version to have its own and every destination to exist.',
      pt: 'As entradas são dados tipados: o check do repositório exige que a versão do package.json tenha a sua e que cada destino exista.',
    },
  ],
  issues: [134],
  where: {
    view: 'changelog',
    check: {
      es: 'Estás en el changelog. En desarrollo, elegí una versión anterior y tocá «Probar».',
      en: 'You are here. In development, pick an earlier version and hit “Try it”.',
      pt: 'Você está aqui. No desenvolvimento, escolha uma versão anterior e toque em «Testar».',
    },
  },
}
