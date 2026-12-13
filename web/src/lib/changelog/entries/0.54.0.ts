import type { ChangelogEntry } from '../changelog.ts'

/** v0.54.0 · SEO: las rutas que no existen dan 404 y la home declara su par en inglés */
export const entry: ChangelogEntry = {
  version: '0.54.0',
  audience: 'internal',
  date: '2026-12-06',
  title: {
    es: 'Las direcciones que no existen ahora dan 404',
    en: 'Addresses that do not exist now return 404',
    pt: 'Endereços que não existem agora retornam 404',
  },
  summary: {
    es: 'Una dirección inventada en jobs.wefaber.net antes devolvía la app con estado 200 y los buscadores la contaban como una página más. Ahora devuelve 404 y sigue mostrando la app, así un enlace viejo no deja una pantalla en blanco. La home también declara su par en inglés para los buscadores.',
    en: 'A made-up address on jobs.wefaber.net used to return the app with status 200, and search engines counted it as one more page. Now it returns 404 and still shows the app, so an old link does not leave a blank screen. The home page also declares its English counterpart for search engines.',
    pt: 'Um endereço inventado em jobs.wefaber.net antes devolvia o app com status 200 e os buscadores o contavam como mais uma página. Agora devolve 404 e continua mostrando o app, então um link antigo não deixa uma tela em branco. A home também declara seu par em inglês para os buscadores.',
  },
  notes: [
    {
      es: 'En `deploy/nginx.conf`, el `location /` pasa de `try_files $uri $uri/ /index.html` a `try_files $uri $uri/ =404` con `error_page 404 /index.html`: el estado es 404 y el cuerpo sigue siendo la app. La home suma `<link rel="alternate" hreflang>` para `es-UY` (jobs.wefaber.net), `en` (jobit.wefaber.net) y `x-default`; el par en inglés tiene que devolver los mismos tres enlaces para que Google los tome.',
      en: 'In `deploy/nginx.conf`, `location /` goes from `try_files $uri $uri/ /index.html` to `try_files $uri $uri/ =404` with `error_page 404 /index.html`: the status is 404 and the body is still the app. The home adds `<link rel="alternate" hreflang>` for `es-UY` (jobs.wefaber.net), `en` (jobit.wefaber.net) and `x-default`; the English counterpart has to return the same three links for Google to use them.',
      pt: 'Em `deploy/nginx.conf`, o `location /` passa de `try_files $uri $uri/ /index.html` para `try_files $uri $uri/ =404` com `error_page 404 /index.html`: o status é 404 e o corpo continua sendo o app. A home adiciona `<link rel="alternate" hreflang>` para `es-UY` (jobs.wefaber.net), `en` (jobit.wefaber.net) e `x-default`; o par em inglês precisa devolver os mesmos três links para o Google usá-los.',
    },
  ],
  issues: [170],
  where: {
    view: 'all',
    check: {
      es: 'Abrí jobs.wefaber.net/cualquier-cosa: la app carga, y en las herramientas de desarrollo la respuesta del documento es 404. La home (/) sigue respondiendo 200.',
      en: 'Open jobs.wefaber.net/anything: the app loads, and in the developer tools the document response is 404. The home page (/) still responds 200.',
      pt: 'Abra jobs.wefaber.net/qualquer-coisa: o app carrega, e nas ferramentas de desenvolvedor a resposta do documento é 404. A home (/) continua respondendo 200.',
    },
  },
}
