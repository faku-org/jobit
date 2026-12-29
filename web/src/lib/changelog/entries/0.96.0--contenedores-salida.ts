import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.96.0',
  date: '2026-12-29',
  audience: 'internal',
  title: {
    es: 'La API sin salida directa a internet',
    en: 'The API without direct internet access',
    pt: 'A API sem saída direta para a internet',
  },
  summary: {
    es: 'En contenedores, la API sale por un proxy con lista de dominios y lee los sitios ajenos desde otro contenedor.',
    en: 'In containers, the API goes out through a proxy with a domain list and reads other sites from a separate container.',
    pt: 'Em contêineres, a API sai por um proxy com lista de domínios e lê sites de terceiros a partir de outro contêiner.',
  },
  notes: [
    {
      es: 'Nuevos jobit-proxy y jobit-lector; la API y las alertas quedan en redes internas.',
      en: 'New jobit-proxy and jobit-lector; the API and the alerts stay on internal networks.',
      pt: 'Novos jobit-proxy e jobit-lector; a API e os alertas ficam em redes internas.',
    },
    {
      es: 'cambiar.sh suma --revisar-salida, --salida y --volver-salida, con vuelta atrás automática.',
      en: 'cambiar.sh adds --revisar-salida, --salida and --volver-salida, with automatic rollback.',
      pt: 'cambiar.sh ganha --revisar-salida, --salida e --volver-salida, com reversão automática.',
    },
    {
      es: 'Un servicio externo nuevo hay que sumarlo a la lista del proxy.',
      en: 'A new external service has to be added to the proxy list.',
      pt: 'Um novo serviço externo precisa ser adicionado à lista do proxy.',
    },
  ],
  issues: [444],
  where: {
    view: 'changelog',
    check: {
      es: 'La entrada aparece en el panel de administración.',
      en: 'The entry shows up in the admin panel.',
      pt: 'A entrada aparece no painel de administração.',
    },
  },
}
